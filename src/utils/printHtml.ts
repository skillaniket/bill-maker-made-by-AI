import type { InvoiceDraft, InvoiceTotals, PrintFormat } from '../types/invoice';
import { calculateLineItem, formatCurrency, formatInvoiceDate } from './billing';

export function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function buildPrintableInvoiceHtml(
  draft: InvoiceDraft,
  totals: InvoiceTotals,
  format: PrintFormat
): string {
  const shopName = escapeHtml(draft.shopName.trim() || 'Shop Invoice');
  const shopAddress = escapeHtml(draft.shopAddress.trim()).replace(/\n/g, '<br/>');
  const shopPhone = escapeHtml(draft.shopPhone.trim());
  const shopGstin = escapeHtml(draft.shopGstin.trim());
  const customerName = escapeHtml(draft.customerName.trim() || 'Walk-in Customer');
  const customerPhone = escapeHtml(draft.customerPhone.trim());
  const invoiceNo = escapeHtml(draft.invoiceNumber);
  const dateStr = escapeHtml(formatInvoiceDate(draft.dateISO));
  const payment = escapeHtml(draft.paymentMethod);
  const notes = escapeHtml(draft.notes.trim() || 'Thank you for your business.').replace(/\n/g, '<br/>');

  const isThermal = format === 'thermal-80' || format === 'thermal-58';
  const paperWidth = format === 'thermal-58' ? '56mm' : format === 'thermal-80' ? '78mm' : '210mm';

  if (isThermal) {
    const fontSize = format === 'thermal-58' ? '11px' : '12px';
    const itemRows = draft.items
      .map((item) => {
        const calc = calculateLineItem(item);
        const adj =
          item.adjustmentPercent > 0
            ? item.adjustmentType === 'discount'
              ? ` -${item.adjustmentPercent}%`
              : ` +${item.adjustmentPercent}%`
            : '';
        return `
          <div class="item">
            <div class="row">
              <span class="bold">${escapeHtml(item.name.trim() || 'Item')}</span>
              <span class="bold">${escapeHtml(formatCurrency(calc.lineTotal, draft.currency))}</span>
            </div>
            <div class="sub">${item.quantity} x ${escapeHtml(formatCurrency(item.price, draft.currency))}${escapeHtml(adj)}</div>
          </div>`;
      })
      .join('');

    return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Invoice ${invoiceNo}</title>
  <style>
    @page { margin: 2mm; }
    * { box-sizing: border-box; }
    body { margin: 0; padding: 16px; background: #f1f5f9; font-family: "Courier New", Courier, monospace; color: #0f172a; }
    .toolbar { max-width: 340px; margin: 0 auto 12px; display: flex; justify-content: center; }
    .print-btn { background: #0d7a5f; color: #fff; border: 0; border-radius: 8px; padding: 10px 18px; font: 600 14px system-ui, sans-serif; cursor: pointer; }
    .sheet { width: ${paperWidth}; margin: 0 auto; background: #fff; padding: 10px; font-size: ${fontSize}; line-height: 1.45; box-shadow: 0 1px 4px rgba(0,0,0,0.08); }
    .center { text-align: center; }
    .bold { font-weight: 700; }
    .hr { border-top: 1px dashed #64748b; margin: 8px 0; }
    .row { display: flex; justify-content: space-between; gap: 8px; }
    .item { padding: 4px 0; border-bottom: 1px dotted #cbd5e1; }
    .sub { font-size: 10px; color: #475569; }
    .total { font-size: 14px; font-weight: 700; border-top: 1px solid #0f172a; padding-top: 6px; margin-top: 6px; }
    @media print {
      body { background: #fff; padding: 0; }
      .toolbar { display: none; }
      .sheet { width: ${paperWidth}; box-shadow: none; margin: 0; padding: 2mm; }
    }
  </style>
</head>
<body>
  <div class="toolbar"><button class="print-btn" onclick="window.print()">Print Receipt</button></div>
  <div class="sheet">
    <div class="center">
      <div class="bold" style="font-size:14px">${shopName}</div>
      ${shopAddress ? `<div>${shopAddress}</div>` : ''}
      ${shopPhone ? `<div>Ph: ${shopPhone}</div>` : ''}
      ${shopGstin ? `<div>GSTIN: ${shopGstin}</div>` : ''}
    </div>
    <div class="hr"></div>
    <div class="row"><span>Bill: ${invoiceNo}</span><span>${dateStr}</span></div>
    <div class="row"><span>Cust: ${customerName}</span><span>${payment}</span></div>
    ${customerPhone ? `<div>Mob: ${customerPhone}</div>` : ''}
    <div class="hr"></div>
    <div class="row bold" style="border-bottom:1px solid #cbd5e1;padding-bottom:4px"><span>Item</span><span>Amount</span></div>
    ${itemRows}
    <div class="hr"></div>
    <div class="row"><span>Subtotal</span><span>${escapeHtml(formatCurrency(totals.taxableSubtotal, draft.currency))}</span></div>
    ${totals.totalItemDiscount > 0 ? `<div class="row"><span>Item Savings</span><span>-${escapeHtml(formatCurrency(totals.totalItemDiscount, draft.currency))}</span></div>` : ''}
    ${draft.gstEnabled && draft.gstRate > 0 ? `<div class="row"><span>CGST (${draft.gstRate / 2}%)</span><span>${escapeHtml(formatCurrency(totals.cgstAmount, draft.currency))}</span></div><div class="row"><span>SGST (${draft.gstRate / 2}%)</span><span>${escapeHtml(formatCurrency(totals.sgstAmount, draft.currency))}</span></div>` : ''}
    <div class="row total"><span>GRAND TOTAL</span><span>${escapeHtml(formatCurrency(totals.grandTotal, draft.currency))}</span></div>
    <div class="hr"></div>
    <div class="center sub">${notes}<br/><br/>*** End of Receipt ***</div>
  </div>
</body>
</html>`;
  }

  const tableRows = draft.items
    .map((item, idx) => {
      const calc = calculateLineItem(item);
      const adjText =
        item.adjustmentPercent > 0
          ? item.adjustmentType === 'discount'
            ? `-${item.adjustmentPercent}%`
            : `+${item.adjustmentPercent}%`
          : '—';
      return `
        <tr>
          <td class="mono muted">${idx + 1}</td>
          <td>${escapeHtml(item.name.trim() || 'Item')}</td>
          <td class="right mono">${item.quantity}</td>
          <td class="right mono">${escapeHtml(formatCurrency(item.price, draft.currency))}</td>
          <td class="right mono muted">${escapeHtml(adjText)}</td>
          <td class="right mono bold">${escapeHtml(formatCurrency(calc.lineTotal, draft.currency))}</td>
        </tr>`;
    })
    .join('');

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Invoice ${invoiceNo}</title>
  <style>
    @page { size: A4; margin: 12mm; }
    * { box-sizing: border-box; }
    body { margin: 0; padding: 24px; background: #f1f5f9; font-family: system-ui, -apple-system, sans-serif; color: #0f172a; }
    .toolbar { max-width: 794px; margin: 0 auto 14px; display: flex; justify-content: flex-end; }
    .print-btn { background: #0d7a5f; color: #fff; border: 0; border-radius: 8px; padding: 10px 18px; font: 600 14px system-ui, sans-serif; cursor: pointer; }
    .sheet { max-width: 794px; margin: 0 auto; background: #fff; padding: 32px; border: 1px solid #e2e8f0; border-radius: 8px; }
    .header { display: flex; justify-content: space-between; gap: 16px; padding-bottom: 16px; border-bottom: 1px solid #e2e8f0; }
    .meta { display: flex; justify-content: space-between; padding: 14px 0; border-bottom: 1px solid #e2e8f0; font-size: 13px; }
    .muted { color: #526071; }
    .mono { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-variant-numeric: tabular-nums; }
    .bold { font-weight: 600; }
    .right { text-align: right; }
    table { width: 100%; border-collapse: collapse; margin-top: 16px; font-size: 13px; }
    th { text-align: left; padding: 8px; border-bottom: 1px solid #cbd5e1; color: #475569; font-weight: 600; }
    td { padding: 8px; border-bottom: 1px solid #eef2f6; }
    .totals { width: 260px; margin-left: auto; margin-top: 16px; font-size: 13px; }
    .trow { display: flex; justify-content: space-between; padding: 4px 0; }
    .grand { border-top: 2px solid #0f172a; margin-top: 8px; padding-top: 8px; font-size: 16px; font-weight: 700; }
    .footer { margin-top: 32px; padding-top: 12px; border-top: 1px solid #eef2f6; display: flex; justify-content: space-between; align-items: flex-end; font-size: 12px; color: #526071; }
    .sig { width: 150px; border-top: 1px solid #94a3b8; padding-top: 4px; text-align: right; }
    @media print {
      body { background: #fff; padding: 0; }
      .toolbar { display: none; }
      .sheet { border: 0; border-radius: 0; padding: 0; max-width: 100%; }
    }
  </style>
</head>
<body>
  <div class="toolbar"><button class="print-btn" onclick="window.print()">Print A4 Invoice</button></div>
  <div class="sheet">
    <div class="header">
      <div>
        <div style="font-size:20px;font-weight:700">${shopName}</div>
        ${shopAddress ? `<div class="muted" style="font-size:13px;margin-top:4px">${shopAddress}</div>` : ''}
        <div class="muted mono" style="font-size:12px;margin-top:6px">${[shopPhone, shopGstin ? `GSTIN: ${shopGstin}` : ''].filter(Boolean).join(' · ')}</div>
      </div>
      <div class="right">
        <div class="muted" style="font-size:12px">${draft.gstEnabled ? 'Tax Invoice' : 'Cash Memo / Invoice'}</div>
        <div class="mono bold" style="font-size:18px;margin-top:2px">${invoiceNo}</div>
        <div class="muted mono" style="font-size:12px;margin-top:4px">${dateStr}</div>
      </div>
    </div>
    <div class="meta">
      <div>
        <div class="muted" style="font-size:12px">Billed To</div>
        <div class="bold" style="font-size:14px;margin-top:2px">${customerName}</div>
        ${customerPhone ? `<div class="muted mono" style="font-size:12px">${customerPhone}</div>` : ''}
      </div>
      <div class="right">
        <div class="muted" style="font-size:12px">Payment Mode</div>
        <div class="bold" style="font-size:14px;margin-top:2px">${payment}</div>
        <div class="muted" style="font-size:12px">${draft.gstEnabled ? `GST Applied (${draft.gstRate}%)` : 'Non-GST Bill'}</div>
      </div>
    </div>
    <table>
      <thead>
        <tr>
          <th>#</th>
          <th>Item</th>
          <th class="right">Qty</th>
          <th class="right">Price</th>
          <th class="right">Tax / Disc</th>
          <th class="right">Total</th>
        </tr>
      </thead>
      <tbody>${tableRows}</tbody>
    </table>
    <div class="totals">
      <div class="trow"><span class="muted">Gross Amount</span><span class="mono">${escapeHtml(formatCurrency(totals.grossSubtotal, draft.currency))}</span></div>
      ${totals.totalItemDiscount > 0 ? `<div class="trow"><span class="muted">Item Discounts</span><span class="mono">-${escapeHtml(formatCurrency(totals.totalItemDiscount, draft.currency))}</span></div>` : ''}
      ${totals.totalItemTax > 0 ? `<div class="trow"><span class="muted">Item Taxes</span><span class="mono">+${escapeHtml(formatCurrency(totals.totalItemTax, draft.currency))}</span></div>` : ''}
      <div class="trow bold" style="border-top:1px solid #eef2f6;padding-top:6px"><span>Subtotal</span><span class="mono">${escapeHtml(formatCurrency(totals.taxableSubtotal, draft.currency))}</span></div>
      ${draft.gstEnabled && draft.gstRate > 0 ? `<div class="trow"><span class="muted">CGST (${draft.gstRate / 2}%)</span><span class="mono">${escapeHtml(formatCurrency(totals.cgstAmount, draft.currency))}</span></div><div class="trow"><span class="muted">SGST (${draft.gstRate / 2}%)</span><span class="mono">${escapeHtml(formatCurrency(totals.sgstAmount, draft.currency))}</span></div>` : ''}
      <div class="trow grand"><span>Grand Total</span><span class="mono">${escapeHtml(formatCurrency(totals.grandTotal, draft.currency))}</span></div>
    </div>
    <div class="footer">
      <div style="max-width:420px">${notes}</div>
      <div class="sig">Authorized Signature</div>
    </div>
  </div>
</body>
</html>`;
}
