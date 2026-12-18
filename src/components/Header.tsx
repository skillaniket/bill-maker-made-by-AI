import { FilePlus2, History, Palette, ReceiptText, Store } from 'lucide-react';
import { JagannathLogo, type JagannathIconStyle } from './JagannathLogo';

export type AppView = 'editor' | 'history' | 'profile';

interface HeaderProps {
  activeView: AppView;
  onSelectView: (view: AppView) => void;
  onNewInvoice: () => void;
  invoiceCount: number;
  iconStyle: JagannathIconStyle;
  onOpenIconSamples: () => void;
}

export function Header({
  activeView,
  onSelectView,
  onNewInvoice,
  invoiceCount,
  iconStyle,
  onOpenIconSamples,
}: HeaderProps) {
  return (
    <>
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-[#E4E7EC]">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 h-[52px] md:h-16 flex items-center justify-between gap-3 md:gap-8">
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onSelectView('editor')}
              className="inline-flex items-center gap-2.5 text-lg md:text-xl font-bold tracking-tight text-[#0F172A] whitespace-nowrap shrink-0 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0D7A5F]"
            >
              <JagannathLogo style={iconStyle} />
              <span>BillDesk</span>
            </button>
            <button
              type="button"
              onClick={onOpenIconSamples}
              aria-label="Choose Jagannath Ji icon sample"
              title="Icon Samples"
              className="inline-flex items-center gap-1 px-2 py-1.5 text-xs font-medium text-[#526071] hover:text-[#0D7A5F] hover:bg-[#F1F5F9] rounded-lg border border-[#E4E7EC] transition-colors shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0D7A5F]"
            >
              <Palette className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">Icons</span>
            </button>
          </div>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium"
          >
            <button
              type="button"
              onClick={() => onSelectView('editor')}
              aria-current={activeView === 'editor' ? 'page' : undefined}
              className={`py-2 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                activeView === 'editor'
                  ? 'border-[#0D7A5F] text-[#0F172A]'
                  : 'border-transparent text-[#526071] hover:text-[#0F172A]'
              }`}
            >
              New Invoice
            </button>
            <button
              type="button"
              onClick={() => onSelectView('history')}
              aria-current={activeView === 'history' ? 'page' : undefined}
              className={`py-2 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                activeView === 'history'
                  ? 'border-[#0D7A5F] text-[#0F172A]'
                  : 'border-transparent text-[#526071] hover:text-[#0F172A]'
              }`}
            >
              Sales History ({invoiceCount})
            </button>
            <button
              type="button"
              onClick={() => onSelectView('profile')}
              aria-current={activeView === 'profile' ? 'page' : undefined}
              className={`py-2 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                activeView === 'profile'
                  ? 'border-[#0D7A5F] text-[#0F172A]'
                  : 'border-transparent text-[#526071] hover:text-[#0F172A]'
              }`}
            >
              Shop Profile
            </button>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={onNewInvoice}
              className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-4 py-2 text-sm font-medium text-white bg-[#0D7A5F] hover:bg-[#095E49] active:scale-[0.99] rounded-lg transition-all whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0D7A5F]"
            >
              <FilePlus2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>New Bill</span>
            </button>
          </div>
        </div>
      </header>

      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-sm border-t border-[#E4E7EC]"
      >
        <div className="grid grid-cols-3 h-[56px]">
          <button
            type="button"
            onClick={() => onSelectView('editor')}
            aria-current={activeView === 'editor' ? 'page' : undefined}
            className={`flex flex-col items-center justify-center gap-0.5 min-h-[44px] transition-colors ${
              activeView === 'editor' ? 'text-[#0D7A5F] font-semibold' : 'text-[#526071]'
            }`}
          >
            <ReceiptText className="w-5 h-5" aria-hidden="true" />
            <span className="text-[11px] leading-none">Billing</span>
          </button>

          <button
            type="button"
            onClick={() => onSelectView('history')}
            aria-current={activeView === 'history' ? 'page' : undefined}
            className={`flex flex-col items-center justify-center gap-0.5 min-h-[44px] transition-colors ${
              activeView === 'history' ? 'text-[#0D7A5F] font-semibold' : 'text-[#526071]'
            }`}
          >
            <History className="w-5 h-5" aria-hidden="true" />
            <span className="text-[11px] leading-none">History ({invoiceCount})</span>
          </button>

          <button
            type="button"
            onClick={() => onSelectView('profile')}
            aria-current={activeView === 'profile' ? 'page' : undefined}
            className={`flex flex-col items-center justify-center gap-0.5 min-h-[44px] transition-colors ${
              activeView === 'profile' ? 'text-[#0D7A5F] font-semibold' : 'text-[#526071]'
            }`}
          >
            <Store className="w-5 h-5" aria-hidden="true" />
            <span className="text-[11px] leading-none">Shop</span>
          </button>
        </div>
      </nav>
    </>
  );
}
