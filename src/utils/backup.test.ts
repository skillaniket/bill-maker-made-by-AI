import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildBackupPayload,
  buildSalesCsv,
  escapeCsvCell,
  parseAndValidateBackup,
} from './backup';
import { calculateInvoiceTotals } from './billing';
import type { SavedInvoice, ShopProfile } from '../types/invoice';

const sampleProfile: ShopProfile = {
  shopName: 'Kaveri Store',
  address: 'Main Road',
  phone: '+91 98450 00000',
  gstin: '',
  invoicePrefix: 'INV-',
  currency: 'INR',
  defaultGstEnabled: true,
  defaultGstRate: 18,
  defaultPrintFormat: 'a4',
  footerNote: 'Thank you',
};

const sampleItems = [
  {
    id: 'i1',
    name: 'Rice',
    quantity: 2,
    price: 100,
    adjustmentType: 'discount' as const,
    adjustmentPercent: 0,
  },
];

const sampleInvoice: SavedInvoice = {
  id: 'inv-1',
  invoiceNumber: 'INV-1001',
  dateISO: '2026-12-18',
  shopName: 'Kaveri Store',
  shopAddress: 'Main Road',
  shopPhone: '+91 98450 00000',
  shopGstin: '',
  customerName: 'Aniket, Kumar',
  customerPhone: '+91 99999 00000',
  paymentMethod: 'UPI',
  currency: 'INR',
  items: sampleItems,
  gstEnabled: true,
  gstRate: 18,
  notes: 'Thanks',
  totals: calculateInvoiceTotals(sampleItems, true, 18),
  savedAtISO: '2026-12-18T10:00:00.000Z',
};

test('backup payload round-trips cleanly through parseAndValidateBackup', () => {
  const payload = buildBackupPayload(sampleProfile, [sampleInvoice], 'emerald-gold');
  const parsed = parseAndValidateBackup(JSON.stringify(payload));
  assert.equal(parsed.ok, true);
  if (parsed.ok) {
    assert.equal(parsed.data.profile.shopName, 'Kaveri Store');
    assert.equal(parsed.data.invoices.length, 1);
    assert.equal(parsed.data.iconStyle, 'emerald-gold');
  }
});

test('parseAndValidateBackup rejects malformed or unrelated files', () => {
  assert.equal(parseAndValidateBackup('{not json').ok, false);
  assert.equal(parseAndValidateBackup(JSON.stringify({ app: 'Other', version: 1 })).ok, false);
  assert.equal(
    parseAndValidateBackup(
      JSON.stringify({
        app: 'BillDesk',
        version: 1,
        profile: { shopName: 'Shop' },
        invoices: [{ id: 'bad' }],
      })
    ).ok,
    false
  );
});

test('escapeCsvCell handles commas, quotes, and spreadsheet formula injection', () => {
  assert.equal(escapeCsvCell('Aniket, Kumar'), '"Aniket, Kumar"');
  assert.equal(escapeCsvCell('=SUM(A1:A2)'), "'=SUM(A1:A2)");
  assert.equal(escapeCsvCell('He said "Hi"'), '"He said ""Hi"""');
});

test('buildSalesCsv exports header and escaped invoice rows', () => {
  const csv = buildSalesCsv([sampleInvoice]);
  const lines = csv.split('\r\n');
  assert.equal(lines.length, 2);
  assert.match(lines[0], /^Invoice #,Bill Type,Date,Customer \/ Sender Name/);
  assert.match(lines[1], /^INV-1001,Retail,2026-12-18,"Aniket, Kumar"/);
  assert.match(lines[1], /236\.00,1,INR/);

  const courierCsv = buildSalesCsv([
    {
      ...sampleInvoice,
      id: 'inv-c1',
      invoiceNumber: 'INV-1002',
      billType: 'courier',
      courier: {
        trackingNumber: 'DTDC998877',
        courierPartner: 'DTDC',
        senderLocation: 'Puri',
        receiverName: 'Rohit Verma',
        receiverPhone: '+91 98100 11223',
        receiverAddress: '12 Park Street',
        pincode: '700016',
        packageType: 'Parcel',
        weightKg: '1.5',
        pieces: 2,
        serviceType: 'Express',
      },
    },
  ]);
  const courierLines = courierCsv.split('\r\n');
  assert.match(courierLines[1], /,Courier,/);
  assert.match(courierLines[1], /DTDC998877,DTDC,Rohit Verma,'\+91 98100 11223,700016,1\.5,Express$/);
});
