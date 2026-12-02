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
  const [activeTab, setActiveTab] = useState<'diagnosis' | 'steiner' | 'tweed' | 'viva'>('diagnosis');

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
        {/* Top Live Diagnosis Summary Strip */}
        <div className="no-print mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white/95 px-4 py-3 shadow-[0_2px_10px_-2px_rgba(15,23,42,0.05)] backdrop-blur-sm">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0F766E] px-3 py-1 text-xs font-bold text-white shadow-2xs">
              {diagnosis.primaryBannerTitle}
            </span>
            <span className="rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-[11px] font-semibold text-indigo-800">
              {diagnosis.pathway}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] font-semibold tabular-nums">
            <span className="rounded-lg border border-indigo-200/80 bg-indigo-50/70 px-2.5 py-1 text-indigo-900">
              Skeletal {diagnosis.skeletalCompensationIndex}%
            </span>
            <span className="rounded-lg border border-teal-200/80 bg-teal-50/70 px-2.5 py-1 text-teal-900">
              Dental {diagnosis.dentalCompensationIndex}%
            </span>
            <span className="rounded-lg border border-sky-200/80 bg-sky-50/70 px-2.5 py-1 text-sky-900">
              Soft Tissue {diagnosis.softTissueMaskingIndex}%
            </span>
            <span className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-slate-700">
              FMIA {diagnosis.fmia}°
            </span>
          </div>
        </div>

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
            <CephalogramVisualizer
              values={values}
              selectedStructure={selectedStructure}
              onSelectStructure={setSelectedStructure}
              onUpdateParam={handleUpdateParam}
              onSurgicalVtoChange={setSurgicalVtoData}
            />

            {/* Tabbed Analysis Switcher */}
            <div className="no-print grid grid-cols-2 gap-1.5 rounded-2xl border border-slate-200/80 bg-white p-1.5 shadow-[0_2px_10px_-2px_rgba(15,23,42,0.04)] sm:grid-cols-4">
              {(
                [
                  { id: 'diagnosis', label: '1. Diagnosis & Plan' },
                  { id: 'steiner', label: '2. Steiner Stick' },
                  { id: 'tweed', label: '3. Tweed & Björk' },
                  { id: 'viva', label: '4. PG Viva & Envelope' },
                ] as const
              ).map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`rounded-xl px-3 py-2 text-center text-xs font-bold transition-all cursor-pointer ${
                      isActive
                        ? 'bg-gradient-to-r from-[#117F73] to-[#0F766E] text-white shadow-xs'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className={activeTab === 'diagnosis' ? 'block' : 'hidden print:block'}>
              <DiagnosticEnginePanel values={values} diagnosis={diagnosis} />
            </div>

            <div className={activeTab === 'steiner' ? 'block' : 'hidden print:block'}>
              <SteinerSticksPanel steiner={diagnosis.steinerStick} />
            </div>

            <div className={activeTab === 'tweed' ? 'block' : 'hidden print:block'}>
              <TweedBjorkPanel values={values} diagnosis={diagnosis} />
            </div>

            <div className={activeTab === 'viva' ? 'block' : 'hidden print:block'}>
              <PgTeachingPanel values={values} diagnosis={diagnosis} />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
