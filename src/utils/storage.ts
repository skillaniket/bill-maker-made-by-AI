import type { SavedInvoice, ShopProfile } from '../types/invoice';

const SHOP_PROFILE_KEY = 'billdesk_shop_profile_v1';
const INVOICES_KEY = 'billdesk_saved_invoices_v1';

const LEGACY_DEMO_SHOP_NAME = 'Kaveri Provision & General Store';
const LEGACY_DEMO_ADDRESS = '18 Station Road, Indiranagar, Bengaluru 560038';
const LEGACY_DEMO_PHONE = '+91 98450 22190';
const LEGACY_DEMO_GSTIN = '29AABCK4812M1Z4';
const LEGACY_DEMO_FOOTER =
  'Thank you for your business. Goods once sold can be exchanged within 7 days with bill.';

export const DEFAULT_SHOP_PROFILE: ShopProfile = {
  shopName: '',
  address: '',
  phone: '',
  gstin: '',
  invoicePrefix: 'INV-',
  currency: 'INR',
  defaultGstEnabled: false,
  defaultGstRate: 18,
  defaultPrintFormat: 'a4',
  footerNote: '',
};

function stripLegacyDemoProfile(parsed: Partial<ShopProfile>): ShopProfile {
  const isLegacyDemoShop =
    parsed.shopName === LEGACY_DEMO_SHOP_NAME &&
    parsed.address === LEGACY_DEMO_ADDRESS &&
    parsed.phone === LEGACY_DEMO_PHONE &&
    parsed.gstin === LEGACY_DEMO_GSTIN;

  if (isLegacyDemoShop) {
    return { ...DEFAULT_SHOP_PROFILE };
  }

  return {
    ...DEFAULT_SHOP_PROFILE,
    ...parsed,
    footerNote: parsed.footerNote === LEGACY_DEMO_FOOTER ? '' : (parsed.footerNote ?? ''),
  };
}

export function loadShopProfile(): ShopProfile {
  try {
    const raw = window.localStorage.getItem(SHOP_PROFILE_KEY);
    if (!raw) {
      return { ...DEFAULT_SHOP_PROFILE };
    }
    const parsed = JSON.parse(raw) as Partial<ShopProfile>;
    const cleaned = stripLegacyDemoProfile(parsed);
    if (cleaned.shopName === '' && parsed.shopName === LEGACY_DEMO_SHOP_NAME) {
      window.localStorage.setItem(SHOP_PROFILE_KEY, JSON.stringify(cleaned));
    }
    return cleaned;
  } catch {
    return { ...DEFAULT_SHOP_PROFILE };
  }
}

export function saveShopProfile(profile: ShopProfile): void {
  try {
    window.localStorage.setItem(SHOP_PROFILE_KEY, JSON.stringify(profile));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadSavedInvoices(): SavedInvoice[] {
  try {
    const raw = window.localStorage.getItem(INVOICES_KEY);
    if (raw === null) {
      return [];
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const userInvoices = (parsed as SavedInvoice[]).filter(
      (inv) => !(typeof inv?.id === 'string' && inv.id.startsWith('seed-inv-'))
    );
    if (userInvoices.length !== parsed.length) {
      window.localStorage.setItem(INVOICES_KEY, JSON.stringify(userInvoices));
    }
    return userInvoices;
  } catch {
    return [];
  }
}

export function persistSavedInvoices(invoices: SavedInvoice[]): void {
  try {
    window.localStorage.setItem(INVOICES_KEY, JSON.stringify(invoices));
  } catch {
    // Ignore storage quota errors
  }
}
