import { useMemo, useState } from 'react';
import { CephalogramVisualizer } from './components/CephalogramVisualizer';
import { DiagnosticEnginePanel } from './components/DiagnosticEnginePanel';
import { HeaderBar } from './components/HeaderBar';
import { LeftInputPanel } from './components/LeftInputPanel';
import { PgTeachingPanel } from './components/PgTeachingPanel';
import { SteinerSticksPanel } from './components/SteinerSticksPanel';
import { TweedBjorkPanel } from './components/TweedBjorkPanel';
import {
  AnatomicalStructure,
  CephParamKey,
  CephValues,
  NormSet,
  PresetCase,
} from './types/ceph';
import {
  CLASS_I_NORM,
  analyzeCephalometrics,
  clampParam,
} from './utils/cephEngine';
import { SurgicalVtoPdfData, exportCephPdfReport } from './utils/pdfReport';

export default function App() {
  const [values, setValues] = useState<CephValues>({ ...CLASS_I_NORM });
  const [autoLinkAnb, setAutoLinkAnb] = useState<boolean>(true);
  const [activePresetId, setActivePresetId] = useState<string | null>('class-1-norm');
  const [selectedStructure, setSelectedStructure] = useState<AnatomicalStructure>(null);
  const [isExportingPdf, setIsExportingPdf] = useState<boolean>(false);
  const [surgicalVtoData, setSurgicalVtoData] = useState<SurgicalVtoPdfData | null>(null);
  const [patientInfo, setPatientInfo] = useState<{ patientId: string; age: string }>({
    patientId: '',
    age: '',
  });
  const [normSet, setNormSet] = useState<NormSet>('caucasian');

  const ageYears = useMemo(() => {
    const match = patientInfo.age.match(/\d+(?:\.\d+)?/);
    return match ? Number.parseFloat(match[0]) : null;
  }, [patientInfo.age]);

  const diagnosis = useMemo(
    () => analyzeCephalometrics(values, { ageYears, normSet }),
    [values, ageYears, normSet]
  );

  const handleUpdateParam = (key: CephParamKey, rawNext: number) => {
    const clamped = clampParam(key, rawNext);
    setActivePresetId(null);

    if (key === 'anb') {
      setAutoLinkAnb(false);
      setValues((prev) => ({ ...prev, anb: clamped }));
      return;
    }

    setValues((prev) => {
      const next = { ...prev, [key]: clamped };
      if (autoLinkAnb && (key === 'sna' || key === 'snb')) {
        next.anb = clampParam('anb', Math.round((next.sna - next.snb) * 10) / 10);
      }
      return next;
    });
  };

  const handleToggleAutoLinkAnb = () => {
    setAutoLinkAnb((prev) => {
      const nextLinked = !prev;
      if (nextLinked) {
        setValues((curr) => ({
          ...curr,
          anb: clampParam('anb', Math.round((curr.sna - curr.snb) * 10) / 10),
        }));
      }
      return nextLinked;
    });
  };

  const handleApplyPreset = (preset: PresetCase) => {
    setValues({ ...preset.values });
    setAutoLinkAnb(true);
    setActivePresetId(preset.id);
  };

  const handleDownloadPdf = async () => {
    setIsExportingPdf(true);
    try {
      await exportCephPdfReport(values, diagnosis, surgicalVtoData, patientInfo);
    } finally {
      setIsExportingPdf(false);
    }
  };

  return (
    <div className="flex min-h-screen w-full flex-col overflow-x-hidden bg-transparent text-[#1E293B]">
      <HeaderBar
        onDownloadPdf={handleDownloadPdf}
        isExportingPdf={isExportingPdf}
      />

      {/* Print-only Header Banner */}
      <div className="hidden print:block border-b border-slate-300 pb-3 mb-4 px-1">
        <div className="flex items-baseline justify-between">
          <div>
            <h1 className="text-xl font-bold text-slate-900">
              CephCompensatePro — Clinical Cephalometric Report
            </h1>
            <p className="text-xs text-slate-600">
              Skeletal–Dental–Soft Tissue Compensation &amp; Camouflage Analysis
            </p>
          </div>
          <span className="font-mono text-xs text-slate-600">
            MDS Orthodontics Diagnostic Sheet
          </span>
        </div>
      </div>

      <main className="mx-auto w-full max-w-[1600px] flex-1 px-4 py-5 sm:px-6">
        <div className="print-grid-reset grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,44fr)_minmax(0,56fr)] lg:items-start">
          {/* Left Panel (44% track on desktop, sticky & independently scrollable) */}
          <div className="min-w-0 lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto lg:pr-1">
            <LeftInputPanel
              values={values}
              autoLinkAnb={autoLinkAnb}
              onToggleAutoLinkAnb={handleToggleAutoLinkAnb}
              onUpdateParam={handleUpdateParam}
              onApplyPreset={handleApplyPreset}
              activePresetId={activePresetId}
              patientInfo={patientInfo}
              onUpdatePatientInfo={setPatientInfo}
              normSet={normSet}
              onChangeNormSet={setNormSet}
            />
          </div>

          {/* Right Panel (56% track on desktop) */}
          <div className="min-w-0 flex flex-col gap-5">
            {/* Compact Right-Column Quick-Jump Bar */}
            <nav
              aria-label="Analysis sections"
              className="no-print flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-200/80 bg-white/90 px-3 py-2 shadow-2xs"
            >
              <span className="mr-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Sections:
              </span>
              {[
                { id: 'sec-tracing', label: 'Tracing & VTO' },
                { id: 'sec-diagnosis', label: 'Diagnosis & Plan' },
                { id: 'sec-steiner', label: 'Steiner Stick' },
                { id: 'sec-tweed', label: 'Tweed & Björk' },
                { id: 'sec-viva', label: 'PG Viva & Envelope' },
              ].map((sec) => (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() =>
                    document.getElementById(sec.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                  }
                  className="rounded-lg px-2.5 py-1 text-[11px] font-semibold text-slate-600 transition-colors hover:bg-teal-50 hover:text-[#0F766E] cursor-pointer"
                >
                  {sec.label}
                </button>
              ))}
            </nav>

            <div id="sec-tracing" className="scroll-mt-20">
              <CephalogramVisualizer
                values={values}
                selectedStructure={selectedStructure}
                onSelectStructure={setSelectedStructure}
                onUpdateParam={handleUpdateParam}
                onSurgicalVtoChange={setSurgicalVtoData}
              />
            </div>

            <div id="sec-diagnosis" className="scroll-mt-20">
              <DiagnosticEnginePanel values={values} diagnosis={diagnosis} />
            </div>

            <div id="sec-steiner" className="scroll-mt-20">
              <SteinerSticksPanel steiner={diagnosis.steinerStick} />
            </div>

            <div id="sec-tweed" className="scroll-mt-20">
              <TweedBjorkPanel values={values} diagnosis={diagnosis} />
            </div>

            <div id="sec-viva" className="scroll-mt-20">
              <PgTeachingPanel values={values} diagnosis={diagnosis} />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
