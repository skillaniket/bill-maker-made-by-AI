import { useEffect, useMemo, useState } from 'react';
import { flushSync } from 'react-dom';
import { Header, type AppView } from './components/Header';
import { InvoiceEditor } from './components/InvoiceEditor';
import { InvoicePreview } from './components/InvoicePreview';
import { JagannathIconModal } from './components/JagannathIconModal';
import {
  loadJagannathIconStyle,
  saveJagannathIconStyle,
  type JagannathIconStyle,
} from './components/JagannathLogo';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PrintPreviewModal } from './components/PrintPreviewModal';
import { PWAInstallButton } from './components/PWAInstallButton';
import { SalesHistory } from './components/SalesHistory';
import { ShopProfileView } from './components/ShopProfileView';
import { WhatsAppModal } from './components/WhatsAppModal';
import type {
  InvoiceDraft,
  InvoiceItem,
  InvoiceTotals,
  PrintFormat,
  SavedInvoice,
  ShopProfile,
  ValidationErrors,
} from './types/invoice';
import {
  calculateInvoiceTotals,
  createEmptyItem,
  getNextInvoiceNumber,
  hasValidationErrors,
  validateInvoiceDraft,
} from './utils/billing';
import {
  loadSavedInvoices,
  loadShopProfile,
  persistSavedInvoices,
  saveShopProfile,
} from './utils/storage';

function makeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function buildNewDraft(profile: ShopProfile, existingInvoices: SavedInvoice[]): InvoiceDraft {
  return {
    id: makeId('inv'),
    invoiceNumber: getNextInvoiceNumber(profile.invoicePrefix, existingInvoices),
    dateISO: new Date().toISOString().slice(0, 10),
    shopName: profile.shopName,
    shopAddress: profile.address,
    shopPhone: profile.phone,
    shopGstin: profile.gstin,
    customerName: '',
    customerPhone: '',
    paymentMethod: 'Cash',
    currency: profile.currency,
    items: [
      {
        id: makeId('item'),
        name: 'Basmati Rice 5kg',
        quantity: 1,
        price: 480,
        adjustmentType: 'discount',
        adjustmentPercent: 5,
      },
      {
        id: makeId('item'),
        name: 'Sunflower Oil 1L',
        quantity: 2,
        price: 165,
        adjustmentType: 'discount',
        adjustmentPercent: 0,
      },
    ],
    gstEnabled: profile.defaultGstEnabled,
    gstRate: profile.defaultGstRate,
    notes: profile.footerNote,
  };
}

function buildBlankDraft(profile: ShopProfile, existingInvoices: SavedInvoice[]): InvoiceDraft {
  return {
    id: makeId('inv'),
    invoiceNumber: getNextInvoiceNumber(profile.invoicePrefix, existingInvoices),
    dateISO: new Date().toISOString().slice(0, 10),
    shopName: profile.shopName,
    shopAddress: profile.address,
    shopPhone: profile.phone,
    shopGstin: profile.gstin,
    customerName: '',
    customerPhone: '',
    paymentMethod: 'Cash',
    currency: profile.currency,
    items: [createEmptyItem(makeId('item'))],
    gstEnabled: profile.defaultGstEnabled,
    gstRate: profile.defaultGstRate,
    notes: profile.footerNote,
  };
}

