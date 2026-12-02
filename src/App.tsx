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
            {/* Highlighted Right-Column Quick-Jump Bar */}
            <nav
              aria-label="Analysis sections"
              className="no-print flex flex-wrap items-center gap-2 rounded-2xl border border-teal-700/20 bg-gradient-to-r from-teal-50/80 via-white to-indigo-50/70 px-3.5 py-2.5 shadow-xs"
            >
              <span className="mr-0.5 text-[11px] font-extrabold uppercase tracking-wider text-[#0F766E]">
                Jump to:
              </span>
              {[
                { id: 'sec-tracing', label: '1. Tracing & VTO', cls: 'border-teal-300 bg-teal-50 text-[#0F766E] hover:bg-[#0F766E] hover:text-white' },
                { id: 'sec-diagnosis', label: '2. Diagnosis & Plan', cls: 'border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-700 hover:text-white' },
                { id: 'sec-steiner', label: '3. Steiner Stick', cls: 'border-sky-300 bg-sky-50 text-sky-800 hover:bg-sky-700 hover:text-white' },
                { id: 'sec-tweed', label: '4. Tweed & Björk', cls: 'border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-700 hover:text-white' },
                { id: 'sec-viva', label: '5. PG Viva & Envelope', cls: 'border-indigo-300 bg-indigo-50 text-indigo-800 hover:bg-indigo-700 hover:text-white' },
              ].map((sec) => (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() =>
                    document.getElementById(sec.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                  }
                  className={`rounded-lg border px-3 py-1.5 text-xs font-bold shadow-2xs transition-colors cursor-pointer ${sec.cls}`}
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
