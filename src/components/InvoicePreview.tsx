import type { InvoiceDraft, InvoiceTotals, PrintFormat } from '../types/invoice';
import { calculateLineItem, formatCurrency, formatInvoiceDate } from '../utils/billing';

interface InvoicePreviewProps {
  draft: InvoiceDraft;
  totals: InvoiceTotals;
  format: PrintFormat;
  isPrintNode?: boolean;
}

export function InvoicePreview({
  draft,
  totals,
  format,
  isPrintNode = false,
}: InvoicePreviewProps) {
  const validItems = draft.items.filter((item) => item.name.trim() || item.price > 0);
  const shopName = draft.shopName.trim() || 'Your Shop Name';
  const customerName = draft.customerName.trim() || 'Walk-in Customer';
  const formattedDate = formatInvoiceDate(draft.dateISO);
  const isCourier = draft.billType === 'courier' && Boolean(draft.courier);
  const courier = draft.courier;
  const packageSummary = isCourier && courier
    ? [
        courier.packageType,
        courier.weightKg.trim() ? `${courier.weightKg.trim()} kg` : '',
        courier.pieces > 1 ? `${courier.pieces} pcs` : '',
        courier.serviceType,
      ]
        .filter(Boolean)
        .join(' · ')
    : '';

  if (format === 'thermal-80' || format === 'thermal-58') {
    const isNarrow = format === 'thermal-58';
    const containerWidth = isPrintNode
      ? 'w-full'
      : isNarrow
        ? 'w-[248px]'
        : 'w-[320px]';

    return (
      <div
        data-testid={isPrintNode ? 'print-thermal-sheet' : 'preview-thermal-sheet'}
        className={`${containerWidth} mx-auto bg-white text-[#0F172A] font-mono tabular-nums ${
          isPrintNode ? '' : 'border border-[#D5DBE3] shadow-xs rounded-sm px-4 py-5'
        } ${isNarrow ? 'text-[11px] leading-[1.45]' : 'text-[12px] leading-[1.5]'}`}
      >
        <div className="text-center pb-2.5 border-b border-dashed border-[#94A3B8]">
          <div className={`font-semibold tracking-tight ${isNarrow ? 'text-[13px]' : 'text-[15px]'}`}>
            {shopName}
          </div>
          {draft.shopAddress.trim() && (
            <div className="text-[#334155] mt-0.5 whitespace-pre-line">{draft.shopAddress.trim()}</div>
          )}
          {draft.shopPhone.trim() && (
            <div className="text-[#334155] mt-0.5">Ph: {draft.shopPhone.trim()}</div>
          )}
          {draft.shopGstin.trim() && (
            <div className="text-[#334155] mt-0.5">GSTIN: {draft.shopGstin.trim()}</div>
          )}
        </div>

        <div className="py-2 border-b border-dashed border-[#94A3B8] space-y-0.5">
          <div className="flex justify-between gap-2">
            <span>{isCourier ? 'CN' : 'Bill'}: {draft.invoiceNumber}</span>
            <span>{formattedDate}</span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="truncate">{isCourier ? 'From' : 'Cust'}: {customerName}</span>
            <span className="shrink-0">{draft.paymentMethod}</span>
          </div>
          {draft.customerPhone.trim() && (
            <div className="text-[#334155]">Mob: {draft.customerPhone.trim()}</div>
          )}
          {isCourier && courier?.senderLocation.trim() && (
            <div className="text-[#334155]">Origin: {courier.senderLocation.trim()}</div>
          )}
        </div>

        {isCourier && courier && (
          <div className="py-2 border-b border-dashed border-[#94A3B8] space-y-0.5">
            <div className="font-semibold text-[10px] tracking-wide uppercase text-[#0F172A]">
              Courier Details
            </div>
            {courier.courierPartner.trim() && (
              <div>Partner: {courier.courierPartner.trim()}</div>
            )}
            {courier.trackingNumber.trim() && (
              <div className="font-semibold">AWB: {courier.trackingNumber.trim()}</div>
            )}
            {courier.receiverName.trim() && (
              <div>To: {courier.receiverName.trim()}</div>
            )}
            {courier.receiverPhone.trim() && (
              <div className="text-[#334155]">To Mob: {courier.receiverPhone.trim()}</div>
            )}
            {(courier.receiverAddress.trim() || courier.pincode.trim()) && (
              <div className="text-[#334155] break-words">
                {[
                  courier.receiverAddress.trim(),
                  courier.pincode.trim() ? `PIN ${courier.pincode.trim()}` : '',
                ]
                  .filter(Boolean)
                  .join(', ')}
              </div>
            )}
            {packageSummary && (
              <div className="text-[10px] text-[#475569]">{packageSummary}</div>
            )}
          </div>
        )}

        <div className="py-2 border-b border-dashed border-[#94A3B8]">
          <div className="flex justify-between font-semibold pb-1 border-b border-[#CBD5E1]">
            <span>{isCourier ? 'Charge' : 'Item'}</span>
            <span>Amount</span>
          </div>

          {validItems.length === 0 ? (
            <div className="py-3 text-center text-[#64748B]">No items added yet</div>
          ) : (
            <div className="divide-y divide-dotted divide-[#CBD5E1]">
              {validItems.map((item) => {
                const calc = calculateLineItem(item);
                const adjLabel =
                  item.adjustmentPercent > 0
                    ? item.adjustmentType === 'discount'
                      ? ` -${item.adjustmentPercent}%`
                      : ` +${item.adjustmentPercent}%`
                    : '';
                return (
                  <div key={item.id} className="py-1.5">
                    <div className="flex justify-between gap-2">
                      <span className="font-medium break-words">{item.name.trim() || 'Untitled item'}</span>
                      <span className="shrink-0 font-medium">
                        {formatCurrency(calc.lineTotal, draft.currency)}
                      </span>
                    </div>
                    <div className="text-[10px] text-[#475569]">
                      {item.quantity} x {formatCurrency(item.price, draft.currency)}
                      {adjLabel}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="py-2 space-y-1 border-b border-dashed border-[#94A3B8]">
          <div className="flex justify-between">
            <span>Subtotal</span>
            <span>{formatCurrency(totals.taxableSubtotal, draft.currency)}</span>
          </div>
          {totals.totalItemDiscount > 0 && (
            <div className="flex justify-between text-[#475569]">
              <span>Item Savings</span>
              <span>-{formatCurrency(totals.totalItemDiscount, draft.currency)}</span>
            </div>
          )}
          {draft.gstEnabled && draft.gstRate > 0 && (
            <>
              <div className="flex justify-between text-[#334155]">
                <span>CGST ({draft.gstRate / 2}%)</span>
                <span>{formatCurrency(totals.cgstAmount, draft.currency)}</span>
              </div>
              <div className="flex justify-between text-[#334155]">
                <span>SGST ({draft.gstRate / 2}%)</span>
                <span>{formatCurrency(totals.sgstAmount, draft.currency)}</span>
              </div>
            </>
          )}
          <div
            className={`flex justify-between font-semibold pt-1.5 mt-1 border-t border-[#0F172A] ${
              isNarrow ? 'text-[13px]' : 'text-[14px]'
            }`}
          >
            <span>GRAND TOTAL</span>
            <span>{formatCurrency(totals.grandTotal, draft.currency)}</span>
          </div>
        </div>

        <div className="pt-2.5 text-center text-[10px] text-[#475569] space-y-1">
          {draft.notes.trim() ? (
            <p className="whitespace-pre-line">{draft.notes.trim()}</p>
          ) : (
            <p>Thank you for your purchase!</p>
          )}
          <p className="pt-1 text-[#64748B]">*** End of Receipt ***</p>
        </div>
      </div>
    );
  }

  return (
    <div
      data-testid={isPrintNode ? 'print-a4-sheet' : 'preview-a4-sheet'}
      className={`bg-white text-[#0F172A] ${
        isPrintNode ? 'w-full' : 'border border-[#D5DBE3] rounded-lg p-5 sm:p-6'
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-[#E2E8F0]">
        <div className="min-w-0">
          <h3 className="text-lg font-bold tracking-tight text-[#0F172A] break-words">
            {shopName}
          </h3>
          {draft.shopAddress.trim() && (
            <p className="text-xs text-[#475569] mt-1 leading-relaxed whitespace-pre-line">
              {draft.shopAddress.trim()}
            </p>
          )}
          <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#475569]">
            {draft.shopPhone.trim() && <span className="font-mono">{draft.shopPhone.trim()}</span>}
            {draft.shopPhone.trim() && draft.shopGstin.trim() && <span aria-hidden="true">·</span>}
            {draft.shopGstin.trim() && (
              <span className="font-mono">GSTIN: {draft.shopGstin.trim()}</span>
            )}
          </div>
        </div>

        <div className="sm:text-right shrink-0">
          <div className="text-xs font-medium text-[#526071]">
            {isCourier
              ? 'Courier Receipt'
              : draft.gstEnabled
                ? 'Tax Invoice'
                : 'Cash Memo / Invoice'}
          </div>
          <div className="text-base font-mono font-semibold text-[#0F172A] mt-0.5 tabular-nums">
            {draft.invoiceNumber}
          </div>
          <div className="text-xs text-[#526071] mt-1 tabular-nums">{formattedDate}</div>
        </div>
      </div>

      <div
        className={`py-3.5 grid gap-4 border-b border-[#E2E8F0] text-xs ${
          isCourier ? 'grid-cols-1 sm:grid-cols-3' : 'grid-cols-2'
        }`}
      >
        <div>
          <div className="text-[#526071]">{isCourier ? 'Sender (From)' : 'Billed To'}</div>
          <div className="font-semibold text-[#0F172A] mt-0.5 text-sm break-words">
            {customerName}
          </div>
          {draft.customerPhone.trim() && (
            <div className="font-mono text-[#475569] mt-0.5">{draft.customerPhone.trim()}</div>
          )}
          {isCourier && courier?.senderLocation.trim() && (
            <div className="text-[#475569] mt-0.5">{courier.senderLocation.trim()}</div>
          )}
        </div>

        {isCourier && courier && (
          <div>
            <div className="text-[#526071]">Receiver (Ship To)</div>
            <div className="font-semibold text-[#0F172A] mt-0.5 text-sm break-words">
              {courier.receiverName.trim() || '—'}
            </div>
            {courier.receiverPhone.trim() && (
              <div className="font-mono text-[#475569] mt-0.5">{courier.receiverPhone.trim()}</div>
            )}
            {(courier.receiverAddress.trim() || courier.pincode.trim()) && (
              <div className="text-[#475569] mt-0.5 break-words">
                {[
                  courier.receiverAddress.trim(),
                  courier.pincode.trim() ? `PIN ${courier.pincode.trim()}` : '',
                ]
                  .filter(Boolean)
                  .join(', ')}
              </div>
            )}
          </div>
        )}

        <div className={isCourier ? 'sm:text-right' : 'text-right'}>
          <div className="text-[#526071]">Payment Mode</div>
          <div className="font-semibold text-[#0F172A] mt-0.5 text-sm">{draft.paymentMethod}</div>
          <div className="text-[#526071] mt-0.5">
            {draft.gstEnabled ? `GST Applied (${draft.gstRate}%)` : 'Non-GST Bill'}
          </div>
        </div>
      </div>

      {isCourier && courier && (
        <div className="mt-3 px-3 py-2.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
          <div>
            <div className="text-[11px] text-[#526071]">Courier Partner</div>
            <div className="font-semibold text-[#0F172A] mt-0.5">
              {courier.courierPartner.trim() || '—'}
            </div>
          </div>
          <div>
            <div className="text-[11px] text-[#526071]">AWB / Tracking</div>
            <div className="font-mono font-semibold text-[#0F172A] mt-0.5 break-all">
              {courier.trackingNumber.trim() || '—'}
            </div>
          </div>
          <div className="sm:text-right">
            <div className="text-[11px] text-[#526071]">Package</div>
            <div className="font-semibold text-[#0F172A] mt-0.5">{packageSummary || '—'}</div>
          </div>
        </div>
      )}

      <div className="mt-4 overflow-x-auto">
        <table className="w-full text-xs border-collapse">
          <thead>
            <tr className="border-b border-[#CBD5E1] text-[#475569]">
              <th className="py-2 pr-2 text-left font-medium">#</th>
              <th className="py-2 px-2 text-left font-medium">
                {isCourier ? 'Charge Description' : 'Item'}
              </th>
              <th className="py-2 px-2 text-right font-medium">Qty</th>
              <th className="py-2 px-2 text-right font-medium">Price</th>
              <th className="py-2 px-2 text-right font-medium">Tax / Disc</th>
              <th className="py-2 pl-2 text-right font-medium">Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EEF2F6]">
            {validItems.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-6 text-center text-[#64748B]">
                  Add items on the left to preview the invoice table.
                </td>
              </tr>
            ) : (
              validItems.map((item, idx) => {
                const calc = calculateLineItem(item);
                const adjText =
                  item.adjustmentPercent > 0
                    ? item.adjustmentType === 'discount'
                      ? `-${item.adjustmentPercent}%`
                      : `+${item.adjustmentPercent}%`
                    : '—';

                return (
                  <tr key={item.id} className="text-[#0F172A]">
                    <td className="py-2 pr-2 font-mono tabular-nums text-[#64748B]">{idx + 1}</td>
                    <td className="py-2 px-2 font-medium break-words">
                      {item.name.trim() || 'Untitled item'}
                    </td>
                    <td className="py-2 px-2 text-right font-mono tabular-nums">{item.quantity}</td>
                    <td className="py-2 px-2 text-right font-mono tabular-nums">
                      {formatCurrency(item.price, draft.currency)}
                    </td>
                    <td className="py-2 px-2 text-right font-mono tabular-nums text-[#475569]">
                      {adjText}
                    </td>
                    <td className="py-2 pl-2 text-right font-mono font-medium tabular-nums">
                      {formatCurrency(calc.lineTotal, draft.currency)}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-4 pt-3 border-t border-[#E2E8F0] flex justify-end">
        <div className="w-full sm:w-64 space-y-1.5 text-xs">
          <div className="flex justify-between text-[#475569]">
            <span>Gross Amount</span>
            <span className="font-mono tabular-nums">
              {formatCurrency(totals.grossSubtotal, draft.currency)}
            </span>
          </div>
          {totals.totalItemDiscount > 0 && (
            <div className="flex justify-between text-[#475569]">
              <span>Item Discounts</span>
              <span className="font-mono tabular-nums">
                -{formatCurrency(totals.totalItemDiscount, draft.currency)}
              </span>
            </div>
          )}
          {totals.totalItemTax > 0 && (
            <div className="flex justify-between text-[#475569]">
              <span>Item Taxes</span>
              <span className="font-mono tabular-nums">
                +{formatCurrency(totals.totalItemTax, draft.currency)}
              </span>
            </div>
          )}
          <div className="flex justify-between text-[#0F172A] font-medium pt-1 border-t border-[#EEF2F6]">
            <span>Subtotal</span>
            <span className="font-mono tabular-nums">
              {formatCurrency(totals.taxableSubtotal, draft.currency)}
            </span>
          </div>
          {draft.gstEnabled && draft.gstRate > 0 && (
            <>
              <div className="flex justify-between text-[#475569]">
                <span>CGST ({draft.gstRate / 2}%)</span>
                <span className="font-mono tabular-nums">
                  {formatCurrency(totals.cgstAmount, draft.currency)}
                </span>
              </div>
              <div className="flex justify-between text-[#475569]">
                <span>SGST ({draft.gstRate / 2}%)</span>
                <span className="font-mono tabular-nums">
                  {formatCurrency(totals.sgstAmount, draft.currency)}
                </span>
              </div>
            </>
          )}
          <div className="flex justify-between items-baseline text-sm font-bold text-[#0F172A] pt-2 border-t border-[#0F172A]">
            <span>Grand Total</span>
            <span className="font-mono text-base tabular-nums">
              {formatCurrency(totals.grandTotal, draft.currency)}
            </span>
          </div>
        </div>
      </div>

      <div className="mt-6 pt-3 border-t border-[#EEF2F6] flex flex-col sm:flex-row justify-between items-start sm:items-end gap-3 text-[11px] text-[#526071]">
        <p className="max-w-sm leading-relaxed whitespace-pre-line">
          {draft.notes.trim() || 'Thank you for your business.'}
        </p>
        <div className="sm:text-right shrink-0 pt-2">
          <div className="w-32 border-t border-[#94A3B8] pt-1 text-[#475569]">
            Authorized Signature
          </div>
        </div>
      </div>
    </div>
  );
}
