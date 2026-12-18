import { useEffect } from 'react';
import { Check, X } from 'lucide-react';
import {
  JAGANNATH_ICON_SAMPLES,
  JagannathLogo,
  type JagannathIconStyle,
} from './JagannathLogo';

interface JagannathIconModalProps {
  selectedStyle: JagannathIconStyle;
  onSelectStyle: (style: JagannathIconStyle) => void;
  onClose: () => void;
}

export function JagannathIconModal({
  selectedStyle,
  onSelectStyle,
  onClose,
}: JagannathIconModalProps) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="icon-samples-title"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl border border-[#E4E7EC] shadow-2xl w-full max-w-6xl max-h-[90vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 px-5 sm:px-6 py-4 border-b border-[#EEF2F6]">
          <div>
            <h2 id="icon-samples-title" className="text-lg font-bold tracking-tight text-[#0F172A]">
              Jagannath Ji Icon Samples
            </h2>
            <p className="text-xs sm:text-sm text-[#526071] mt-0.5">
              Apni pasand ka icon select karein — yeh turant BillDesk ke bagal me set ho jayega.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close icon samples"
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg text-[#526071] hover:text-[#0F172A] hover:bg-[#F1F5F9] transition-colors shrink-0"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-4 sm:p-5 overflow-y-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {JAGANNATH_ICON_SAMPLES.map((sample) => {
              const isSelected = selectedStyle === sample.id;
              return (
                <button
                  key={sample.id}
                  type="button"
                  onClick={() => onSelectStyle(sample.id)}
                  aria-pressed={isSelected}
                  className={`group text-left rounded-xl border p-3.5 transition-all flex flex-col gap-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0D7A5F] ${
                    isSelected
                      ? 'border-[#0D7A5F] bg-[#F2FBF8] ring-2 ring-[#0D7A5F]/20'
                      : 'border-[#E4E7EC] bg-white hover:border-[#0D7A5F]/50 hover:bg-[#FAFBFC]'
                  }`}
                >
                  <div className="flex items-center justify-center py-1.5">
                    <JagannathLogo style={sample.id} className="w-24 h-24" />
                  </div>

                  <div className="rounded-lg bg-white border border-[#E4E7EC] px-2.5 py-2 flex items-center justify-center gap-2">
                    <JagannathLogo style={sample.id} className="w-7 h-7" />
                    <span className="text-sm font-bold tracking-tight text-[#0F172A]">
                      BillDesk
                    </span>
                  </div>

                  <div className="flex-1 flex flex-col">
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="text-sm font-semibold text-[#0F172A] leading-tight">
                        {sample.label}
                      </span>
                    </div>
                    {sample.recommended && (
                      <span className="self-start mt-1 text-[10px] font-semibold text-[#0D7A5F] bg-[#E6F4EF] px-1.5 py-0.5 rounded">
                        Best Match
                      </span>
                    )}
                    <p className="text-xs text-[#526071] mt-1.5 leading-snug">{sample.tagline}</p>
                  </div>

                  <div
                    className={`w-full py-2 rounded-lg text-center text-xs font-semibold transition-colors inline-flex items-center justify-center gap-1.5 ${
                      isSelected
                        ? 'bg-[#0D7A5F] text-white'
                        : 'bg-[#F1F5F9] text-[#334155] group-hover:bg-[#E2E8F0]'
                    }`}
                  >
                    {isSelected ? (
                      <>
                        <Check className="w-3.5 h-3.5" aria-hidden="true" />
                        Selected
                      </>
                    ) : (
                      'Apply Icon'
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="px-5 sm:px-6 py-3.5 border-t border-[#EEF2F6] bg-[#FAFBFC] flex items-center justify-between gap-4">
          <span className="text-xs text-[#64748B]">
            Selection automatically saved in your browser
          </span>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center justify-center min-h-[40px] px-5 py-2 text-sm font-semibold text-white bg-[#0D7A5F] hover:bg-[#095E49] rounded-lg transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
