import React from 'react';
import { Phone, MessageCircle, MapPin, ShieldCheck } from 'lucide-react';
import { sanitizeUrl } from '../utils/security';

export default function Footer({ settings }) {
  const {
    hotelName = "Olivea Cafe And Restaurant",
    phone = "+91 96733 22159",
    whatsapp = "+919673322159",
    address = "Olivea Cafe And Restaurant",
    googleMapsUrl = "https://maps.app.goo.gl/BT7Jqq5fYP7MVNFx6",
    diningNotice = "100% Pure Veg • Digital Menu Card • Show Selection to Waiter"
  } = settings || {};

  const cleanPhone = phone.replace(/[^0-9+]/g, '');
  const cleanWa = whatsapp.replace(/[^0-9]/g, '');
  const safeMapsUrl = sanitizeUrl(googleMapsUrl) || 'https://maps.app.goo.gl/BT7Jqq5fYP7MVNFx6';

  return (
    <footer className="w-full bg-[#102F28] border-t border-[#173F35] pt-12 pb-14 px-4 sm:px-6 mt-14 text-[#8FA99A] text-xs">
      <div className="max-w-5xl mx-auto flex flex-col items-center text-center">
        {/* Brand Title */}
        <h4 className="font-serif text-xl sm:text-2xl font-bold text-white tracking-wide">
          {hotelName}
        </h4>

        {/* Address */}
        <p className="mt-2.5 text-[#EAF0EB]/80 max-w-md leading-relaxed text-xs sm:text-sm">
          {address}
        </p>

        {/* Action Buttons */}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
          {safeMapsUrl && (
            <a
              href={safeMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#173F35] hover:bg-[#1f5246] text-white border border-[#8FA99A]/30 transition-all active:scale-95 shadow-xs"
            >
              <MapPin className="w-3.5 h-3.5 text-[#8FA99A]" />
              <span>Get Directions</span>
            </a>
          )}

          {phone && (
            <a
              href={`tel:${cleanPhone}`}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#173F35] hover:bg-[#1f5246] text-white border border-[#8FA99A]/30 transition-all active:scale-95 shadow-xs"
            >
              <Phone className="w-3.5 h-3.5 text-[#8FA99A]" />
              <span>Call: {phone}</span>
            </a>
          )}

          {whatsapp && (
            <a
              href={`https://wa.me/${cleanWa}?text=${encodeURIComponent(`Hello ${hotelName}`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#173F35] hover:bg-[#1f5246] text-white border border-[#8FA99A]/30 transition-all active:scale-95 shadow-xs"
            >
              <MessageCircle className="w-3.5 h-3.5 text-emerald-400" />
              <span>WhatsApp</span>
            </a>
          )}
        </div>

        {/* Dining Notice */}
        <div className="mt-8 pt-5 border-t border-[#173F35] w-full text-center text-[#EAF0EB]/70 text-xs sm:text-sm">
          <p>{diningNotice}</p>
        </div>

        {/* Privacy Notice Banner */}
        <div className="mt-4 flex items-center justify-center gap-1.5 text-[10px] text-[#8FA99A]/80">
          <ShieldCheck className="w-3.5 h-3.5 text-[#8FA99A] flex-shrink-0" />
          <span>Privacy & Security: This digital menu card operates safely and respects customer privacy.</span>
        </div>

        <p className="mt-3 text-[10px] text-[#8FA99A]/60 tracking-wider uppercase">
          © {new Date().getFullYear()} {hotelName} • All Rights Reserved
        </p>
      </div>
    </footer>
  );
}
