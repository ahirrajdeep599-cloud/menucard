import React, { useState } from 'react';
import { 
  Printer, 
  X, 
  CheckCircle, 
  CreditCard, 
  DollarSign, 
  Share2, 
  FileText,
  Copy,
  Receipt,
  Smartphone
} from 'lucide-react';

/**
 * Number to Indian Rupees Words converter for bill receipts
 */
function numberToWordsINR(num) {
  const a = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten',
    'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
  const b = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

  const n = Math.floor(Number(num) || 0);
  if (n === 0) return 'Zero Rupees Only';

  const convertLessThanOneThousand = (val) => {
    let str = '';
    if (val >= 100) {
      str += a[Math.floor(val / 100)] + ' Hundred ';
      val %= 100;
    }
    if (val >= 20) {
      str += b[Math.floor(val / 10)] + ' ';
      val %= 10;
    }
    if (val > 0) {
      str += a[val] + ' ';
    }
    return str.trim();
  };

  let result = '';
  const crore = Math.floor(n / 10000000);
  const lakh = Math.floor((n % 10000000) / 100000);
  const thousand = Math.floor((n % 100000) / 1000);
  const remainder = n % 1000;

  if (crore) result += convertLessThanOneThousand(crore) + ' Crore ';
  if (lakh) result += convertLessThanOneThousand(lakh) + ' Lakh ';
  if (thousand) result += convertLessThanOneThousand(thousand) + ' Thousand ';
  if (remainder) result += convertLessThanOneThousand(remainder);

  return result.trim() + ' Rupees Only';
}

