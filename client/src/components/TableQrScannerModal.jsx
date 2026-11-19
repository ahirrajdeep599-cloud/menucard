import React, { useEffect, useRef, useState } from 'react';
import { Camera, X, AlertCircle, CheckCircle2, RefreshCw, QrCode } from 'lucide-react';
import jsQR from 'jsqr';

export function parseTableFromQr(scannedText) {
  if (!scannedText) return null;
  const str = String(scannedText).trim();

  // 1. Path format: /t/:id or #/t/:id
  const pathMatch = str.match(/\/t\/([0-9a-zA-Z_-]+)/) || str.match(/#\/t\/([0-9a-zA-Z_-]+)/);
  if (pathMatch) return pathMatch[1];

  // 2. Query param: ?table=:id or ?t=:id
  const queryMatch = str.match(/[?&](?:table|t)=([0-9a-zA-Z_-]+)/);
  if (queryMatch) return queryMatch[1];

  // 3. String like "Table 4" or "T-4"
  const tableWordMatch = str.match(/table\s*([0-9a-zA-Z_-]+)/i) || str.match(/t-([0-9a-zA-Z_-]+)/i);
  if (tableWordMatch) return tableWordMatch[1];

  // 4. Bare numeric table number (1 to 99)
  if (/^[0-9]+$/.test(str) && parseInt(str, 10) > 0 && parseInt(str, 10) <= 99) {
    return str;
  }

  return null;
}

export default function TableQrScannerModal({
  isOpen,
  onClose,
  onSuccess,
  onManualSelect
}) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const animFrameIdRef = useRef(null);

  const [hasCameraError, setHasCameraError] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [scannedTable, setScannedTable] = useState(null);
  const [isInitializing, setIsInitializing] = useState(true);

  // Stop camera tracks helper
  const stopCamera = () => {
    if (animFrameIdRef.current) {
      cancelAnimationFrame(animFrameIdRef.current);
      animFrameIdRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
  };

  useEffect(() => {
    if (!isOpen) {
      stopCamera();
      setScannedTable(null);
      setHasCameraError(false);
      return;
    }

    let isMounted = true;
    setIsInitializing(true);
    setHasCameraError(false);
    setErrorMessage('');
    setScannedTable(null);

    const startCamera = async () => {
      try {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
          throw new Error('Camera access is not supported by your browser.');
        }

        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: 'environment' },
            width: { ideal: 1280 },
            height: { ideal: 720 }
          },
          audio: false
        });

        if (!isMounted) {
          stream.getTracks().forEach(t => t.stop());
          return;
        }

        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.setAttribute('playsinline', 'true');
          await videoRef.current.play();
        }

        setIsInitializing(false);
        startScanningLoop();
      } catch (err) {
        if (!isMounted) return;
        setIsInitializing(false);
        setHasCameraError(true);
        if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
          setErrorMessage('Camera permission was denied. Please allow camera access in your browser or select your table number manually.');
        } else {
          setErrorMessage(err.message || 'Unable to start camera.');
        }
      }
    };

    const startScanningLoop = () => {
      const scanFrame = () => {
        if (!isMounted || !videoRef.current || !canvasRef.current) return;
        const video = videoRef.current;
        const canvas = canvasRef.current;

        if (video.readyState === video.HAVE_ENOUGH_DATA) {
          const width = video.videoWidth;
          const height = video.videoHeight;

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d', { willReadFrequently: true });
          ctx.drawImage(video, 0, 0, width, height);

          const imageData = ctx.getImageData(0, 0, width, height);
          const code = jsQR(imageData.data, imageData.width, imageData.height, {
            inversionAttempts: 'dontInvert'
          });

          if (code && code.data) {
            const parsedTable = parseTableFromQr(code.data);
            if (parsedTable) {
              // Valid Table Found!
              if (navigator.vibrate) {
                try { navigator.vibrate([60, 40, 100]); } catch {}
              }
              setScannedTable(parsedTable);
              stopCamera();

              // Give a brief visual feedback then complete
              setTimeout(() => {
                onSuccess(parsedTable);
              }, 700);
              return;
            }
          }
        }

        animFrameIdRef.current = requestAnimationFrame(scanFrame);
      };

      animFrameIdRef.current = requestAnimationFrame(scanFrame);
    };

    startCamera();

    return () => {
      isMounted = false;
      stopCamera();
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[70] bg-black/80 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in">
      <div 
        className="w-full max-w-sm bg-white rounded-3xl shadow-2xl overflow-hidden border border-[#E2E6E2] flex flex-col animate-scale-up"
        onClick={e => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-5 py-4 border-b border-[#E2E6E2] flex items-center justify-between bg-white">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#EAF0EB] text-[#173F35] flex items-center justify-center">
              <Camera className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-serif text-base font-bold text-[#102F28]">
                Scan Table QR Code
              </h3>
              <p className="text-[11px] text-[#5A655E]">
                Point camera at your dining table standee
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-full bg-[#F8F7F2] hover:bg-[#EAF0EB] text-[#5A655E] hover:text-[#102F28] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Camera Viewfinder View */}
        <div className="relative bg-black aspect-square w-full overflow-hidden flex items-center justify-center">
          {/* Hidden Canvas for QR Analysis */}
          <canvas ref={canvasRef} className="hidden" />

          {/* Active Camera Video */}
          <video
            ref={videoRef}
            className={`w-full h-full object-cover ${hasCameraError ? 'hidden' : 'block'}`}
            muted
            playsInline
          />

          {/* Initializing Spinner */}
          {isInitializing && !hasCameraError && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#102F28] text-white space-y-2 z-10">
              <RefreshCw className="w-8 h-8 text-[#8FA99A] animate-spin" />
              <p className="text-xs font-semibold">Opening Camera...</p>
            </div>
          )}

          {/* Camera Error / Permission Fallback View */}
          {hasCameraError && (
            <div className="p-6 text-center text-white space-y-3 z-10">
              <div className="w-12 h-12 rounded-full bg-rose-500/20 text-rose-300 flex items-center justify-center mx-auto border border-rose-500/30">
                <AlertCircle className="w-6 h-6" />
              </div>
              <p className="text-xs text-zinc-300 leading-relaxed">
                {errorMessage}
              </p>
              {onManualSelect && (
                <button
                  onClick={() => {
                    onClose();
                    onManualSelect();
                  }}
                  className="px-4 py-2.5 rounded-xl bg-[#173F35] text-white font-bold text-xs shadow-md active:scale-95 transition-all cursor-pointer"
                >
                  Enter Table Number Manually
                </button>
              )}
            </div>
          )}

          {/* Viewfinder Target Graphic (When camera is live and not finished) */}
          {!isInitializing && !hasCameraError && !scannedTable && (
            <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
              {/* Corner brackets frame */}
              <div className="relative w-56 h-56 border-2 border-[#8FA99A]/40 rounded-3xl overflow-hidden shadow-[0_0_0_9999px_rgba(0,0,0,0.5)]">
                {/* 4 Corner Markers */}
                <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-emerald-400 rounded-tl-xl" />
                <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-emerald-400 rounded-tr-xl" />
                <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-emerald-400 rounded-bl-xl" />
                <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-emerald-400 rounded-br-xl" />

                {/* Animated Green Scanning Laser */}
                <div className="absolute left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-emerald-400 to-transparent shadow-[0_0_12px_#34d399] animate-pulse-slow top-1/2 -translate-y-1/2" />
              </div>
            </div>
          )}

          {/* Success Overlay when Table QR is Scanned */}
          {scannedTable && (
            <div className="absolute inset-0 bg-[#173F35]/95 flex flex-col items-center justify-center text-white space-y-3 z-20 animate-fade-in">
              <div className="w-16 h-16 rounded-full bg-white/20 border-2 border-white/40 flex items-center justify-center text-white animate-scale-up">
                <CheckCircle2 className="w-9 h-9 text-emerald-300" />
              </div>
              <div className="text-center">
                <h4 className="font-serif text-2xl font-black text-white">
                  Table {scannedTable}
                </h4>
                <p className="text-xs text-white/80 mt-1">
                  Table Verified & Locked to your Device!
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Bottom Helper Bar */}
        <div className="p-4 bg-[#F8F7F2] border-t border-[#E2E6E2] text-center space-y-2">
          <p className="text-[11px] text-[#5A655E] flex items-center justify-center gap-1.5">
            <QrCode className="w-3.5 h-3.5 text-[#173F35]" />
            <span>Scanning locks your order directly to your dining table</span>
          </p>
          {onManualSelect && !scannedTable && (
            <button
              onClick={() => {
                onClose();
                onManualSelect();
              }}
              className="text-xs font-semibold text-[#173F35] hover:underline cursor-pointer"
            >
              Having trouble scanning? Select table manually
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
