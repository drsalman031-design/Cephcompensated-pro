import { jsPDF } from 'jspdf';
import { CephValues, DiagnosticResult, PointWiseItem } from '../types/ceph';
import { PARAMETER_META, getParamStatus } from './cephEngine';

async function captureSvgAsPng(svgElement: SVGSVGElement): Promise<string | null> {
  try {
    const serializer = new XMLSerializer();
    const cloned = svgElement.cloneNode(true) as SVGSVGElement;
    cloned.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    cloned.setAttribute('width', '560');
    cloned.setAttribute('height', '470');

    // Inline computed fills/strokes on text nodes so font styling renders reliably in canvas
    const textEls = cloned.querySelectorAll('text');
    textEls.forEach((el) => {
      if (!el.getAttribute('font-family')) {
        el.setAttribute('font-family', 'monospace');
      }
      if (!el.getAttribute('font-size')) {
        el.setAttribute('font-size', '10');
      }
      if (!el.getAttribute('fill')) {
        const cls = el.getAttribute('class') || '';
        if (cls.includes('fill-indigo-700')) el.setAttribute('fill', '#4338CA');
        else if (cls.includes('fill-teal-800')) el.setAttribute('fill', '#115E59');
        else if (cls.includes('fill-rose-700')) el.setAttribute('fill', '#BE123C');
        else if (cls.includes('fill-sky-700')) el.setAttribute('fill', '#0369A1');
        else if (cls.includes('fill-slate-500')) el.setAttribute('fill', '#64748B');
        else if (cls.includes('fill-slate-600')) el.setAttribute('fill', '#475569');
        else el.setAttribute('fill', '#1E293B');
      }
    });

    const svgString = serializer.serializeToString(cloned);
    const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);

    return await new Promise<string | null>((resolve) => {
      const img = new Image();
      img.onload = () => {
        const scale = 2;
        const canvas = document.createElement('canvas');
        canvas.width = 560 * scale;
        canvas.height = 470 * scale;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          URL.revokeObjectURL(url);
          resolve(null);
          return;
        }
        ctx.fillStyle = '#FBFDFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        URL.revokeObjectURL(url);
        resolve(canvas.toDataURL('image/png'));
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        resolve(null);
      };
      img.src = url;
    });
  } catch {
    return null;
  }
}

function pdfSafe(text: string): string {
  return text
    .replace(/[–—]/g, '-')
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/↔/g, '<->')
    .replace(/→/g, '->')
    .replace(/∠/g, 'Angle')
    .replace(/≥/g, '>=')
    .replace(/≤/g, '<=')
    .replace(/Δ/g, 'Delta ');
}

export interface SurgicalVtoPdfData {
  postValues: CephValues;
  overjetMm: number;
  overbiteMm: number;
  leFortApMm: number;
  leFortVertMm: number;
  bssoApMm: number;
  genioApMm: number;
  inferencePoints: string[];
}