export default function InvoiceModal({
  isOpen,
  onClose,
  invoice,
  onMarkPaid = null,
  isProcessing = false
}) {
  const [printLayout, setPrintLayout] = useState('thermal'); // 'thermal' (80mm) | 'standard' (A4)
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState(invoice?.paymentMethod || 'Cash');
  const [copied, setCopied] = useState(false);

  if (!isOpen || !invoice) return null;

  const {
    invoiceNumber,
    date,
    time,
    tableNumber,
    orderNumbers,
    items = [],
    totalQuantity = 0,
    subtotal = 0,
    cgst = 0,
    sgst = 0,
    totalGst = 0,
    grandTotal = 0,
    paymentStatus = 'PENDING',
    cashier = 'Admin Counter',
    restaurant = {}
  } = invoice;

  const isPaid = paymentStatus === 'PAID';

  const handlePrint = () => {
    window.print();
  };

  const handleCopyBillSummary = () => {
    const summaryText = `*${restaurant.name || 'Dining Delight Multicuisine Restaurant'}*\n` +
      `Bill / Invoice No: ${invoiceNumber}\n` +
      `Table: ${tableNumber} | Date: ${date} ${time}\n` +
      `--------------------------------\n` +
      items.map(it => `${it.quantity}x ${it.name} - ₹${it.lineTotal}`).join('\n') +
      `\n--------------------------------\n` +
      `Subtotal: ₹${subtotal}\n` +
      `GST (5%): ₹${totalGst}\n` +
      `*Grand Total: ₹${grandTotal}*\n` +
      `Status: ${isPaid ? 'PAID (' + selectedPaymentMethod + ')' : 'PENDING'}\n` +
      `Thank you for dining with us!`;

    navigator.clipboard.writeText(summaryText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const amountInWords = numberToWordsINR(grandTotal);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto bg-black/80 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-xl bg-[#131826] border border-[#232A3D] rounded-3xl shadow-[0_25px_60px_rgba(0,0,0,0.9)] overflow-hidden my-auto flex flex-col max-h-[92vh]">
        
        {/* Modal Controls Bar (Hidden during print) */}
        <div className="no-print p-4 bg-[#0e121e] border-b border-[#232A3D] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[#2F5BFF]/15 border border-[#2F5BFF]/30 flex items-center justify-center text-[#2F5BFF]">
              <Receipt className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-mono text-sm font-bold text-white flex items-center gap-2">
                <span>{invoiceNumber}</span>
                {isPaid ? (
                  <span className="px-2 py-0.5 rounded text-[10px] bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 font-bold uppercase">
                    PAID
                  </span>
                ) : (
                  <span className="px-2 py-0.5 rounded text-[10px] bg-amber-500/20 text-amber-400 border border-amber-500/40 font-bold uppercase">
                    PENDING BILL
                  </span>
                )}
              </h3>
              <p className="text-[11px] text-zinc-400">
                Table {tableNumber} • Auto-Generated Restaurant Invoice
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {/* Format toggle: Thermal vs A4 */}
            <div className="hidden sm:flex bg-[#1a2133] p-0.5 rounded-lg border border-[#2e3a54] text-xs">
              <button
                onClick={() => setPrintLayout('thermal')}
                className={`px-2 py-1 rounded font-medium transition-colors ${
                  printLayout === 'thermal' ? 'bg-[#2F5BFF] text-white' : 'text-zinc-400 hover:text-white'
                }`}
                title="Standard 80mm POS Thermal Slip"
              >
                Thermal (80mm)
              </button>
              <button
                onClick={() => setPrintLayout('standard')}
                className={`px-2 py-1 rounded font-medium transition-colors ${
                  printLayout === 'standard' ? 'bg-[#2F5BFF] text-white' : 'text-zinc-400 hover:text-white'
                }`}
                title="Standard A4 Tax Invoice"
              >
                A4 Sheet
              </button>
            </div>

            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-[#1a2133] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Receipt Area */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 bg-zinc-950 flex justify-center">
          
          {/* =========================================================================
              THE PRINTABLE INVOICE ELEMENT (Target of @media print)
             ========================================================================= */}
          <div
            id="printable-invoice"
            className={`w-full bg-white text-zinc-900 rounded-xl shadow-2xl p-4 sm:p-6 transition-all ${
              printLayout === 'thermal' ? 'max-w-[360px] font-mono text-xs' : 'max-w-lg font-sans text-xs'
            }`}
          >
            {/* 1. Restaurant Header */}
            <div className="text-center pb-3 border-b border-dashed border-zinc-400 space-y-0.5">
              <h2 className="font-black text-base sm:text-lg tracking-tight uppercase text-zinc-900">
                {restaurant.name || 'Dining Delight Multicuisine Restaurant'}
              </h2>
              <p className="text-[11px] font-semibold text-emerald-700">
                ⭐ 100% PURE VEGETARIAN FINE DINING ⭐
              </p>
              <p className="text-[10px] text-zinc-600 leading-tight">
                {restaurant.address}
              </p>
              <div className="text-[10px] text-zinc-700 font-bold flex flex-wrap justify-center gap-x-2 pt-0.5">
                <span>Phone: {restaurant.phone}</span>
                {restaurant.gstin && <span>GSTIN: {restaurant.gstin}</span>}
              </div>
              <p className="text-[9px] text-zinc-500">
                FSSAI Lic. No: {restaurant.fssai || '20721035000123'}
              </p>
            </div>

            {/* 2. Tax Invoice Title & Metadata */}
            <div className="py-2.5 border-b border-dashed border-zinc-400 space-y-1">
              <div className="text-center font-bold tracking-wider text-[11px] text-zinc-800 uppercase">
                *** RETAIL TAX INVOICE ***
              </div>

              <div className="grid grid-cols-2 gap-x-2 text-[10px] sm:text-[11px]">
                <div>
                  <span className="text-zinc-500">Invoice No: </span>
                  <span className="font-bold text-zinc-900">{invoiceNumber}</span>
                </div>
                <div className="text-right">
                  <span className="text-zinc-500">Table: </span>
                  <span className="font-black text-zinc-950 text-xs">TABLE {tableNumber}</span>
                </div>
                <div>
                  <span className="text-zinc-500">Date: </span>
                  <span className="font-semibold text-zinc-800">{date}</span>
                </div>
                <div className="text-right">
                  <span className="text-zinc-500">Time: </span>
                  <span className="font-semibold text-zinc-800">{time}</span>
                </div>
                <div>
                  <span className="text-zinc-500">Cashier: </span>
                  <span className="font-medium text-zinc-800">{cashier}</span>
                </div>
                <div className="text-right">
                  <span className="text-zinc-500">Payment: </span>
                  <span className="font-bold text-zinc-900 uppercase">{selectedPaymentMethod}</span>
                </div>
              </div>

              {orderNumbers && (
                <div className="text-[9px] text-zinc-500 pt-0.5">
                  Orders Included: {orderNumbers}
                </div>
              )}
            </div>

            {/* 3. Items List Table */}
            <div className="py-2 border-b border-dashed border-zinc-400">
              <div className="grid grid-cols-12 text-[10px] font-bold text-zinc-700 pb-1 border-b border-zinc-300 uppercase">
                <span className="col-span-6">Item</span>
                <span className="col-span-2 text-center">Qty</span>
                <span className="col-span-2 text-right">Rate</span>
                <span className="col-span-2 text-right">Amt(₹)</span>
              </div>

              <div className="divide-y divide-zinc-100 py-1">
                {items.map((item, idx) => (
                  <div key={idx} className="grid grid-cols-12 py-1 text-[11px] items-center">
                    <span className="col-span-6 font-semibold text-zinc-900 pr-1 break-words">
                      {item.name}
                    </span>
                    <span className="col-span-2 text-center font-bold text-zinc-700">
                      {item.quantity}
                    </span>
                    <span className="col-span-2 text-right text-zinc-600">
                      {item.price}
                    </span>
                    <span className="col-span-2 text-right font-bold text-zinc-900">
                      {item.lineTotal}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* 4. Calculation & Tax Summary */}
            <div className="py-2.5 border-b border-dashed border-zinc-400 space-y-1 text-[11px]">
              <div className="flex justify-between text-zinc-700">
                <span>Total Items / Qty:</span>
                <span className="font-semibold">{items.length} items / {totalQuantity} pcs</span>
              </div>

              <div className="flex justify-between text-zinc-700">
                <span>Subtotal (Item Total):</span>
                <span className="font-bold text-zinc-900">₹{subtotal.toFixed(2)}</span>
              </div>

              <div className="flex justify-between text-zinc-600 text-[10px]">
                <span>CGST @ 2.5%:</span>
                <span>₹{cgst.toFixed(2)}</span>
              </div>

              <div className="flex justify-between text-zinc-600 text-[10px]">
                <span>SGST @ 2.5%:</span>
                <span>₹{sgst.toFixed(2)}</span>
              </div>

              <div className="flex justify-between text-zinc-700 font-semibold pt-0.5">
                <span>Total GST (5%):</span>
                <span>₹{totalGst.toFixed(2)}</span>
              </div>

              {/* Grand Total */}
              <div className="mt-1 pt-1.5 border-t border-zinc-900 flex justify-between items-baseline text-sm sm:text-base font-black text-zinc-950">
                <span>GRAND TOTAL:</span>
                <span className="text-base sm:text-lg">₹{grandTotal}</span>
              </div>

              <div className="text-[9px] text-zinc-500 italic pt-0.5 text-right">
                ({amountInWords})
              </div>
            </div>

            {/* 5. Payment Status Stamp */}
            <div className="py-2.5 text-center">
              {isPaid ? (
                <div className="inline-block border-2 border-emerald-600 rounded-lg px-4 py-1 text-emerald-700 font-black text-xs tracking-wider uppercase bg-emerald-50">
                  ✓ PAID • {selectedPaymentMethod.toUpperCase()}
                </div>
              ) : (
                <div className="inline-block border-2 border-amber-600 rounded-lg px-4 py-1 text-amber-700 font-black text-xs tracking-wider uppercase bg-amber-50">
                  PAYMENT PENDING AT COUNTER
                </div>
              )}
            </div>

            {/* 6. Footer Notes */}
            <div className="text-center pt-1 text-[9px] text-zinc-500 leading-tight space-y-0.5">
              <p className="font-semibold text-zinc-700">
                Thank you for visiting Dining Delight!
              </p>
              <p>We hope you loved the food! Please rate us on Google.</p>
              <p className="pt-0.5 text-[8px] text-zinc-400">
                *** Have a Delightful Day! Visit Again ***
              </p>
            </div>
          </div>
        </div>

        {/* Modal Bottom Action Controls (Hidden during print) */}
        <div className="no-print p-4 bg-[#0e121e] border-t border-[#232A3D] space-y-3">
          
          {/* Payment Method Selector if not yet marked paid */}
          {!isPaid && onMarkPaid && (
            <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-[#161c2e] border border-[#2a3652]">
              <span className="text-xs text-zinc-300 font-medium">Payment Mode:</span>
              <div className="flex items-center gap-1.5">
                {['Cash', 'UPI', 'Card'].map((mode) => (
                  <button
                    key={mode}
                    onClick={() => setSelectedPaymentMethod(mode)}
                    className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      selectedPaymentMethod === mode
                        ? 'bg-emerald-600 text-white shadow'
                        : 'bg-[#1f283d] text-zinc-400 hover:text-white'
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <button
                onClick={handleCopyBillSummary}
                className="px-3 py-2 rounded-xl bg-[#1a2133] hover:bg-[#222b42] text-zinc-300 hover:text-white text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                title="Copy bill details for WhatsApp / SMS"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>{copied ? 'Copied!' : 'Copy Summary'}</span>
              </button>
            </div>

            <div className="flex items-center gap-2">
              {!isPaid && onMarkPaid && (
                <button
                  onClick={() => onMarkPaid(selectedPaymentMethod)}
                  disabled={isProcessing}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-500 hover:to-emerald-600 text-white text-xs font-bold shadow-lg flex items-center gap-1.5 transition-all active:scale-95 cursor-pointer disabled:opacity-50"
                >
                  <CheckCircle className="w-4 h-4" />
                  <span>{isProcessing ? 'Settling...' : 'Mark Bill Paid'}</span>
                </button>
              )}

              {/* Big Primary Print Button */}
              <button
                onClick={handlePrint}
                className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#2F5BFF] to-blue-600 hover:from-blue-500 hover:to-blue-600 text-white text-xs font-bold shadow-[0_0_20px_rgba(47,91,255,0.4)] flex items-center gap-2 transition-all active:scale-95 cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>Print Invoice</span>
              </button>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
