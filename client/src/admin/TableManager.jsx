import React, { useState, useEffect, useRef } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import jsPDF from 'jspdf';
import { 
  Plus, 
  Trash2, 
  Download, 
  Printer, 
  QrCode, 
  Check, 
  ExternalLink,
  Layers,
  Sparkles
} from 'lucide-react';
import { getTables, saveTables } from '../utils/tableOrderingService';

export default function TableManager() {
  const [tables, setTables] = useState([]);
  const [newTableNum, setNewTableNum] = useState('');
  const [newCapacity, setNewCapacity] = useState('4');
  const [selectedTable, setSelectedTable] = useState(null);
  const [copiedId, setCopiedId] = useState(null);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);

  // Default to Mobile Wi-Fi IP only when developing locally; on Netlify / production always use live domain origin
  const getInitialBaseUrl = () => {
    if (typeof window === 'undefined') return 'http://localhost:5173';
    const isLocal = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
    if (!isLocal) {
      return window.location.origin;
    }
    const stored = localStorage.getItem('dd_qr_base_url');
    if (stored) return stored;
    return 'http://10.198.90.98:5173';
  };

  const [baseUrl, setBaseUrl] = useState(getInitialBaseUrl);

  const handleUpdateBaseUrl = (newUrl) => {
    setBaseUrl(newUrl);
    localStorage.setItem('dd_qr_base_url', newUrl);
  };

  useEffect(() => {
    getTables().then(setTables);
  }, []);

  const handleAddTable = async (e) => {
    e.preventDefault();
    const num = parseInt(newTableNum, 10);
    if (!num || num <= 0) return;
    if (tables.some(t => t.number === num)) {
      alert(`Table ${num} already exists!`);
      return;
    }

    const newTable = {
      id: String(num),
      number: num,
      name: `Table ${num}`,
      capacity: parseInt(newCapacity, 10) || 4,
      qrUrl: `/t/${num}`,
      active: true
    };

    const updated = [...tables, newTable].sort((a, b) => a.number - b.number);
    setTables(updated);
    await saveTables(updated);
    setNewTableNum('');
  };

  const handleDeleteTable = async (tableId) => {
    if (!window.confirm(`Delete Table ${tableId}?`)) return;
    const updated = tables.filter(t => t.id !== tableId);
    setTables(updated);
    await saveTables(updated);
    if (selectedTable?.id === tableId) setSelectedTable(null);
  };

  const getFullTableUrl = (tableNum) => {
    const cleanBase = (baseUrl || (typeof window !== 'undefined' ? window.location.origin : 'http://localhost:5173')).replace(/\/+$/, '');
    return `${cleanBase}/t/${tableNum}`;
  };

  const handleCopy = (tableNum) => {
    const url = getFullTableUrl(tableNum);
    navigator.clipboard.writeText(url);
    setCopiedId(tableNum);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Generate All Tables PDF with Printable Stands
  const handleDownloadAllPdf = async () => {
    if (tables.length === 0) return;
    setIsGeneratingPdf(true);

    try {
      const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });

      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();

      for (let i = 0; i < tables.length; i++) {
        if (i > 0) doc.addPage();
        const table = tables[i];

        // Background Luxury Card Box
        doc.setFillColor(11, 14, 23); // #0B0E17
        doc.rect(0, 0, pageWidth, pageHeight, 'F');

        // Gold/Electric Accent Header Box
        doc.setFillColor(19, 24, 38); // #131826
        doc.roundedRect(15, 15, pageWidth - 30, pageHeight - 30, 6, 6, 'F');

        doc.setDrawColor(47, 91, 255); // #2F5BFF electric blue border
        doc.setLineWidth(1);
        doc.roundedRect(15, 15, pageWidth - 30, pageHeight - 30, 6, 6, 'D');

        // Restaurant Brand Header
        doc.setTextColor(255, 241, 208); // Cream
        doc.setFontSize(22);
        doc.setFont('helvetica', 'bold');
        doc.text("DINING DELIGHT", pageWidth / 2, 35, { align: 'center' });

        doc.setFontSize(11);
        doc.setTextColor(217, 173, 82); // Gold
        doc.text("Multicuisine Pure Veg Fine Dining • Rajkot", pageWidth / 2, 43, { align: 'center' });

        // Table Number Callout
        doc.setFillColor(47, 91, 255);
        doc.roundedRect(pageWidth / 2 - 30, 52, 60, 16, 4, 4, 'F');
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(16);
        doc.setFont('helvetica', 'bold');
        doc.text(`TABLE ${table.number}`, pageWidth / 2, 63, { align: 'center' });

        // Instruction Text
        doc.setFontSize(13);
        doc.setTextColor(240, 240, 240);
        doc.text("Scan QR Code to View Menu & Order", pageWidth / 2, 80, { align: 'center' });

        // Draw QR Code
        const qrSvgElement = document.getElementById(`qr-svg-hidden-${table.id}`);
        if (qrSvgElement) {
          const svgData = new XMLSerializer().serializeToString(qrSvgElement);
          const canvas = document.createElement("canvas");
          const ctx = canvas.getContext("2d");
          const img = new Image();
          canvas.width = 400;
          canvas.height = 400;

          await new Promise((resolve) => {
            img.onload = () => {
              ctx.fillStyle = '#ffffff';
              ctx.fillRect(0, 0, 400, 400);
              ctx.drawImage(img, 0, 0, 400, 400);
              const pngData = canvas.toDataURL("image/png");
              doc.addImage(pngData, 'PNG', pageWidth / 2 - 45, 90, 90, 90);
              resolve();
            };
            img.src = "data:image/svg+xml;base64," + btoa(unescape(encodeURIComponent(svgData)));
          });
        }

        // Security Verification steps on Standee
        doc.setFontSize(9);
        doc.setTextColor(180, 190, 215);
        doc.text("Step 1: Scan with Camera  •  Step 2: Tap 'Order Here'  •  Step 3: Enter Waiter 4-Digit PIN", pageWidth / 2, 195, { align: 'center' });

        doc.setFontSize(8);
        doc.setTextColor(120, 130, 150);
        doc.text("Protected by Device-Bound Session • One-Time Code Verification", pageWidth / 2, 202, { align: 'center' });
      }

      doc.save("Dining-Delight-Table-QRs.pdf");
    } catch (err) {
      console.error("PDF generation failed:", err);
      alert("Failed to create PDF. Please try again.");
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Quick Stats */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#232A3D]">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold font-serif text-[#FFF1D0] flex items-center gap-2">
            <Layers className="w-6 h-6 text-[#2F5BFF]" />
            <span>Table Management & QR Generator</span>
          </h2>
          <p className="text-xs sm:text-sm text-zinc-400 mt-1">
            Manage restaurant dining tables, generate dedicated table URLs, and print table QR standees.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={handleDownloadAllPdf}
            disabled={isGeneratingPdf || tables.length === 0}
            className="px-4 py-2.5 rounded-xl bg-[#2F5BFF] hover:bg-[#254acc] text-white text-xs sm:text-sm font-bold shadow-lg shadow-[#2F5BFF]/25 flex items-center gap-2 active:scale-95 transition-all cursor-pointer disabled:opacity-50"
          >
            <Download className="w-4 h-4" />
            <span>{isGeneratingPdf ? 'Creating PDF...' : 'Download All QR (PDF)'}</span>
          </button>
        </div>
      </div>

      {/* Add New Table Form */}
      <form onSubmit={handleAddTable} className="p-4 sm:p-5 rounded-2xl bg-[#131826] border border-[#232A3D] flex flex-wrap items-center gap-3">
        <span className="text-sm font-bold text-[#FFF1D0] flex items-center gap-2">
          <Plus className="w-4 h-4 text-[#2F5BFF]" />
          <span>Add Dining Table:</span>
        </span>

        <input
          type="number"
          min="1"
          max="99"
          value={newTableNum}
          onChange={(e) => setNewTableNum(e.target.value)}
          placeholder="Table Number (e.g. 9)"
          className="px-3.5 py-2 rounded-xl bg-[#0B0E17] border border-[#232A3D] text-white text-sm focus:outline-none focus:border-[#2F5BFF] w-44"
          required
        />

        <select
          value={newCapacity}
          onChange={(e) => setNewCapacity(e.target.value)}
          className="px-3 py-2 rounded-xl bg-[#0B0E17] border border-[#232A3D] text-white text-sm focus:outline-none focus:border-[#2F5BFF]"
        >
          <option value="2">2 Seater</option>
          <option value="4">4 Seater</option>
          <option value="6">6 Seater</option>
          <option value="8">8 Seater</option>
          <option value="12">12 Seater (Family/Party)</option>
        </select>

        <button
          type="submit"
          className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#2F5BFF] to-[#1E40AF] text-white font-bold text-xs sm:text-sm shadow-md active:scale-95 transition-all cursor-pointer"
        >
          Add Table
        </button>
      </form>

      {/* Target URL Selector for QR Codes */}
      <div className="p-3.5 rounded-2xl bg-[#131826] border border-[#232A3D] flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-md">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-[#2F5BFF]/15 border border-[#2F5BFF]/30 flex items-center justify-center text-[#2F5BFF]">
            <QrCode className="w-4 h-4" />
          </div>
          <div>
            <h4 className="font-bold text-xs sm:text-sm text-white">QR Code Standee Destination</h4>
            <p className="text-[11px] text-zinc-400">
              Target for phone scanning: <span className="font-mono text-emerald-400 font-bold">{getFullTableUrl('{tableNum}')}</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-[#0B0E17] border border-[#232A3D] text-xs">
          <button
            type="button"
            onClick={() => handleUpdateBaseUrl('http://10.198.90.98:5173')}
            className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
              baseUrl.includes('10.198.90.98') ? 'bg-[#2F5BFF] text-white shadow-xs' : 'text-zinc-400 hover:text-white'
            }`}
          >
            📱 Mobile Wi-Fi (10.198.90.98)
          </button>
          <button
            type="button"
            onClick={() => handleUpdateBaseUrl(window.location.origin)}
            className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
              !baseUrl.includes('10.198.90.98') ? 'bg-[#2F5BFF] text-white shadow-xs' : 'text-zinc-400 hover:text-white'
            }`}
          >
            💻 Localhost
          </button>
        </div>
      </div>

      {/* Tables Floor Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
        {tables.map((table) => {
          const isCopied = copiedId === table.number;
          const tableUrl = getFullTableUrl(table.number);

          return (
            <div
              key={table.id}
              className="p-4 rounded-2xl bg-[#131826] border border-[#232A3D] hover:border-[#2F5BFF]/50 transition-all flex flex-col justify-between group shadow-md"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-base font-black text-[#2F5BFF] px-2.5 py-0.5 rounded-lg bg-[#2F5BFF]/10 border border-[#2F5BFF]/30">
                  #{table.number}
                </span>
                <span className="text-[11px] text-zinc-400">
                  {table.capacity} Seater
                </span>
              </div>

              {/* QR Preview Thumbnail */}
              <div
                onClick={() => setSelectedTable(table)}
                className="my-3.5 p-3 rounded-xl bg-white flex items-center justify-center cursor-pointer shadow-inner hover:scale-105 transition-transform"
                title="Click to view QR"
              >
                <QRCodeSVG
                  value={tableUrl}
                  size={100}
                  level="M"
                  includeMargin={true}
                />
              </div>

              {/* Action Buttons */}
              <div className="space-y-1.5 pt-2 border-t border-[#232A3D]">
                <div className="flex items-center justify-between text-xs">
                  <button
                    type="button"
                    onClick={() => handleCopy(table.number)}
                    className="text-[#2F5BFF] hover:text-[#5277ff] font-semibold transition-colors flex items-center gap-1 cursor-pointer"
                  >
                    {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <QrCode className="w-3.5 h-3.5" />}
                    <span>{isCopied ? 'Link Copied!' : 'Copy Link'}</span>
                  </button>

                  <a
                    href={`/t/${table.number}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-zinc-400 hover:text-white transition-colors cursor-pointer"
                    title="Open Table Menu"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>

                <button
                  type="button"
                  onClick={() => handleDeleteTable(table.id)}
                  className="w-full text-left text-[11px] text-rose-400/80 hover:text-rose-300 pt-1 flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>Remove Table</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Hidden SVGs for PDF Rendering */}
      <div className="hidden" aria-hidden="true">
        {tables.map(table => (
          <QRCodeSVG
            key={`hidden-${table.id}`}
            id={`qr-svg-hidden-${table.id}`}
            value={getFullTableUrl(table.number)}
            size={300}
            level="H"
            includeMargin={true}
          />
        ))}
      </div>

      {/* Modal QR Viewer */}
      {selectedTable && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in"
          onClick={() => setSelectedTable(null)}
        >
          <div
            className="p-6 rounded-3xl bg-[#131826] border border-[#2F5BFF]/50 max-w-sm w-full text-center space-y-4 shadow-2xl animate-slide-up"
            onClick={e => e.stopPropagation()}
          >
            <h3 className="font-serif text-xl font-bold text-[#FFF1D0]">
              {selectedTable.name} Standee QR
            </h3>
            <p className="text-xs text-zinc-400">
              Scan from customer phone to open table-bound menu
            </p>

            {/* Quick URL Switcher between Mobile Wi-Fi and Localhost */}
            <div className="flex items-center justify-center gap-1.5 p-1 rounded-xl bg-[#0B0E17] border border-[#232A3D] text-[11px]">
              <button
                type="button"
                onClick={() => handleUpdateBaseUrl('http://10.198.90.98:5173')}
                className={`px-3 py-1 rounded-lg font-bold transition-all cursor-pointer ${
                  baseUrl.includes('10.198.90.98') ? 'bg-[#2F5BFF] text-white shadow-xs' : 'text-zinc-400 hover:text-white'
                }`}
              >
                📱 Mobile Wi-Fi (10.198.90.98)
              </button>
              <button
                type="button"
                onClick={() => handleUpdateBaseUrl(window.location.origin)}
                className={`px-3 py-1 rounded-lg font-bold transition-all cursor-pointer ${
                  !baseUrl.includes('10.198.90.98') ? 'bg-[#2F5BFF] text-white shadow-xs' : 'text-zinc-400 hover:text-white'
                }`}
              >
                💻 Localhost
              </button>
            </div>

            <div className="p-4 bg-white rounded-2xl mx-auto inline-block shadow-lg">
              <QRCodeSVG
                value={getFullTableUrl(selectedTable.number)}
                size={180}
                level="H"
                includeMargin={true}
              />
            </div>

            <p className="font-mono text-xs text-emerald-400 font-bold break-all bg-[#0B0E17] p-2.5 rounded-xl border border-[#232A3D]">
              {getFullTableUrl(selectedTable.number)}
            </p>

            <button
              onClick={() => setSelectedTable(null)}
              className="w-full py-2.5 rounded-xl bg-[#232A3D] text-white text-xs font-bold hover:bg-[#2d364f] transition-all cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