export default function App() {
  const [profile, setProfile] = useState<ShopProfile>(() => loadShopProfile());
  const [savedInvoices, setSavedInvoices] = useState<SavedInvoice[]>(() => loadSavedInvoices());
  const [activeView, setActiveView] = useState<AppView>('editor');
  const [draft, setDraft] = useState<InvoiceDraft>(() => buildNewDraft(profile, savedInvoices));
  const [printFormat, setPrintFormat] = useState<PrintFormat>(profile.defaultPrintFormat);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [savedBanner, setSavedBanner] = useState<string | null>(null);

  const [whatsAppTarget, setWhatsAppTarget] = useState<{
    draft: InvoiceDraft;
    totals: InvoiceTotals;
  } | null>(null);

  const [printTarget, setPrintTarget] = useState<{
    draft: InvoiceDraft;
    totals: InvoiceTotals;
    format: PrintFormat;
  } | null>(null);
  const [showPrintModal, setShowPrintModal] = useState(false);
  const [iconStyle, setIconStyle] = useState<JagannathIconStyle>(() => loadJagannathIconStyle());
  const [showIconSamples, setShowIconSamples] = useState(false);

  const handleSelectIconStyle = (nextStyle: JagannathIconStyle) => {
    setIconStyle(nextStyle);
    saveJagannathIconStyle(nextStyle);
  };

  const totals = useMemo(
    () => calculateInvoiceTotals(draft.items, draft.gstEnabled, draft.gstRate),
    [draft.items, draft.gstEnabled, draft.gstRate]
  );

  useEffect(() => {
    const activeFormat = printTarget?.format ?? printFormat;
    document.body.dataset.printFormat = activeFormat;
  }, [printFormat, printTarget]);

  const handleSaveProfile = (next: ShopProfile) => {
    setProfile(next);
    saveShopProfile(next);
    setPrintFormat(next.defaultPrintFormat);
    setDraft((prev) => ({
      ...prev,
      shopName: next.shopName,
      shopAddress: next.address,
      shopPhone: next.phone,
      shopGstin: next.gstin,
      currency: next.currency,
      notes: next.footerNote,
    }));
  };

  const handleRestoreBackup = (
    nextProfile: ShopProfile,
    nextInvoices: SavedInvoice[],
    nextIconStyle?: JagannathIconStyle
  ) => {
    handleSaveProfile(nextProfile);
    setSavedInvoices(nextInvoices);
    persistSavedInvoices(nextInvoices);
    if (nextIconStyle) {
      handleSelectIconStyle(nextIconStyle);
    }
  };

  const handleNewBlankInvoice = () => {
    setDraft(buildBlankDraft(profile, savedInvoices));
    setErrors({});
    setSavedBanner(null);
    setActiveView('editor');
  };

  const handleAddItem = () => {
    setDraft((prev) => ({
      ...prev,
      items: [...prev.items, createEmptyItem(makeId('item'))],
    }));
  };

  const handleUpdateItem = (id: string, patch: Partial<InvoiceItem>) => {
    setDraft((prev) => ({
      ...prev,
      items: prev.items.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    }));
    setErrors((prev) => {
      if (!prev.itemRows?.[id] && !prev.items) return prev;
      const nextRows = { ...(prev.itemRows ?? {}) };
      delete nextRows[id];
      return { ...prev, items: undefined, itemRows: nextRows };
    });
  };

  const handleRemoveItem = (id: string) => {
    setDraft((prev) => {
      if (prev.items.length <= 1) return prev;
      return {
        ...prev,
        items: prev.items.filter((item) => item.id !== id),
      };
    });
  };

  const validateAndPersistCurrentDraft = (): SavedInvoice | null => {
    const validation = validateInvoiceDraft(draft);
    setErrors(validation);
    if (hasValidationErrors(validation)) {
      return null;
    }

    const updatedProfile: ShopProfile = {
      ...profile,
      shopName: draft.shopName.trim(),
      address: draft.shopAddress.trim(),
      phone: draft.shopPhone.trim(),
      gstin: draft.shopGstin.trim(),
    };
    setProfile(updatedProfile);
    saveShopProfile(updatedProfile);

    const record: SavedInvoice = {
      ...draft,
      shopName: draft.shopName.trim(),
      shopAddress: draft.shopAddress.trim(),
      shopPhone: draft.shopPhone.trim(),
      shopGstin: draft.shopGstin.trim(),
      customerName: draft.customerName.trim(),
      customerPhone: draft.customerPhone.trim(),
      totals,
      savedAtISO: new Date().toISOString(),
    };

    const existingIdx = savedInvoices.findIndex((inv) => inv.id === record.id);
    const nextList =
      existingIdx >= 0
        ? savedInvoices.map((inv, i) => (i === existingIdx ? record : inv))
        : [record, ...savedInvoices];

    setSavedInvoices(nextList);
    persistSavedInvoices(nextList);
    return record;
  };

  const handleSaveOnly = () => {
    const record = validateAndPersistCurrentDraft();
    if (!record) return;
    setSavedBanner(`Saved invoice ${record.invoiceNumber} to Sales History.`);
    window.setTimeout(() => setSavedBanner(null), 4000);
  };

  const runSystemPrintSync = (
    targetDraft: InvoiceDraft,
    targetTotals: InvoiceTotals,
    format: PrintFormat
  ) => {
    document.body.dataset.printFormat = format;
    flushSync(() => {
      setPrintTarget({ draft: targetDraft, totals: targetTotals, format });
    });
    window.print();
  };

  const openPrintPreview = (
    targetDraft: InvoiceDraft,
    targetTotals: InvoiceTotals,
    format: PrintFormat
  ) => {
    document.body.dataset.printFormat = format;
    flushSync(() => {
      setPrintTarget({ draft: targetDraft, totals: targetTotals, format });
      setShowPrintModal(true);
    });
    let embedded = false;
    try {
      embedded = window.self !== window.top;
    } catch {
      embedded = true;
    }
    if (!embedded) {
      window.print();
    }
  };

  const handleGenerateAndPrint = () => {
    const record = validateAndPersistCurrentDraft();
    if (!record) return;
    setSavedBanner(`Invoice ${record.invoiceNumber} saved and ready to print.`);
    openPrintPreview(record, record.totals, printFormat);
  };

  const handleOpenWhatsAppCurrent = () => {
    const validation = validateInvoiceDraft(draft);
    setErrors(validation);
    if (hasValidationErrors(validation)) return;
    setWhatsAppTarget({ draft, totals });
  };

  const handleLoadIntoEditor = (invoice: SavedInvoice) => {
    setDraft({
      ...invoice,
      id: makeId('inv'),
      invoiceNumber: getNextInvoiceNumber(profile.invoicePrefix, savedInvoices),
      dateISO: new Date().toISOString().slice(0, 10),
      items: invoice.items.map((item) => ({ ...item, id: makeId('item') })),
    });
    setErrors({});
    setSavedBanner(`Loaded items from ${invoice.invoiceNumber} as a new draft.`);
    setActiveView('editor');
  };

  const handleDeleteInvoice = (id: string) => {
    const nextList = savedInvoices.filter((inv) => inv.id !== id);
    setSavedInvoices(nextList);
    persistSavedInvoices(nextList);
  };

  const activePrintDraft = printTarget?.draft ?? draft;
  const activePrintTotals = printTarget?.totals ?? totals;
  const activePrintFormat = printTarget?.format ?? printFormat;

  return (
    <>
      <div className="screen-only-app min-h-screen flex flex-col bg-[#F7F8FA] text-[#0F172A]">
        <Header
          activeView={activeView}
          onSelectView={(view) => {
            setActiveView(view);
            setSavedBanner(null);
          }}
          onNewInvoice={handleNewBlankInvoice}
          invoiceCount={savedInvoices.length}
          iconStyle={iconStyle}
          onOpenIconSamples={() => setShowIconSamples(true)}
        />

        <PWAInstallButton variant="banner" />

        <main className="flex-1 max-w-[1380px] w-full mx-auto px-4 sm:px-6 pt-5 sm:pt-6 pb-24 md:pb-10">
          {activeView === 'editor' && (
            <InvoiceEditor
              draft={draft}
              totals={totals}
              printFormat={printFormat}
              errors={errors}
              savedBanner={savedBanner}
              onChangeDraft={(updater) => {
                setDraft(updater);
                setErrors((prev) => ({ ...prev, shopName: undefined }));
              }}
              onChangePrintFormat={setPrintFormat}
              onAddItem={handleAddItem}
              onUpdateItem={handleUpdateItem}
              onRemoveItem={handleRemoveItem}
              onSaveOnly={handleSaveOnly}
              onGenerateAndPrint={handleGenerateAndPrint}
              onOpenWhatsApp={handleOpenWhatsAppCurrent}
            />
          )}

          {activeView === 'history' && (
            <SalesHistory
              invoices={savedInvoices}
              defaultCurrency={profile.currency}
              defaultPrintFormat={profile.defaultPrintFormat}
              onCreateNew={handleNewBlankInvoice}
              onPrintInvoice={(inv, fmt) => openPrintPreview(inv, inv.totals, fmt)}
              onShareWhatsApp={(inv) => setWhatsAppTarget({ draft: inv, totals: inv.totals })}
              onLoadIntoEditor={handleLoadIntoEditor}
              onDeleteInvoice={handleDeleteInvoice}
            />
          )}

          {activeView === 'profile' && (
            <ShopProfileView
              profile={profile}
              invoices={savedInvoices}
              onSaveProfile={handleSaveProfile}
              onRestoreBackup={handleRestoreBackup}
              iconStyle={iconStyle}
              onSelectIconStyle={handleSelectIconStyle}
              onOpenIconSamples={() => setShowIconSamples(true)}
            />
          )}
        </main>

        {showPrintModal && printTarget && (
          <PrintPreviewModal
            draft={printTarget.draft}
            totals={printTarget.totals}
            format={printTarget.format}
            onChangeFormat={(nextFmt) => {
              document.body.dataset.printFormat = nextFmt;
              setPrintFormat(nextFmt);
              setPrintTarget((prev) => (prev ? { ...prev, format: nextFmt } : prev));
            }}
            onPrintNow={() =>
              runSystemPrintSync(printTarget.draft, printTarget.totals, printTarget.format)
            }
            onShareWhatsApp={() => {
              setShowPrintModal(false);
              setWhatsAppTarget({ draft: printTarget.draft, totals: printTarget.totals });
            }}
            onClose={() => setShowPrintModal(false)}
          />
        )}

        {whatsAppTarget && (
          <WhatsAppModal
            draft={whatsAppTarget.draft}
            totals={whatsAppTarget.totals}
            onClose={() => setWhatsAppTarget(null)}
          />
        )}

        {showIconSamples && (
          <JagannathIconModal
            selectedStyle={iconStyle}
            onSelectStyle={handleSelectIconStyle}
            onClose={() => setShowIconSamples(false)}
          />
        )}

        <OfflineIndicator />
      </div>

      {/* Dedicated clean print surface for A4, 80mm thermal, and 58mm thermal printers */}
      <div className="print-only-container" aria-hidden="true">
        <InvoicePreview
          draft={activePrintDraft}
          totals={activePrintTotals}
          format={activePrintFormat}
          isPrintNode
        />
      </div>
    </>
  );
}