export async function exportCephPdfReport(
  values: CephValues,
  diagnosis: DiagnosticResult,
  surgicalVto?: SurgicalVtoPdfData | null,
  patientInfo?: { patientId: string; age: string }
): Promise<void> {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 14;
  const contentWidth = pageWidth - margin * 2;
  let y = 14;

  const ensureSpace = (neededMm: number) => {
    if (y + neededMm > pageHeight - 16) {
      doc.addPage();
      y = 14;
    }
  };

  // Header Banner
  doc.setFillColor(17, 127, 115); // #117F73
  doc.roundedRect(margin, y, contentWidth, 18, 2.5, 2.5, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12.5);
  doc.text(pdfSafe('CephCompensatePro - Clinical Cephalometric Report'), margin + 4, y + 7.5);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.2);
  doc.text(
    pdfSafe('Skeletal-Dental-Soft Tissue Compensation & Camouflage Analyzer'),
    margin + 4,
    y + 13.5
  );
  const dateStr = new Date().toLocaleDateString();
  const patientMeta = [
    patientInfo?.patientId?.trim() ? `ID: ${patientInfo.patientId.trim()}` : '',
    patientInfo?.age?.trim() ? `Age: ${patientInfo.age.trim()}` : '',
    dateStr,
  ]
    .filter(Boolean)
    .join('  |  ');
  doc.text(pdfSafe(patientMeta), pageWidth - margin - 4, y + 7.5, { align: 'right' });

  y += 23;

  // Primary Diagnosis Summary Box (auto-wrapped so nothing ever clips horizontally)
  const boxInnerW = contentWidth - 8;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  const bannerTitleLines = doc.splitTextToSize(pdfSafe(diagnosis.primaryBannerTitle), boxInnerW);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.3);
  const driverBannerLines = doc.splitTextToSize(
    pdfSafe(`Driver: ${diagnosis.skeletalDriver}`),
    boxInnerW
  );
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.2);
  const statusBannerLines = doc.splitTextToSize(
    pdfSafe(
      `Status: ${diagnosis.compensationStatus}  |  Skeletal: ${diagnosis.skeletalCompensationIndex}%  |  Dental: ${diagnosis.dentalCompensationIndex}%  |  Soft Tissue: ${diagnosis.softTissueMaskingIndex}%`
    ),
    boxInnerW
  );

  const diagBoxH =
    6.5 +
    bannerTitleLines.length * 4.5 +
    driverBannerLines.length * 3.8 +
    statusBannerLines.length * 3.8 +
    3.5;

  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(margin, y, contentWidth, diagBoxH, 2, 2, 'FD');

  let diagY = y + 6;
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text(bannerTitleLines, margin + 4, diagY);
  diagY += bannerTitleLines.length * 4.5;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.3);
  doc.setTextColor(71, 85, 105);
  doc.text(driverBannerLines, margin + 4, diagY);
  diagY += driverBannerLines.length * 3.8 + 0.8;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.2);
  doc.setTextColor(17, 127, 115);
  doc.text(statusBannerLines, margin + 4, diagY);

  y += diagBoxH + 5;

  // Cephalogram Tracing + Key Measurements side-by-side (strict horizontal fit)
  const svgEl = document.getElementById('ceph-tracing-svg') as SVGSVGElement | null;
  const tracingPng = svgEl ? await captureSvgAsPng(svgEl) : null;

  if (tracingPng) {
    ensureSpace(78);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(15, 23, 42);
    doc.text('Lateral Cephalogram Tracing & Measured Values', margin, y);
    y += 3.5;

    const imgW = 64;
    const imgH = (470 / 560) * imgW;
    doc.setDrawColor(226, 232, 240);
    doc.rect(margin, y, imgW, imgH);
    doc.addImage(tracingPng, 'PNG', margin, y, imgW, imgH);

    // Compact measurements table beside tracing with guaranteed horizontal fit
    const tableX = margin + imgW + 4;
    const tableW = contentWidth - imgW - 4; // 114 mm on A4
    let rowY = y + 3.2;

    doc.setFontSize(6.9);
    PARAMETER_META.forEach((meta) => {
      const val = values[meta.key];
      const status = getParamStatus(meta.key, val);

      doc.setFont('helvetica', 'bold');
      doc.setTextColor(30, 41, 59);
      const leftText = pdfSafe(`${meta.shortLabel}: ${val}${meta.unit === 'mm' ? ' mm' : '°'}`);
      doc.text(leftText, tableX, rowY, { maxWidth: 44 });

      doc.setFont('helvetica', 'normal');
      if (status.level === 'normal') doc.setTextColor(4, 120, 87);
      else if (status.level === 'severe') doc.setTextColor(190, 18, 60);
      else if (status.level === 'moderate') doc.setTextColor(180, 83, 9);
      else doc.setTextColor(3, 105, 161);

      doc.text(pdfSafe(status.label), tableX + tableW, rowY, {
        align: 'right',
        maxWidth: tableW - 46,
      });
      rowY += 3.05;
    });

    y += Math.max(imgH, PARAMETER_META.length * 3.05 + 3) + 6;
  } else {
    // Fallback 2-column measurements grid
    ensureSpace(45);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(15, 23, 42);
    doc.text('Recorded Cephalometric Measurements', margin, y);
    y += 5;

    const colW = contentWidth / 2 - 3;
    PARAMETER_META.forEach((meta, idx) => {
      const col = idx % 2;
      if (col === 0) ensureSpace(6);
      const x = margin + col * (colW + 6);
      const val = values[meta.key];
      const status = getParamStatus(meta.key, val);
      doc.setFontSize(7.2);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(30, 41, 59);
      doc.text(pdfSafe(`${meta.shortLabel}: ${val} ${meta.unit}`), x, y, { maxWidth: 36 });
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(71, 85, 105);
      doc.text(pdfSafe(status.label), x + colW, y, {
        align: 'right',
        maxWidth: colW - 38,
      });
      if (col === 1 || idx === PARAMETER_META.length - 1) y += 4.2;
    });
    y += 4;
  }

  // Surgical VTO Summary & PG Point-Wise Inference (if active)
  if (surgicalVto) {
    const pv = surgicalVto.postValues;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.2);
    const vtoHeaderLines = doc.splitTextToSize(
      pdfSafe(
        `Surgical VTO Prediction: Le Fort I (${surgicalVto.leFortApMm >= 0 ? `+${surgicalVto.leFortApMm}` : surgicalVto.leFortApMm} mm AP, ${surgicalVto.leFortVertMm >= 0 ? `+${surgicalVto.leFortVertMm}` : surgicalVto.leFortVertMm} mm Vert) | BSSO (${surgicalVto.bssoApMm >= 0 ? `+${surgicalVto.bssoApMm}` : surgicalVto.bssoApMm} mm) | Genio (${surgicalVto.genioApMm >= 0 ? `+${surgicalVto.genioApMm}` : surgicalVto.genioApMm} mm)`
      ),
      contentWidth - 6
    );
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.0);
    const vtoPostLines = doc.splitTextToSize(
      pdfSafe(
        `Predicted Post-Op: SNA ${pv.sna}° | SNB ${pv.snb}° | ANB ${pv.anb}° | Wits ${pv.wits} mm | FMA ${pv.fma}° | OJ ${surgicalVto.overjetMm} mm | OB ${surgicalVto.overbiteMm} mm | E-Line ${pv.uLipE}/${pv.lLipE} mm | NLA ${pv.nla}°`
      ),
      contentWidth - 6
    );
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.9);
    const vtoPointBlocks = surgicalVto.inferencePoints.map((pt) =>
      doc.splitTextToSize(pdfSafe(`• ${pt}`), contentWidth - 8)
    );
    const vtoPointLineCount = vtoPointBlocks.reduce((acc, l) => acc + l.length, 0);
    const vtoBoxH =
      6 +
      vtoHeaderLines.length * 4.0 +
      vtoPostLines.length * 3.8 +
      vtoPointLineCount * 3.7 +
      vtoPointBlocks.length * 1.0 +
      4;
    ensureSpace(vtoBoxH + 4);
    doc.setFillColor(238, 242, 255); // indigo-50
    doc.setDrawColor(199, 210, 254); // indigo-200
    doc.roundedRect(margin, y, contentWidth, vtoBoxH, 2, 2, 'FD');

    let vy = y + 5.2;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.2);
    doc.setTextColor(49, 46, 129);
    doc.text(vtoHeaderLines, margin + 3, vy);
    vy += vtoHeaderLines.length * 4.0 + 0.8;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.0);
    doc.setTextColor(15, 23, 42);
    doc.text(vtoPostLines, margin + 3, vy);
    vy += vtoPostLines.length * 3.8 + 1.5;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.9);
    doc.setTextColor(51, 65, 85);
    vtoPointBlocks.forEach((lines) => {
      doc.text(lines, margin + 4, vy);
      vy += lines.length * 3.7 + 1.0;
    });
    y += vtoBoxH + 5;
  }

  // Steiner's Stick Planned Incisor Position Summary (font set before each splitTextToSize)
  const st = diagnosis.steinerStick;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  const stTitleLines = doc.splitTextToSize(
    pdfSafe("Steiner's Stick Analysis & Planned Incisor Position"),
    contentWidth
  );

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.1);
  const stCurrentGoalLines = doc.splitTextToSize(
    pdfSafe(
      `Current: U1 ${st.current.u1NaMm} mm / ${st.current.u1NaDeg}° | L1 ${st.current.l1NbMm} mm / ${st.current.l1NbDeg}° | Pog-NB ${st.current.pogNbMm} mm  ->  Planned: U1 ${st.planned.u1NaMm} mm / ${st.planned.u1NaDeg}° | L1 ${st.planned.l1NbMm} mm / ${st.planned.l1NbDeg}°`
    ),
    contentWidth - 4
  );

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.8);
  const stHoldawayLines = doc.splitTextToSize(
    pdfSafe(
      `Holdaway Balance: ${st.holdawayStatus} (${st.holdawayDiffMm >= 0 ? `+${st.holdawayDiffMm}` : st.holdawayDiffMm} mm) | ANB Compromise: U1 ${st.anbCompromise.u1NaMm} mm / ${st.anbCompromise.u1NaDeg}°, L1 ${st.anbCompromise.l1NbMm} mm / ${st.anbCompromise.l1NbDeg}°`
    ),
    contentWidth - 4
  );

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.9);
  const card1Lines = doc.splitTextToSize(
    pdfSafe(`1. Current Patient: ${st.currentSummary[0]} ${st.currentSummary[1]}`),
    contentWidth - 4
  );
  const card2Lines = doc.splitTextToSize(
    pdfSafe(`2. ANB Compromise: ${st.anbCompromiseSummary[0]} ${st.anbCompromiseSummary[1]}`),
    contentWidth - 4
  );
  const card3Lines = doc.splitTextToSize(
    pdfSafe(`3. Planned Position: ${st.plannedSummary[0]} ${st.plannedSummary[1]}`),
    contentWidth - 4
  );

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.0);
  const u1PdfLines = doc.splitTextToSize(
    pdfSafe(`Upper Incisor (${st.u1PlanAction}): ${st.u1PlanInference}`),
    contentWidth - 4
  );
  const l1PdfLines = doc.splitTextToSize(
    pdfSafe(`Lower Incisor (${st.l1PlanAction}): ${st.l1PlanInference}`),
    contentWidth - 4
  );
  const feasPdfLines = doc.splitTextToSize(
    pdfSafe(`Feasibility: ${st.overallFeasibility}`),
    contentWidth - 4
  );

  doc.setFont('helvetica', 'italic');
  doc.setFontSize(7.3);
  const stRefLines = doc.splitTextToSize(pdfSafe(`Ref: ${st.reference}`), contentWidth - 4);

  ensureSpace(
    14 +
      stTitleLines.length * 4.2 +
      stCurrentGoalLines.length * 3.8 +
      stHoldawayLines.length * 3.7 +
      (card1Lines.length + card2Lines.length + card3Lines.length) * 3.6
  );

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(17, 127, 115);
  doc.text(stTitleLines, margin, y);
  y += stTitleLines.length * 4.2 - 2.2;
  doc.setDrawColor(226, 232, 240);
  doc.line(margin, y, pageWidth - margin, y);
  y += 4.2;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.1);
  doc.setTextColor(15, 23, 42);
  doc.text(stCurrentGoalLines, margin + 1, y);
  y += stCurrentGoalLines.length * 3.8 + 0.8;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.8);
  doc.setTextColor(17, 127, 115);
  doc.text(stHoldawayLines, margin + 1, y);
  y += stHoldawayLines.length * 3.7 + 1.8;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.9);
  doc.setTextColor(51, 65, 85);
  [card1Lines, card2Lines, card3Lines].forEach((lines) => {
    ensureSpace(lines.length * 3.6 + 2);
    doc.text(lines, margin + 2, y);
    y += lines.length * 3.6 + 1.2;
  });

  y += 0.8;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.0);
  [u1PdfLines, l1PdfLines, feasPdfLines].forEach((lines) => {
    ensureSpace(lines.length * 3.8 + 2);
    doc.text(lines, margin + 2, y);
    y += lines.length * 3.8 + 1.4;
  });

  ensureSpace(stRefLines.length * 3.4 + 4);
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(7.3);
  doc.setTextColor(100, 116, 139);
  doc.text(stRefLines, margin + 2, y);
  y += stRefLines.length * 3.4 + 4.5;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  const analysisTitle = doc.splitTextToSize(pdfSafe('Tweed triangle and Bjork growth'), contentWidth);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  const tweedLine = doc.splitTextToSize(
    pdfSafe(
      `Tweed: FMA ${values.fma}° (target 25°), IMPA ${values.impa}° (target 90°), FMIA ${diagnosis.fmia}° (target 65–68°). ${diagnosis.tweedAssessment}`
    ),
    contentWidth - 4
  );
  const bjork = diagnosis.compensationInference;
  const bjorkLine = doc.splitTextToSize(
    pdfSafe(
      `Bjork: Saddle ${values.saddleAngle}°, Articular ${values.articularAngle}°, Gonial ${values.gonialAngle}°, sum ${bjork.bjorkSum}° (usual 396° ± 6°) | Jarabak PFH/AFH: ${diagnosis.jarabakRatioPct}% | Ricketts: ${diagnosis.facialType} (${values.facialAxis}°) | Beta: ~${diagnosis.betaAngleEstimate}° | Corrected ANB: ${diagnosis.correctedAnb}° | H-Angle: ${values.holdawayH}°. ${bjork.bjorkVerdict}`
    ),
    contentWidth - 4
  );
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(17, 127, 115);
  ensureSpace(8 + analysisTitle.length * 4.2 + (tweedLine.length + bjorkLine.length) * 3.8);
  doc.text(analysisTitle, margin, y);
  y += analysisTitle.length * 4.2;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(51, 65, 85);
  doc.text(tweedLine, margin + 2, y);
  y += tweedLine.length * 3.8 + 1.2;
  doc.text(bjorkLine, margin + 2, y);
  y += bjorkLine.length * 3.8 + 4;

  // Helper to render Point-Wise Inference Section (font set before each splitTextToSize)
  const renderSection = (title: string, items: PointWiseItem[]) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.8);
    const secTitleLines = doc.splitTextToSize(pdfSafe(title), contentWidth);
    ensureSpace(14 + secTitleLines.length * 4.2);
    doc.setTextColor(17, 127, 115);
    doc.text(secTitleLines, margin, y);
    y += secTitleLines.length * 4.2 - 2.2;
    doc.setDrawColor(226, 232, 240);
    doc.line(margin, y, pageWidth - margin, y);
    y += 4.2;

    items.forEach((item, index) => {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.4);
      const titleLines = doc.splitTextToSize(
        pdfSafe(`${index + 1}. ${item.angleLabel}`),
        contentWidth - 34
      );

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.7);
      const driverLines = doc.splitTextToSize(
        pdfSafe(`Primary Cause / Driver: ${item.driverJaw}`),
        contentWidth - 4
      );

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.1);
      const detailLines = doc.splitTextToSize(pdfSafe(item.detail), contentWidth - 4);

      doc.setFont('helvetica', 'italic');
      doc.setFontSize(7.2);
      const refLines = doc.splitTextToSize(pdfSafe(`Ref: ${item.reference}`), contentWidth - 4);

      const blockH =
        titleLines.length * 3.8 +
        driverLines.length * 3.6 +
        detailLines.length * 3.8 +
        refLines.length * 3.4 +
        5.0;
      ensureSpace(blockH);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.4);
      doc.setTextColor(15, 23, 42);
      doc.text(titleLines, margin + 1, y);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.7);
      doc.setTextColor(17, 127, 115);
      doc.text(pdfSafe(`[${item.effect}]`), pageWidth - margin - 1, y, {
        align: 'right',
      });

      y += titleLines.length * 3.8 + 0.4;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.7);
      doc.setTextColor(71, 85, 105);
      doc.text(driverLines, margin + 3, y);
      y += driverLines.length * 3.6 + 0.6;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.1);
      doc.setTextColor(51, 65, 85);
      doc.text(detailLines, margin + 3, y);
      y += detailLines.length * 3.8 + 1.0;

      doc.setFont('helvetica', 'italic');
      doc.setFontSize(7.2);
      doc.setTextColor(100, 116, 139);
      doc.text(refLines, margin + 3, y);
      y += refLines.length * 3.4 + 2.6;
    });
    y += 2;
  };

  const { compensationInference } = diagnosis;
  renderSection(
    `1. Skeletal-to-Skeletal Compensation (Björk Sum: ${compensationInference.bjorkSum}° - ${compensationInference.bjorkDirection})`,
    compensationInference.skeletalToSkeletal
  );
  renderSection('2. Skeletal-to-Dental Compensation', compensationInference.skeletalToDental);
  renderSection('3. Soft Tissue Compensation', compensationInference.softTissue);

  // 4. Recommended Pathway (font set before each splitTextToSize)
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.8);
  const pathwayTitleLines = doc.splitTextToSize(
    pdfSafe(`4. Recommended Clinical Pathway: ${diagnosis.pathway}`),
    contentWidth - 6
  );

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.1);
  const pathwayLines = doc.splitTextToSize(pdfSafe(diagnosis.pathwayRationale), contentWidth - 6);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.9);
  const planBlocks = diagnosis.treatmentPlan.map((step) =>
    doc.splitTextToSize(pdfSafe(`• ${step}`), contentWidth - 8)
  );
  const planLineCount = planBlocks.reduce((acc, b) => acc + b.length, 0);

  doc.setFont('helvetica', 'italic');
  doc.setFontSize(7.3);
  const pathwayRefLines = doc.splitTextToSize(
    pdfSafe(`Ref: ${diagnosis.pathwayReference}`),
    contentWidth - 6
  );
  const pathwayBoxH =
    6 +
    pathwayTitleLines.length * 4.2 +
    pathwayLines.length * 3.9 +
    5 +
    planLineCount * 3.7 +
    planBlocks.length * 0.9 +
    pathwayRefLines.length * 3.5 +
    4;
  ensureSpace(pathwayBoxH + 4);
  doc.setFillColor(240, 253, 250);
  doc.setDrawColor(153, 246, 228);
  doc.roundedRect(margin, y, contentWidth, pathwayBoxH, 2, 2, 'FD');

  let pathY = y + 5.5;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.8);
  doc.setTextColor(17, 94, 89);
  doc.text(pathwayTitleLines, margin + 3, pathY);
  pathY += pathwayTitleLines.length * 4.2 + 0.6;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.1);
  doc.setTextColor(30, 41, 59);
  doc.text(pathwayLines, margin + 3, pathY);
  pathY += pathwayLines.length * 3.9 + 1.8;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.8);
  doc.setTextColor(15, 118, 110);
  doc.text('Best Suggested Treatment Plan (Case-Specific):', margin + 3, pathY);
  pathY += 3.8;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.9);
  doc.setTextColor(51, 65, 85);
  planBlocks.forEach((lines) => {
    doc.text(lines, margin + 4, pathY);
    pathY += lines.length * 3.7 + 0.9;
  });
  pathY += 0.8;

  doc.setFont('helvetica', 'italic');
  doc.setFontSize(7.3);
  doc.setTextColor(17, 94, 89);
  doc.text(pathwayRefLines, margin + 3, pathY);

  y += pathwayBoxH + 5;

  // 5. Combined Point-Wise Summary Inference (font set before each splitTextToSize)
  ensureSpace(24);
  doc.setFillColor(241, 245, 249);
  doc.roundedRect(margin, y, contentWidth, 6.5, 1.2, 1.2, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(15, 23, 42);
  doc.text(
    '5. Combined Point-Wise Summary Inference (Integrated Clinical Takeaway)',
    margin + 2.5,
    y + 4.4
  );
  y += 9;

  diagnosis.combinedSummary.forEach((point, idx) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.1);
    const labelText = pdfSafe(`${idx + 1}. ${point.label}`);
    const labelLines = doc.splitTextToSize(labelText, contentWidth - 6);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.0);
    const bodyLines = doc.splitTextToSize(pdfSafe(point.text), contentWidth - 6);

    const itemH = 3.5 + labelLines.length * 3.8 + bodyLines.length * 3.7 + 2.5;
    ensureSpace(itemH + 2);

    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(margin, y, contentWidth, itemH, 1.5, 1.5, 'FD');

    let itemY = y + 4.2;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.1);
    doc.setTextColor(17, 94, 89);
    doc.text(labelLines, margin + 3, itemY);
    itemY += labelLines.length * 3.8 + 0.4;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.0);
    doc.setTextColor(30, 41, 59);
    doc.text(bodyLines, margin + 3, itemY);

    y += itemH + 2.2;
  });

  // 6. Proffit's Envelope of Discrepancy (6th Ed. + Skeletal Anchorage)
  const anbDev = Math.abs(values.anb - 2);
  const fmaDev = Math.max(0, values.fma - 31);
  const toothNeed = Math.max(
    Math.abs(diagnosis.steinerStick.deltaU1Mm),
    Math.abs(diagnosis.steinerStick.deltaL1Mm) * 1.4
  );
  const severityScore = Math.min(10, anbDev * 0.95 + fmaDev * 0.35 + toothNeed * 0.25);
  const envelopeZone =
    diagnosis.pathway === 'Pre-Surgical Decompensation + Orthognathic Surgery'
      ? 'Orthognathic Surgery Envelope (Outer)'
      : diagnosis.pathway === 'Growth Modification / Functional Therapy (if growing)'
      ? 'Growth Modification Envelope (Middle, if growing)'
      : severityScore > 2.8
      ? 'Skeletal Anchorage / TADs Expanded Envelope'
      : 'Conventional Orthodontics Envelope (Inner)';

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.0);
  const envLines = doc.splitTextToSize(
    pdfSafe(
      `Zone: ${envelopeZone}. Plotted from ANB ${values.anb}°, FMA ${values.fma}°, Steiner U1 delta ${diagnosis.steinerStick.deltaU1Mm >= 0 ? `+${diagnosis.steinerStick.deltaU1Mm}` : diagnosis.steinerStick.deltaU1Mm} mm, L1 delta ${diagnosis.steinerStick.deltaL1Mm >= 0 ? `+${diagnosis.steinerStick.deltaL1Mm}` : diagnosis.steinerStick.deltaL1Mm} mm. (Proffit 6th Ed. limits: Ortho ~7 mm ret / ~3 mm adv; TADs +2-4 mm; Growth Mod ~5 mm; Surgery ~10-12+ mm).`
    ),
    contentWidth - 6
  );
  const envH = 8 + envLines.length * 3.8 + 3;
  ensureSpace(envH + 4);
  doc.setFillColor(238, 242, 255);
  doc.setDrawColor(199, 210, 254);
  doc.roundedRect(margin, y, contentWidth, envH, 1.5, 1.5, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.2);
  doc.setTextColor(49, 46, 129);
  doc.text("6. Proffit's Envelope of Discrepancy (6th Ed. + Skeletal Anchorage)", margin + 3, y + 4.8);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.0);
  doc.setTextColor(51, 65, 85);
  doc.text(envLines, margin + 3, y + 9.2);
  y += envH + 3;

  // 7. Chairside Case Presentation
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.0);
  const presLines = doc.splitTextToSize(pdfSafe(diagnosis.casePresentation), contentWidth - 6);
  const presH = 8 + presLines.length * 3.8 + 3;
  ensureSpace(presH + 4);
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(203, 213, 225);
  doc.roundedRect(margin, y, contentWidth, presH, 1.5, 1.5, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.2);
  doc.setTextColor(15, 23, 42);
  doc.text('7. Chairside Case Presentation (PG Exam Summary)', margin + 3, y + 4.8);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.0);
  doc.setTextColor(51, 65, 85);
  doc.text(presLines, margin + 3, y + 9.2);
  y += presH + 3;

  // Diagonal Watermark + Footer on all pages
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);

    // Subtle diagonal watermark across center of each page
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(17);
    doc.setTextColor(226, 232, 240);
    doc.text(
      'Developed by Dr. Salman, Dr. Raghu, Dr. Srinivas Kumar',
      pageWidth / 2,
      pageHeight / 2 + 10,
      { align: 'center', angle: 35 }
    );

    // Clean footer bar
    doc.setDrawColor(226, 232, 240);
    doc.line(margin, pageHeight - 12, pageWidth - margin, pageHeight - 12);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.4);
    doc.setTextColor(100, 116, 139);
    doc.text(
      'Developed by Dr. Salman, Dr. Raghu, Dr. Srinivas Kumar',
      margin,
      pageHeight - 7.5
    );
    doc.text(`Page ${p} of ${totalPages}`, pageWidth - margin, pageHeight - 7.5, {
      align: 'right',
    });
  }

  const safeId = patientInfo?.patientId?.trim().replace(/[^a-zA-Z0-9_-]+/g, '_');
  const safeClass = diagnosis.skeletalClass.replace(/\s+/g, '_');
  const fileName = safeId
    ? `${safeId}_${safeClass}${surgicalVto ? '_VTO' : ''}_Report.pdf`
    : `CephCompensatePro_${safeClass}${surgicalVto ? '_VTO' : ''}_Report.pdf`;
  doc.save(fileName);
}
