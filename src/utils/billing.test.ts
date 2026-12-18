import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildWhatsAppUrl,
  calculateInvoiceTotals,
  calculateLineItem,
  formatCurrency,
  formatWhatsAppMessage,
  getNextInvoiceNumber,
  hasValidationErrors,
  validateInvoiceDraft,
} from './billing';
import { buildPrintableInvoiceHtml, escapeHtml } from './printHtml';
import type { InvoiceDraft, InvoiceItem, SavedInvoice } from '../types/invoice';

test('calculateLineItem handles per-item discount accurately', () => {
  const item: InvoiceItem = {
    id: '1',
    name: 'Basmati Rice 5kg',
    quantity: 2,
    price: 450,
    adjustmentType: 'discount',
    adjustmentPercent: 10,
  };
  const result = calculateLineItem(item);
  assert.equal(result.baseAmount, 900);
  assert.equal(result.discountAmount, 90);
  assert.equal(result.taxAmount, 0);
  assert.equal(result.lineTotal, 810);
});

test('calculateLineItem handles per-item tax accurately', () => {
  const item: InvoiceItem = {
    id: '2',
    name: 'Cold Pressed Oil 1L',
    quantity: 3,
    price: 200,
    adjustmentType: 'tax',
    adjustmentPercent: 5,
  };
  const result = calculateLineItem(item);
  assert.equal(result.baseAmount, 600);
  assert.equal(result.discountAmount, 0);
  assert.equal(result.taxAmount, 30);
  assert.equal(result.lineTotal, 630);
});

test('calculateInvoiceTotals toggles GST on and off with CGST/SGST split', () => {
  const items: InvoiceItem[] = [
    {
      id: '1',
      name: 'Tea Pack',
      quantity: 2,
      price: 250,
      adjustmentType: 'discount',
      adjustmentPercent: 0,
    },
    {
      id: '2',
      name: 'Sugar 1kg',
      quantity: 1,
      price: 100,
      adjustmentType: 'discount',
      adjustmentPercent: 10,
    },
  ];

  const withoutGst = calculateInvoiceTotals(items, false, 18);
  assert.equal(withoutGst.grossSubtotal, 600);
  assert.equal(withoutGst.totalItemDiscount, 10);
  assert.equal(withoutGst.taxableSubtotal, 590);
  assert.equal(withoutGst.gstAmount, 0);
  assert.equal(withoutGst.grandTotal, 590);

  const withGst = calculateInvoiceTotals(items, true, 18);
  assert.equal(withGst.taxableSubtotal, 590);
  assert.equal(withGst.gstAmount, 106.2);
  assert.equal(withGst.cgstAmount, 53.1);
  assert.equal(withGst.sgstAmount, 53.1);
  assert.equal(withGst.grandTotal, 696.2);
});

test('validateInvoiceDraft catches missing shop name and incomplete items without silent fallback', () => {
  const badDraft: InvoiceDraft = {
    id: 'draft-1',
    invoiceNumber: 'INV-1001',
    dateISO: '2026-12-14',
    shopName: '   ',
    shopAddress: '',
    shopPhone: '',
    shopGstin: '',
    customerName: '',
    customerPhone: '',
    paymentMethod: 'Cash',
    currency: 'INR',
    items: [
      {
        id: 'row-1',
        name: '',
        quantity: 0,
        price: 100,
        adjustmentType: 'discount',
        adjustmentPercent: 0,
      },
    ],
    gstEnabled: false,
    gstRate: 18,
    notes: '',
  };

  const errors = validateInvoiceDraft(badDraft);
  assert.equal(hasValidationErrors(errors), true);
  assert.ok(errors.shopName);
  assert.ok(errors.itemRows?.['row-1']);
});

test('formatWhatsAppMessage and buildWhatsAppUrl include shop, items, GST, and encoded URL', () => {
  const draft: InvoiceDraft = {
    id: 'draft-2',
    invoiceNumber: 'INV-1005',
    dateISO: '2026-12-14',
    shopName: 'Verma General Store',
    shopAddress: '42 MG Road, Pune',
    shopPhone: '+91 98201 55410',
    shopGstin: '27AAACV1234F1Z5',
    customerName: 'Aarav Mehta',
    customerPhone: '+91 98111-22334',
    paymentMethod: 'UPI',
    currency: 'INR',
    items: [
      {
        id: 'r1',
        name: 'Almonds 500g',
        quantity: 1,
        price: 500,
        adjustmentType: 'discount',
        adjustmentPercent: 10,
      },
    ],
    gstEnabled: true,
    gstRate: 12,
    notes: 'Thank you for shopping!',
  };

  const totals = calculateInvoiceTotals(draft.items, draft.gstEnabled, draft.gstRate);
  const message = formatWhatsAppMessage(draft, totals);

  assert.match(message, /\*Verma General Store\*/);
  assert.match(message, /INV-1005/);
  assert.match(message, /Aarav Mehta/);
  assert.match(message, /Almonds 500g/);
  assert.match(message, /GST \(12%\)/);
  assert.match(message, /Grand Total:/);

  const urlWithPhone = buildWhatsAppUrl(message, draft.customerPhone);
  assert.ok(urlWithPhone.startsWith('https://wa.me/919811122334?text='));

  const urlWithoutPhone = buildWhatsAppUrl(message);
  assert.ok(urlWithoutPhone.startsWith('https://wa.me/?text='));
});

