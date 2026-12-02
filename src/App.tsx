import { useMemo, useState } from 'react';
import { CephalogramVisualizer } from './components/CephalogramVisualizer';
import { DiagnosticEnginePanel } from './components/DiagnosticEnginePanel';
import { HeaderBar } from './components/HeaderBar';
import { LeftInputPanel } from './components/LeftInputPanel';
import { SteinerSticksPanel } from './components/SteinerSticksPanel';
import { TweedBjorkPanel } from './components/TweedBjorkPanel';
import {
  AnatomicalStructure,
  CephParamKey,
  CephValues,
  PresetCase,
} from './types/ceph';
import {
  CLASS_I_NORM,
  analyzeCephalometrics,
  clampParam,
} from './utils/cephEngine';
import { exportCephPdfReport } from './utils/pdfReport';

export default function App() {
  const [values, setValues] = useState<CephValues>({ ...CLASS_I_NORM });
  const [autoLinkAnb, setAutoLinkAnb] = useState<boolean>(true);
  const [activePresetId, setActivePresetId] = useState<string | null>('class-1-norm');
  const [selectedStructure, setSelectedStructure] = useState<AnatomicalStructure>(null);
  const [isExportingPdf, setIsExportingPdf] = useState<boolean>(false);

  const diagnosis = useMemo(() => analyzeCephalometrics(values), [values]);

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

  const handleApplyParsed = (partial: Partial<CephValues>) => {
    setActivePresetId(null);
    if (partial.anb !== undefined) setAutoLinkAnb(false);
    setValues((prev) => {
      const next = { ...prev };
      (Object.keys(partial) as CephParamKey[]).forEach((key) => {
        const raw = partial[key];
        if (typeof raw === 'number' && Number.isFinite(raw)) {
          next[key] = clampParam(key, raw);
        }
      });
      if (
        autoLinkAnb &&
        partial.anb === undefined &&
        (partial.sna !== undefined || partial.snb !== undefined)
      ) {
        next.anb = clampParam('anb', Math.round((next.sna - next.snb) * 10) / 10);
      }
      return next;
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
      await exportCephPdfReport(values, diagnosis);
    } finally {
      setIsExportingPdf(false);
    }
  };

  return (
    <div className="flex min-h-screen w-full flex-col overflow-x-hidden bg-[#F4F7FA] text-[#1E293B]">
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

      <main className="mx-auto w-full max-w-[1600px] flex-1 px-4 py-6 sm:px-6">
        <div className="print-grid-reset grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,44fr)_minmax(0,56fr)] lg:items-start">
          {/* Left Panel (44% track on desktop) */}
          <div className="min-w-0">
            <LeftInputPanel
              values={values}
              autoLinkAnb={autoLinkAnb}
              onToggleAutoLinkAnb={handleToggleAutoLinkAnb}
              onUpdateParam={handleUpdateParam}
              onApplyParsed={handleApplyParsed}
              onApplyPreset={handleApplyPreset}
              activePresetId={activePresetId}
            />
          </div>

          {/* Right Panel (56% track on desktop) */}
          <div className="min-w-0 flex flex-col gap-6">
            <CephalogramVisualizer
              values={values}
              selectedStructure={selectedStructure}
              onSelectStructure={setSelectedStructure}
              onUpdateParam={handleUpdateParam}
            />

            <SteinerSticksPanel steiner={diagnosis.steinerStick} />

            <TweedBjorkPanel values={values} diagnosis={diagnosis} />

            <DiagnosticEnginePanel values={values} diagnosis={diagnosis} />
          </div>
        </div>
      </main>

      <footer className="border-t border-slate-200/90 bg-white px-4 py-4 text-center text-xs font-medium text-slate-600 sm:px-6">
        Developed by Dr.Salman, Dr.Raghu, Dr.Srinivas Kumar
      </footer>
    </div>
  );
}
