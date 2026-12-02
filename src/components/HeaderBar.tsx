import { FileDown } from 'lucide-react';

interface HeaderBarProps {
  onDownloadPdf: () => void;
  isExportingPdf: boolean;
}

export function HeaderBar({
  onDownloadPdf,
  isExportingPdf,
}: HeaderBarProps) {
  return (
    <header className="no-print sticky top-0 z-30 border-b border-slate-200/90 bg-white/95 backdrop-blur-md shadow-[0_2px_10px_rgba(15,23,42,0.05)]">
      <div className="h-1 w-full bg-gradient-to-r from-[#0F766E] via-[#0284C7] to-[#4F46E5]" />
      <div className="mx-auto flex max-w-[1600px] flex-col gap-3 px-4 py-3 sm:px-6 md:flex-row md:items-center md:justify-between md:gap-6">
        {/* Brand Lockup */}
        <div className="flex min-w-0 items-center gap-3">
          <div
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#117F73] to-[#0E6A60] text-white shadow-[0_3px_8px_rgba(17,127,115,0.28)] ring-1 ring-inset ring-white/20 sm:h-11 sm:w-11"
            aria-hidden="true"
          >
            {/* Minimal Cephalometric Reference Plane & SNA/SNB Angular Emblem */}
            <svg
              viewBox="0 0 24 24"
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M4.5 8.5L15.5 6" />
              <path d="M15.5 6L12 18.5" strokeOpacity="0.55" />
              <path d="M15.5 6L18.5 17.5" />
              <path d="M10.2 7.2A5.5 5.5 0 0 0 13.9 11.4" strokeOpacity="0.85" />
              <circle cx="4.5" cy="8.5" r="1.35" fill="currentColor" stroke="none" />
              <circle cx="15.5" cy="6" r="1.45" fill="currentColor" stroke="none" />
              <circle cx="18.5" cy="17.5" r="1.35" fill="currentColor" stroke="none" />
              <circle cx="12" cy="18.5" r="1.2" fill="currentColor" fillOpacity="0.7" stroke="none" />
            </svg>
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-[18px] font-extrabold tracking-[-0.02em] text-[#0F172A] sm:text-[20px] leading-tight">
                CephCompensate<span className="text-[#0F766E]">Pro</span>
              </h1>
              <span className="inline-flex items-center rounded-full border border-teal-700/20 bg-teal-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#0F766E]">
                MDS Ortho
              </span>
            </div>
            <p className="mt-0.5 text-[11px] font-medium text-slate-500 sm:text-[12.5px] leading-snug">
              Skeletal–Dental–Soft Tissue Compensation, Surgical VTO &amp; Camouflage Analyzer
            </p>
          </div>
        </div>

        {/* Credits Pill + Action Button */}
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3 shrink-0">
          <div className="inline-flex items-center justify-center rounded-full border border-slate-200/90 bg-slate-50/90 px-3 py-1.5 text-[11px] font-medium text-slate-600 shadow-2xs">
            <span className="mr-1.5 h-1.5 w-1.5 rounded-full bg-[#0F766E]" aria-hidden="true" />
            <span>
              Developed by{' '}
              <span className="font-semibold text-slate-800">
                Dr. Salman, Dr. Raghu, Dr. Srinivas Kumar
              </span>
            </span>
          </div>

          <button
            type="button"
            disabled={isExportingPdf}
            onClick={onDownloadPdf}
            className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-[10px] bg-gradient-to-r from-[#117F73] to-[#0F766E] px-4 text-[11.5px] font-semibold text-white shadow-[0_2px_6px_rgba(17,127,115,0.28)] transition-all duration-150 hover:from-[#0E6A60] hover:to-[#0C5950] active:scale-[0.99] disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#117F73] sm:h-[38px] sm:w-auto sm:text-xs whitespace-nowrap shrink-0 cursor-pointer"
          >
            <FileDown className="h-3.5 w-3.5 shrink-0 text-white/95" aria-hidden="true" />
            <span>{isExportingPdf ? 'Generating PDF...' : 'Download PDF'}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