test('getNextInvoiceNumber increments highest numeric suffix', () => {
  const existing = [
    { invoiceNumber: 'INV-1001' },
    { invoiceNumber: 'INV-1009' },
    { invoiceNumber: 'INV-1004' },
  ] as SavedInvoice[];

  assert.equal(getNextInvoiceNumber('INV-', existing), 'INV-1010');
  assert.equal(getNextInvoiceNumber('SHOP-', []), 'SHOP-1001');
});

test('formatCurrency formats INR and USD cleanly', () => {
  assert.equal(formatCurrency(1250.5, 'INR'), '₹1,250.50');
  assert.equal(formatCurrency(99.9, 'USD'), '$99.90');
});

test('escapeHtml neutralizes HTML special characters', () => {
  assert.equal(escapeHtml('<script>"test" & \'x\'</script>'), '&lt;script&gt;&quot;test&quot; &amp; &#39;x&#39;&lt;/script&gt;');
});

test('buildPrintableInvoiceHtml generates escaped A4 and thermal printable documents', () => {
  const draft: InvoiceDraft = {
    id: 'p1',
    invoiceNumber: 'INV-2001',
    dateISO: '2026-12-14',
    shopName: 'A&B <Store>',
    shopAddress: 'Main Road',
    shopPhone: '9999999999',
    shopGstin: '',
    customerName: 'Ravi',
    customerPhone: '',
    paymentMethod: 'Cash',
    currency: 'INR',
    items: [
      {
        id: 'i1',
        name: 'Soap',
        quantity: 2,
        price: 50,
        adjustmentType: 'discount',
        adjustmentPercent: 0,
      },
    ],
    gstEnabled: true,
    gstRate: 18,
    notes: 'Thanks',
  };
  const totals = calculateInvoiceTotals(draft.items, true, 18);

  const a4 = buildPrintableInvoiceHtml(draft, totals, 'a4');
  assert.match(a4, /A&amp;B &lt;Store&gt;/);
  assert.match(a4, /size: A4/);
  assert.match(a4, /INV-2001/);

  const thermal = buildPrintableInvoiceHtml(draft, totals, 'thermal-80');
  assert.match(thermal, /width: 78mm/);
  assert.match(thermal, /GRAND TOTAL/);
});

test('courier bill includes tracking AWB, receiver details, and escapes HTML in print and WhatsApp', () => {
  const courierDraft: InvoiceDraft = {
    id: 'c1',
    invoiceNumber: 'INV-3001',
    dateISO: '2026-12-18',
    billType: 'courier',
    courier: {
      trackingNumber: 'BD12345678',
      courierPartner: 'Blue Dart',
      senderLocation: 'Bhubaneswar',
      receiverName: 'Sita <Das>',
      receiverPhone: '+91 98000 11122',
      receiverAddress: '45 MG Road, Kolkata',
      pincode: '700001',
      packageType: 'Box',
      weightKg: '2.5',
      pieces: 1,
      serviceType: 'Express',
    },
    shopName: 'Kaveri Courier Hub',
    shopAddress: 'Station Road',
    shopPhone: '9845022190',
    shopGstin: '',
    customerName: 'Arjun',
    customerPhone: '9999988888',
    paymentMethod: 'UPI',
    currency: 'INR',
    items: [
      {
        id: 'ci1',
        name: 'Courier Freight Charge',
        quantity: 1,
        price: 250,
        adjustmentType: 'discount',
        adjustmentPercent: 0,
      },
    ],
    gstEnabled: true,
    gstRate: 18,
    notes: 'Track online with AWB.',
  };

  const totals = calculateInvoiceTotals(courierDraft.items, true, 18);
  const wa = formatWhatsAppMessage(courierDraft, totals);
  assert.match(wa, /Courier Bill: \*INV-3001\*/);
  assert.match(wa, /Courier: Blue Dart/);
  assert.match(wa, /AWB \/ Tracking: \*BD12345678\*/);
  assert.match(wa, /Ship To: Sita <Das>/);
  assert.match(wa, /PIN 700001/);
  assert.match(wa, /Box · 2\.5 kg · Express/);

  const a4 = buildPrintableInvoiceHtml(courierDraft, totals, 'a4');
  assert.match(a4, /Courier Receipt/);
  assert.match(a4, /BD12345678/);
  assert.match(a4, /Sita &lt;Das&gt;/);
  assert.match(a4, /Receiver \(Ship To\)/);

  const thermal = buildPrintableInvoiceHtml(courierDraft, totals, 'thermal-80');
  assert.match(thermal, /COURIER DETAILS/);
  assert.match(thermal, /AWB: BD12345678/);
  assert.match(thermal, /To: Sita &lt;Das&gt;/);
});


