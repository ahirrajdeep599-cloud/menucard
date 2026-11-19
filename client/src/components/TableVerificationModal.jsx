import React, { useState, useEffect } from 'react';
import { 
  Lock, 
  ShieldCheck, 
  ShieldAlert, 
  KeyRound, 
  CheckCircle, 
  X, 
  Clock, 
  Sparkles,
  Delete,
  AlertTriangle
} from 'lucide-react';
import { 
  requestTableSession, 
  cancelTableRequest, 
  verifyTableCode, 
  getLocalTableToken 
} from '../utils/tableOrderingService';

export default function TableVerificationModal({
  tableNumber,
  isOpen,
  onClose,
  onVerified
}) {
  const [step, setStep] = useState('initial'); // 'initial' | 'waiting' | 'numpad' | 'success' | 'blocked'
  const [enteredPin, setEnteredPin] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [timeoutSeconds, setTimeoutSeconds] = useState(120);

  // Check if table already has a verified token for this device
  useEffect(() => {
    if (!isOpen) return;
    const token = getLocalTableToken(tableNumber);
    if (token) {
      setStep('success');
      setTimeout(() => {
        onVerified(token);
      }, 900);
    } else {
      setStep('initial');
    }
  }, [isOpen, tableNumber, onVerified]);

  // 2-minute countdown timer while in 'waiting' state
  useEffect(() => {
    if (step !== 'waiting') return;
    const interval = setInterval(() => {
      setTimeoutSeconds(prev => {
        if (prev <= 1) {
          clearInterval(interval);
          setStep('initial');
          return 120;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [step]);

  // Handle "Order Here" button tap
  const handleRequestOrder = async () => {
    setLoading(true);
    setErrorMessage('');
    try {
      await requestTableSession(tableNumber);
      setStep('waiting');
      setTimeoutSeconds(120);
    } catch (err) {
      setErrorMessage(err.message || 'Could not request table session.');
      if (err.message && err.message.includes('locked out')) {
        setStep('blocked');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCancelRequest = async () => {
    await cancelTableRequest(tableNumber);
    setStep('initial');
    setEnteredPin('');
  };

  // Custom on-screen number pad input
  const handleNumClick = (digit) => {
    if (enteredPin.length < 4) {
      const nextPin = enteredPin + digit;
      setEnteredPin(nextPin);
      if (nextPin.length === 4) {
        submitPin(nextPin);
      }
    }
  };

  const handleDeletePin = () => {
    setEnteredPin(prev => prev.slice(0, -1));
  };

  const submitPin = async (pinToVerify) => {
    setLoading(true);
    setErrorMessage('');
    try {
      const res = await verifyTableCode(tableNumber, pinToVerify);
      setStep('success');
      setTimeout(() => {
        onVerified(res);
      }, 1200);
    } catch (err) {
      setEnteredPin('');
      setErrorMessage(err.message);
      if (err.message && err.message.includes('BLOCKED')) {
        setStep('blocked');
      }
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-sm rounded-3xl bg-[#131826] border border-[#2F5BFF]/40 p-6 sm:p-7 shadow-[0_24px_60px_rgba(0,0,0,0.95),0_0_35px_rgba(47,91,255,0.2)] text-center overflow-hidden animate-slide-up"
        onClick={e => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full bg-[#0B0E17] text-zinc-400 hover:text-white border border-[#232A3D] transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* 1. INITIAL REQUEST PROMPT */}
        {step === 'initial' && (
          <div className="space-y-5">
            <div className="w-16 h-16 rounded-3xl bg-[#2F5BFF]/15 border border-[#2F5BFF]/40 flex items-center justify-center mx-auto text-[#2F5BFF] shadow-[0_0_25px_rgba(47,91,255,0.3)]">
              <Lock className="w-8 h-8" />
            </div>

            <div>
              <span className="font-mono text-xs font-bold text-[#2F5BFF] uppercase tracking-widest bg-[#2F5BFF]/10 px-3 py-1 rounded-full border border-[#2F5BFF]/25">
                TABLE {tableNumber}
              </span>
              <h3 className="font-serif text-xl sm:text-2xl font-bold text-white mt-2">
                Order at Table {tableNumber}
              </h3>
              <p className="text-xs text-zinc-400 mt-1 max-w-xs mx-auto">
                Tap below to notify your floor waiter. They will give you a 4-digit code to unlock live ordering.
              </p>
            </div>

            {errorMessage && (
              <p className="text-xs text-rose-400 font-semibold bg-rose-950/30 p-2.5 rounded-xl border border-rose-500/30">
                {errorMessage}
              </p>
            )}

            <button
              onClick={handleRequestOrder}
              disabled={loading}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#2F5BFF] via-[#3B82F6] to-[#1D4ED8] text-white font-extrabold text-sm sm:text-base tracking-wide shadow-lg shadow-[#2F5BFF]/30 active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              <Sparkles className="w-4 h-4" />
              <span>{loading ? 'Connecting Waiter...' : 'Order Here (Request Table)'}</span>
            </button>

            <button
              onClick={() => setStep('numpad')}
              className="text-xs text-[#2F5BFF] hover:underline font-semibold cursor-pointer"
            >
              Already have a 4-digit code? Enter PIN
            </button>
          </div>
        )}

        {/* 2. WAITING FOR WAITER SCREEN (Pulsing Animation) */}
        {step === 'waiting' && (
          <div className="space-y-6">
            <div className="relative w-20 h-20 mx-auto flex items-center justify-center">
              <div className="absolute inset-0 rounded-full bg-amber-400/20 animate-ping" />
              <div className="relative w-16 h-16 rounded-full bg-amber-500/20 border-2 border-amber-400 flex items-center justify-center text-amber-400 shadow-[0_0_30px_rgba(245,165,36,0.35)]">
                <Clock className="w-8 h-8 animate-spin" style={{ animationDuration: '6s' }} />
              </div>
            </div>

            <div>
              <span className="font-mono text-xs font-bold text-amber-400 uppercase tracking-widest bg-amber-500/10 px-3 py-1 rounded-full border border-amber-500/30">
                TABLE {tableNumber} • WAITING FOR WAITER
              </span>
              <h3 className="font-serif text-xl font-bold text-white mt-2">
                Waiter Notified!
              </h3>
              <p className="text-xs text-zinc-300 mt-1 max-w-xs mx-auto">
                Your waiter will accept and give you a 4-digit code.
              </p>
            </div>

            {/* Timeout countdown */}
            <div className="p-2.5 rounded-xl bg-[#0B0E17] border border-[#232A3D] text-xs font-mono text-zinc-400">
              Request expires in: <strong className="text-amber-400">{timeoutSeconds}s</strong>
            </div>

            <div className="space-y-2">
              <button
                onClick={() => setStep('numpad')}
                className="w-full py-3 rounded-xl bg-[#2F5BFF] hover:bg-[#254acc] text-white font-bold text-xs sm:text-sm shadow-md transition-all active:scale-95 cursor-pointer"
              >
                I have the code ➔ Enter PIN
              </button>

              <button
                onClick={handleCancelRequest}
                className="w-full py-2 text-xs text-zinc-400 hover:text-white transition-colors cursor-pointer"
              >
                Cancel Request
              </button>
            </div>
          </div>
        )}

        {/* 3. CUSTOM ON-SCREEN NUMPAD */}
        {step === 'numpad' && (
          <div className="space-y-4">
            <div>
              <span className="font-mono text-xs font-bold text-[#2F5BFF] uppercase tracking-widest">
                TABLE {tableNumber} VERIFICATION
              </span>
              <h3 className="text-lg font-bold text-white mt-0.5">
                Enter 4-Digit Code
              </h3>
              <p className="text-[11px] text-zinc-400">
                Provided by your floor waiter
              </p>
            </div>

            {/* 4 Pin Digits Display */}
            <div className="flex items-center justify-center gap-3 my-2">
              {[0, 1, 2, 3].map(idx => (
                <div
                  key={idx}
                  className={`w-12 h-14 rounded-2xl flex items-center justify-center font-mono text-2xl font-black transition-all ${
                    enteredPin[idx] 
                      ? 'bg-[#2F5BFF]/20 border-2 border-[#2F5BFF] text-white shadow-[0_0_15px_rgba(47,91,255,0.3)]' 
                      : 'bg-[#0B0E17] border border-[#232A3D] text-zinc-600'
                  }`}
                >
                  {enteredPin[idx] || '•'}
                </div>
              ))}
            </div>

            {errorMessage && (
              <p className="text-[11px] text-rose-400 font-semibold bg-rose-950/30 p-2 rounded-xl border border-rose-500/30">
                {errorMessage}
              </p>
            )}

            {/* Custom On-Screen Numpad (0-9 + Backspace) */}
            <div className="grid grid-cols-3 gap-2 max-w-[260px] mx-auto pt-1">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(num => (
                <button
                  key={num}
                  type="button"
                  onClick={() => handleNumClick(String(num))}
                  className="py-3 rounded-xl bg-[#0B0E17] hover:bg-[#1a2133] active:bg-[#2F5BFF] text-white font-mono text-xl font-bold border border-[#232A3D] transition-colors cursor-pointer select-none"
                >
                  {num}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setStep('initial')}
                className="py-3 rounded-xl bg-[#0B0E17] text-zinc-400 hover:text-white font-semibold text-xs border border-[#232A3D] cursor-pointer"
              >
                Back
              </button>
              <button
                type="button"
                onClick={() => handleNumClick('0')}
                className="py-3 rounded-xl bg-[#0B0E17] hover:bg-[#1a2133] active:bg-[#2F5BFF] text-white font-mono text-xl font-bold border border-[#232A3D] transition-colors cursor-pointer select-none"
              >
                0
              </button>
              <button
                type="button"
                onClick={handleDeletePin}
                className="py-3 rounded-xl bg-[#0B0E17] hover:bg-rose-950/40 text-rose-400 border border-[#232A3D] flex items-center justify-center cursor-pointer"
              >
                <Delete className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}

        {/* 4. SUCCESS "YOU'RE IN!" ANIMATION */}
        {step === 'success' && (
          <div className="py-6 space-y-4 animate-scale-up">
            <div className="w-16 h-16 rounded-full bg-emerald-500/20 border-2 border-emerald-400 flex items-center justify-center mx-auto text-emerald-400 shadow-[0_0_30px_rgba(34,197,94,0.4)]">
              <CheckCircle className="w-10 h-10 animate-bounce" />
            </div>

            <div>
              <span className="font-mono text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-300 via-white to-emerald-400 tracking-wide block">
                YOU'RE IN!
              </span>
              <p className="text-xs text-emerald-300/90 mt-1 font-semibold">
                Table {tableNumber} Verified • Ordering Unlocked for 3 Hours
              </p>
            </div>
          </div>
        )}

        {/* 5. BLOCKED SCREEN (Security lockout) */}
        {step === 'blocked' && (
          <div className="space-y-4 py-4 animate-shake">
            <div className="w-16 h-16 rounded-2xl bg-rose-500/20 border-2 border-rose-500 flex items-center justify-center mx-auto text-rose-400 shadow-[0_0_30px_rgba(239,68,68,0.35)]">
              <ShieldAlert className="w-10 h-10" />
            </div>

            {/* Rotated Stamp Badge */}
            <div className="border-4 border-rose-500 rounded-xl px-4 py-1.5 transform -rotate-6 bg-black/60 mx-auto inline-block shadow-xl">
              <span className="font-mono text-2xl font-black text-rose-500 tracking-widest">
                BLOCKED
              </span>
            </div>

            <p className="text-xs text-rose-300/90 max-w-xs mx-auto leading-relaxed">
              Security lockout: 3 incorrect code attempts. This device is locked for 15 minutes. Please contact your floor waiter for assistance.
            </p>

            <button
              onClick={onClose}
              className="px-6 py-2.5 rounded-xl bg-[#232A3D] text-white text-xs font-bold hover:bg-[#2d364f] transition-all cursor-pointer"
            >
              Close
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
