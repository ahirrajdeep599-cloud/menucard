import React, { useState } from 'react';
import { 
  Printer, 
  X, 
  CheckCircle, 
  Copy, 
  Receipt,
  Star
} from 'lucide-react';

/**
 * Number to Indian Rupees Words converter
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
      `*Total Amount: ₹${grandTotal}*\n` +
      `Status: ${isPaid ? 'PAID (' + selectedPaymentMethod + ')' : 'PENDING'}\n` +
      `Thank you for dining with us! Visit Again 😊\n` +
      `Don't forget to review us on Google ⭐⭐⭐⭐⭐`;

    navigator.clipboard.writeText(summaryText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const amountInWords = numberToWordsINR(grandTotal);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto bg-black/80 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-md bg-[#131826] border border-[#232A3D] rounded-3xl shadow-2xl overflow-hidden my-auto flex flex-col max-h-[95vh]">
        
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
                Table {tableNumber} • 1-Page Retail Tax Invoice (No GST)
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-[#1a2133] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Receipt Area */}
        <div className="p-3 sm:p-5 overflow-y-auto flex-1 bg-zinc-950 flex justify-center">
          
          {/* =========================================================================
              THE 1-PAGE PRINTABLE INVOICE SLIP (Target of @media print)
             ========================================================================= */}
          <div
            id="printable-invoice"
            className="w-full max-w-[340px] bg-white text-black p-4 font-mono text-[11px] leading-tight rounded-lg shadow-xl"
            style={{ color: '#000000', backgroundColor: '#ffffff' }}
          >
            {/* 1. Restaurant Header */}
            <div className="text-center pb-2 border-b border-dashed border-black">
              <h2 className="font-black text-sm sm:text-base tracking-tight uppercase text-black">
                {restaurant.name || 'DINING DELIGHT MULTICUISINE RESTAURANT'}
              </h2>
              <p className="text-[10px] font-bold text-black mt-0.5">
                ⭐ 100% PURE VEGETARIAN FINE DINING ⭐
              </p>
              <p className="text-[9px] text-black mt-0.5 leading-snug">
                {restaurant.address || 'Bhavana Society, opp. Viral Vatika, Rajkot 360006'}
              </p>
              <p className="text-[9px] text-black font-bold mt-0.5">
                Phone: {restaurant.phone || '09428925716'}
              </p>
            </div>

            {/* 2. Metadata: Bill No, Table, Date & Time */}
            <div className="py-2 border-b border-dashed border-black text-[10px] space-y-0.5">
              <div className="flex justify-between items-baseline font-bold text-black">
                <span>BILL NO: {invoiceNumber}</span>
                <span className="text-xs font-black">TABLE {tableNumber}</span>
              </div>
              <div className="flex justify-between text-black">
                <span>DATE: {date}</span>
                <span>TIME: {time}</span>
              </div>
              <div className="flex justify-between text-black">
                <span>CASHIER: {cashier}</span>
                <span>MODE: {selectedPaymentMethod.toUpperCase()}</span>
              </div>
              {orderNumbers && (
                <div className="text-[9px] text-black">
                  ORDERS: {orderNumbers}
                </div>
              )}
            </div>

            {/* 3. Items Table (Standard HTML table with solid black borders for print) */}
            <div className="py-1.5 border-b border-dashed border-black">
              <table style={{ width: '100%', borderCollapse: 'collapse', color: '#000000' }}>
                <thead>
                  <tr style={{ borderBottom: '1px dashed #000000', fontSize: '10px' }}>
                    <th style={{ textAlign: 'left', padding: '3px 0', width: '50%' }}>ITEM</th>
                    <th style={{ textAlign: 'center', padding: '3px 0', width: '15%' }}>QTY</th>
                    <th style={{ textAlign: 'right', padding: '3px 0', width: '15%' }}>RATE</th>
                    <th style={{ textAlign: 'right', padding: '3px 0', width: '20%' }}>AMT (₹)</th>
                  </tr>
                </thead>
                <tbody>
                  {items.length === 0 ? (
                    <tr>
                      <td colSpan="4" style={{ textAlign: 'center', padding: '6px 0', color: '#000000' }}>
                        No items recorded
                      </td>
                    </tr>
                  ) : (
                    items.map((it, idx) => (
                      <tr key={idx} style={{ borderBottom: '1px dotted #e5e7eb', fontSize: '10.5px' }}>
                        <td style={{ textAlign: 'left', padding: '3px 0', fontWeight: 'bold', color: '#000000' }}>
                          {it.name}
                        </td>
                        <td style={{ textAlign: 'center', padding: '3px 0', color: '#000000' }}>
                          {it.quantity}
                        </td>
                        <td style={{ textAlign: 'right', padding: '3px 0', color: '#000000' }}>
                          {it.price}
                        </td>
                        <td style={{ textAlign: 'right', padding: '3px 0', fontWeight: 'bold', color: '#000000' }}>
                          {it.lineTotal}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* 4. Total Amount (NO GST as requested) */}
            <div className="py-2 border-b border-dashed border-black space-y-1">
              <div className="flex justify-between text-[10px] text-black">
                <span>Total Items / Qty:</span>
                <span className="font-bold">{items.length} items / {totalQuantity || items.reduce((s, i) => s + i.quantity, 0)} pcs</span>
              </div>

              {/* Grand Total */}
              <div className="pt-1 border-t border-black flex justify-between items-baseline font-black text-sm text-black">
                <span>NET PAYABLE:</span>
                <span className="text-base font-black">₹{grandTotal}</span>
              </div>

              <div className="text-[9px] text-black italic text-right">
                ({amountInWords})
              </div>
            </div>

            {/* 5. Payment Status */}
            <div className="py-1.5 text-center">
              {isPaid ? (
                <span className="font-black text-xs uppercase border border-black px-3 py-0.5 inline-block">
                  ✓ PAID • {selectedPaymentMethod.toUpperCase()}
                </span>
              ) : (
                <span className="font-bold text-[10px] uppercase border border-black px-2 py-0.5 inline-block">
                  PAYMENT PENDING AT COUNTER
                </span>
              )}
            </div>

            {/* 6. End of Bill: Thank You & Smiley Face & Google Review Notice */}
            <div className="text-center pt-2 space-y-1 border-t border-dashed border-black">
              <p className="font-black text-xs text-black">
                Thank you for dining with us! Visit Again 😊
              </p>
              <p className="font-bold text-[10px] text-black">
                Don't forget to review us on Google ⭐⭐⭐⭐⭐
              </p>
              <p className="text-[8px] text-black">
                https://reviews.to/dining-delight • (4.9 ★)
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

          <div className="flex items-center justify-between gap-2">
            <button
              onClick={handleCopyBillSummary}
              className="px-3 py-2 rounded-xl bg-[#1a2133] hover:bg-[#222b42] text-zinc-300 hover:text-white text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
              title="Copy bill details for WhatsApp / SMS"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>{copied ? 'Copied!' : 'Copy'}</span>
            </button>

            <div className="flex items-center gap-2">
              {!isPaid && onMarkPaid && (
                <button
                  onClick={() => onMarkPaid(selectedPaymentMethod)}
                  disabled={isProcessing}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-500 hover:to-emerald-600 text-white text-xs font-bold shadow-lg flex items-center gap-1.5 transition-all active:scale-95 cursor-pointer disabled:opacity-50"
                >
                  <CheckCircle className="w-4 h-4" />
                  <span>{isProcessing ? 'Settling...' : 'Mark Paid'}</span>
                </button>
              )}

              {/* Big Primary Print Button */}
              <button
                onClick={handlePrint}
                className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#2F5BFF] to-blue-600 hover:from-blue-500 hover:to-blue-600 text-white text-xs font-bold shadow-[0_0_20px_rgba(47,91,255,0.4)] flex items-center gap-2 transition-all active:scale-95 cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>Print Bill (1-Page)</span>
              </button>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
