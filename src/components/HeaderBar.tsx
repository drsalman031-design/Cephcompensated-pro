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
    <header className="no-print sticky top-0 z-30 border-b border-slate-200/90 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
      <div className="mx-auto flex max-w-[1600px] flex-col gap-2.5 px-4 py-2.5 sm:px-6 sm:py-3 md:flex-row md:items-center md:justify-between md:gap-6">
        {/* Brand Lockup */}
        <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
          <div
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[12px] bg-[#117F73] text-white shadow-[0_1px_2px_rgba(17,127,115,0.28)] ring-1 ring-inset ring-white/15 sm:h-10 sm:w-10"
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
            <h1 className="text-[17px] font-bold tracking-[-0.015em] text-[#0F172A] sm:text-[19px] leading-tight">
              CephCompensatePro
            </h1>
            <p className="text-[11px] font-medium text-slate-500 sm:text-[12.5px] leading-snug">
              Skeletal–Dental–Soft Tissue Compensation &amp; Camouflage Analyzer
            </p>
          </div>
        </div>

        {/* Action Button */}
        <div className="flex w-full shrink-0 sm:w-auto sm:items-center">
          <button
            type="button"
            disabled={isExportingPdf}
            onClick={onDownloadPdf}
            className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-[10px] bg-[#117F73] px-4 text-[11.5px] font-semibold text-white shadow-[0_1px_2px_rgba(17,127,115,0.22)] transition-colors duration-150 hover:bg-[#0E6A60] active:bg-[#0C5950] disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#117F73] sm:h-[38px] sm:w-auto sm:text-xs whitespace-nowrap shrink-0 cursor-pointer"
          >
            <FileDown className="h-3.5 w-3.5 shrink-0 text-white/95" aria-hidden="true" />
            <span>{isExportingPdf ? 'Generating PDF...' : 'Download PDF'}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
