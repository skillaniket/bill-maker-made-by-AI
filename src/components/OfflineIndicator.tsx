import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-16 md:bottom-4 left-4 z-40 inline-flex items-center gap-2 rounded-lg bg-[#0F172A] px-3.5 py-2 text-xs font-medium text-white shadow-md border border-[#334155]"
    >
      <WifiOff className="w-3.5 h-3.5 text-[#F59E0B] shrink-0" aria-hidden="true" />
      <span>Offline mode · Billing &amp; local history remain active</span>
    </div>
  );
}
