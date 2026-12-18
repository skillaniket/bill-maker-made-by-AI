import { useEffect, useState } from 'react';
import { CheckCircle2, Download, Share, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallCardProps {
  variant?: 'banner' | 'section';
}

export function PWAInstallButton({ variant = 'banner' }: PWAInstallCardProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (!showGuide) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowGuide(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showGuide]);

  const handleInstallClick = async () => {
    if (isInstallable) {
      const result = await install();
      if (result === 'manual') {
        setShowGuide(true);
      }
      return;
    }
    setShowGuide(true);
  };

  if (variant === 'section') {
    return (
      <>
        <section
          aria-labelledby="install-app-heading"
          className="bg-white border border-[#E4E7EC] rounded-xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="flex items-start gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] flex items-center justify-center shrink-0">
              <Smartphone className="w-5 h-5 text-[#0D7A5F]" aria-hidden="true" />
            </div>
            <div>
              <h2 id="install-app-heading" className="text-base font-semibold text-[#0F172A]">
                Install BillDesk App
              </h2>
              <p className="text-xs sm:text-sm text-[#526071] mt-0.5">
                {isInstalled
                  ? 'BillDesk is installed on this device and works offline.'
                  : 'Add to your phone or computer home screen for full-screen offline billing.'}
              </p>
            </div>
          </div>

          {isInstalled ? (
            <div className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0D7A5F] shrink-0">
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              <span>Installed</span>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleInstallClick}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 text-sm font-semibold text-white bg-[#0D7A5F] hover:bg-[#095E49] rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{isIOS ? 'Install on iPhone' : 'Install App'}</span>
            </button>
          )}
        </section>

        {showGuide && <InstallGuideModal isIOS={isIOS} onClose={() => setShowGuide(false)} />}
      </>
    );
  }

  // Non-sticky inline install bar below header; auto-hidden when already installed or dismissed
  if (isInstalled || dismissed) {
    return null;
  }

  return (
    <>
      <div className="bg-white border-b border-[#E4E7EC]">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 py-2.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0 text-xs sm:text-sm text-[#334155]">
            <Smartphone className="w-4 h-4 text-[#0D7A5F] shrink-0" aria-hidden="true" />
            <span className="truncate">
              Install <strong className="font-semibold text-[#0F172A]">BillDesk App</strong> on your
              phone or desktop for offline billing
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleInstallClick}
              className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 text-xs font-semibold text-[#0D7A5F] bg-[#ECFDF5] hover:bg-[#D1FAE5] rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{isIOS ? 'Install on iOS' : 'Install App'}</span>
            </button>

            <button
              type="button"
              onClick={() => setDismissed(true)}
              aria-label="Dismiss install app banner"
              className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg text-[#64748B] hover:text-[#0F172A] hover:bg-[#F1F5F9] transition-colors"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {showGuide && <InstallGuideModal isIOS={isIOS} onClose={() => setShowGuide(false)} />}
    </>
  );
}

function InstallGuideModal({ isIOS, onClose }: { isIOS: boolean; onClose: () => void }) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="install-guide-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#0F172A]/50 backdrop-blur-[2px] p-0 sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full sm:max-w-md bg-white rounded-t-2xl sm:rounded-xl border border-[#E4E7EC] shadow-lg overflow-hidden">
        <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-[#EEF2F6]">
          <div className="flex items-center gap-2.5">
            <img
              src="/pwa-192x192.png"
              alt="BillDesk app icon"
              className="w-9 h-9 rounded-lg border border-[#E4E7EC]"
            />
            <div>
              <h2 id="install-guide-title" className="text-base font-semibold text-[#0F172A]">
                Install BillDesk App
              </h2>
              <p className="text-xs text-[#526071]">Works offline · Opens like a native app</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close install instructions"
            className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg text-[#526071] hover:text-[#0F172A] hover:bg-[#F1F5F9]"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-5 space-y-4 text-sm text-[#334155]">
          {isIOS ? (
            <div className="space-y-2.5">
              <div className="font-semibold text-[#0F172A] flex items-center gap-2">
                <Share className="w-4 h-4 text-[#0D7A5F]" aria-hidden="true" />
                <span>Install on iPhone / iPad (Safari)</span>
              </div>
              <ol className="list-decimal list-inside space-y-1.5 text-xs sm:text-sm text-[#475569] leading-relaxed">
                <li>
                  Tap the <strong className="text-[#0F172A]">Share</strong> icon in Safari&apos;s
                  bottom toolbar.
                </li>
                <li>
                  Scroll down and tap <strong className="text-[#0F172A]">Add to Home Screen</strong>.
                </li>
                <li>
                  Tap <strong className="text-[#0F172A]">Add</strong> to launch BillDesk full-screen.
                </li>
              </ol>
            </div>
          ) : (
            <div className="space-y-3.5">
              <div className="space-y-1.5">
                <div className="text-xs font-semibold text-[#0F172A]">
                  Android (Chrome / Edge)
                </div>
                <ol className="list-decimal list-inside space-y-1 text-xs text-[#475569] leading-relaxed">
                  <li>Open the live BillDesk link in Chrome on your phone.</li>
                  <li>
                    Tap the <strong className="text-[#0F172A]">three-dot menu (⋮)</strong> in the
                    top-right corner.
                  </li>
                  <li>
                    Tap <strong className="text-[#0F172A]">Install app</strong> or{' '}
                    <strong className="text-[#0F172A]">Add to Home screen</strong>.
                  </li>
                </ol>
              </div>

              <div className="pt-3 border-t border-[#EEF2F6] space-y-1.5">
                <div className="text-xs font-semibold text-[#0F172A]">
                  iPhone / iPad (Safari)
                </div>
                <p className="text-xs text-[#475569] leading-relaxed">
                  Tap <strong className="text-[#0F172A]">Share</strong> in Safari, then choose{' '}
                  <strong className="text-[#0F172A]">Add to Home Screen</strong>.
                </p>
              </div>

              <div className="pt-3 border-t border-[#EEF2F6] space-y-1.5">
                <div className="text-xs font-semibold text-[#0F172A]">
                  Windows PC (Edge / Chrome — Like Desktop Software)
                </div>
                <ol className="list-decimal list-inside space-y-1 text-xs text-[#475569] leading-relaxed">
                  <li>Open the live BillDesk link in Microsoft Edge or Google Chrome.</li>
                  <li>
                    Click the <strong className="text-[#0F172A]">Install app</strong> icon in the
                    right side of the address bar (or Menu → Apps → Install BillDesk).
                  </li>
                  <li>
                    BillDesk gets its own <strong className="text-[#0F172A]">Desktop &amp; Start Menu shortcut</strong>,
                    opens in a standalone window without browser tabs, and works offline.
                  </li>
                </ol>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={onClose}
            className="w-full min-h-[44px] rounded-lg bg-[#0F172A] hover:bg-[#1E293B] text-white text-sm font-medium transition-colors"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
}
