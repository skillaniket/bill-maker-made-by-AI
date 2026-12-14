import type { SavedInvoice, ShopProfile } from '../types/invoice';
import { calculateInvoiceTotals } from './billing';

const SHOP_PROFILE_KEY = 'billdesk_shop_profile_v1';
const INVOICES_KEY = 'billdesk_saved_invoices_v1';

export const DEFAULT_SHOP_PROFILE: ShopProfile = {
  shopName: 'Kaveri Provision & General Store',
  address: '18 Station Road, Indiranagar, Bengaluru 560038',
  phone: '+91 98450 22190',
  gstin: '29AABCK4812M1Z4',
  invoicePrefix: 'INV-',
  currency: 'INR',
  defaultGstEnabled: true,
  defaultGstRate: 18,
  defaultPrintFormat: 'a4',
  footerNote: 'Thank you for your business. Goods once sold can be exchanged within 7 days with bill.',
};

function buildSeedInvoices(): SavedInvoice[] {
  const now = new Date();
  const todayISO = now.toISOString().slice(0, 10);

  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayISO = yesterday.toISOString().slice(0, 10);

  const twoDaysAgo = new Date(now);
  twoDaysAgo.setDate(twoDaysAgo.getDate() - 2);
  const twoDaysAgoISO = twoDaysAgo.toISOString().slice(0, 10);

  const seed1Items = [
    {
      id: 's1-1',
      name: 'Sona Masoori Rice 10kg',
      quantity: 1,
      price: 680,
      adjustmentType: 'discount' as const,
      adjustmentPercent: 5,
    },
    {
      id: 's1-2',
      name: 'Cold-Pressed Groundnut Oil 1L',
      quantity: 2,
      price: 295,
      adjustmentType: 'discount' as const,
      adjustmentPercent: 0,
    },
    {
      id: 's1-3',
      name: 'Organic Toor Dal 2kg',
      quantity: 1,
      price: 340,
      adjustmentType: 'discount' as const,
      adjustmentPercent: 0,
    },
  ];

  const seed2Items = [
    {
      id: 's2-1',
      name: 'Filter Coffee Powder 500g',
      quantity: 2,
      price: 360,
      adjustmentType: 'discount' as const,
      adjustmentPercent: 0,
    },
    {
      id: 's2-2',
      name: 'Whole Cashews W240 250g',
      quantity: 1,
      price: 310,
      adjustmentType: 'tax' as const,
      adjustmentPercent: 5,
    },
  ];

  const seed3Items = [
    {
      id: 's3-1',
      name: 'Assam CTC Tea 1kg',
      quantity: 1,
      price: 490,
      adjustmentType: 'discount' as const,
      adjustmentPercent: 10,
    },
    {
      id: 's3-2',
      name: 'Jaggery Powder 1kg',
      quantity: 3,
      price: 115,
      adjustmentType: 'discount' as const,
      adjustmentPercent: 0,
    },
  ];

  return [
    {
      id: 'seed-inv-1003',
      invoiceNumber: 'INV-1003',
      dateISO: todayISO,
      shopName: DEFAULT_SHOP_PROFILE.shopName,
      shopAddress: DEFAULT_SHOP_PROFILE.address,
      shopPhone: DEFAULT_SHOP_PROFILE.phone,
      shopGstin: DEFAULT_SHOP_PROFILE.gstin,
      customerName: 'Rohan Kulkarni',
      customerPhone: '+91 99001 44320',
      paymentMethod: 'UPI',
      currency: 'INR',
      items: seed1Items,
      gstEnabled: true,
      gstRate: 5,
      notes: DEFAULT_SHOP_PROFILE.footerNote,
      totals: calculateInvoiceTotals(seed1Items, true, 5),
      savedAtISO: now.toISOString(),
    },
    {
      id: 'seed-inv-1002',
      invoiceNumber: 'INV-1002',
      dateISO: yesterdayISO,
      shopName: DEFAULT_SHOP_PROFILE.shopName,
      shopAddress: DEFAULT_SHOP_PROFILE.address,
      shopPhone: DEFAULT_SHOP_PROFILE.phone,
      shopGstin: DEFAULT_SHOP_PROFILE.gstin,
      customerName: 'Meera Nair',
      customerPhone: '+91 98451 77812',
      paymentMethod: 'Card',
      currency: 'INR',
      items: seed2Items,
      gstEnabled: true,
      gstRate: 12,
      notes: DEFAULT_SHOP_PROFILE.footerNote,
      totals: calculateInvoiceTotals(seed2Items, true, 12),
      savedAtISO: yesterday.toISOString(),
    },
    {
      id: 'seed-inv-1001',
      invoiceNumber: 'INV-1001',
      dateISO: twoDaysAgoISO,
      shopName: DEFAULT_SHOP_PROFILE.shopName,
      shopAddress: DEFAULT_SHOP_PROFILE.address,
      shopPhone: DEFAULT_SHOP_PROFILE.phone,
      shopGstin: DEFAULT_SHOP_PROFILE.gstin,
      customerName: 'Walk-in Customer',
      customerPhone: '',
      paymentMethod: 'Cash',
      currency: 'INR',
      items: seed3Items,
      gstEnabled: false,
      gstRate: 0,
      notes: DEFAULT_SHOP_PROFILE.footerNote,
      totals: calculateInvoiceTotals(seed3Items, false, 0),
      savedAtISO: twoDaysAgo.toISOString(),
    },
  ];
}

export function loadShopProfile(): ShopProfile {
  try {
    const raw = window.localStorage.getItem(SHOP_PROFILE_KEY);
    if (!raw) {
      window.localStorage.setItem(SHOP_PROFILE_KEY, JSON.stringify(DEFAULT_SHOP_PROFILE));
      return DEFAULT_SHOP_PROFILE;
    }
    const parsed = JSON.parse(raw) as Partial<ShopProfile>;
    return {
      ...DEFAULT_SHOP_PROFILE,
      ...parsed,
    };
  } catch {
    return DEFAULT_SHOP_PROFILE;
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
      const seeded = buildSeedInvoices();
      window.localStorage.setItem(INVOICES_KEY, JSON.stringify(seeded));
      return seeded;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed as SavedInvoice[];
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
