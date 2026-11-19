import React from 'react';
import { Phone, MessageCircle, MapPin, ChevronDown, Clock, Sparkles, Star, Lock } from 'lucide-react';

const OFFICIAL_GOOGLE_REVIEW_URL = "https://reviews.to/dining-delight";

export default function HeroSection({ settings, onExploreClick, tableNumber, isVerifiedTable, onRequestOrder }) {
  const {
    hotelName = "Dining Delight Multicuisine Restaurant",
    tagline = "100% Pure Vegetarian Fine Dining & Exquisite Flavors",
    phone = "09428925716",
    whatsapp = "+919428925716",
    address = "Bhavana Society, opp. Viral Vatika, near Shital Park Road, Puneet Nagar, Bajrang Wadi, Rajkot, Gujarat 360006",
    googleMapsUrl = "https://www.google.com/maps/search/?api=1&query=Dining+Delight+Multicuisine+Restaurant+Rajkot",
    googleReviewUrl,
    logoUrl = "/uploads/branding/dining-delight-logo.jpg",
    heroBgUrl = "/uploads/branding/dining-delight-ambiance.jpg",
    openingHours = "11:00 AM – 3:30 PM, 7:00 PM – 12:30 AM",
    googleRating = "4.9",
  } = settings || {};

  const cleanPhone = phone.replace(/[^0-9+]/g, '');
  const cleanWa = whatsapp.replace(/[^0-9]/g, '');
  const bgImageSrc = heroBgUrl || '/uploads/branding/dining-delight-ambiance.jpg';
  const targetReviewUrl = (googleReviewUrl && googleReviewUrl.trim().length > 10)
    ? googleReviewUrl.trim()
    : OFFICIAL_GOOGLE_REVIEW_URL;

  return (
    <section className="relative w-full overflow-hidden min-h-[78vh] md:min-h-[85vh] flex flex-col justify-between bg-[#0B0E17]">
      {/* Exact Preserved Original Restaurant Background Image with Subtle Readability Overlays */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat scale-[1.02] transition-transform duration-1000 ease-out will-change-transform"
        style={{
          backgroundImage: `url(${bgImageSrc})`
        }}
      >
        {/* Multi-layer Dark Slate & Electric Vignette */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#0B0E17]/90 via-[#0B0E17]/60 to-[#0B0E17]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(47,91,255,0.14)_0%,transparent_70%)] pointer-events-none" />
      </div>

      {/* Top Navigation Pill Bar */}
      <header className="relative z-10 pt-4 px-3 sm:px-6 max-w-6xl w-full mx-auto flex items-center justify-between flex-wrap gap-2">
        {/* Table Badge Callout if Opened from Table QR */}
        {tableNumber ? (
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#2F5BFF]/25 backdrop-blur-md border border-[#2F5BFF]/50 text-xs sm:text-sm font-mono font-black text-white shadow-[0_0_20px_rgba(47,91,255,0.3)]">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>TABLE {tableNumber}</span>
            {isVerifiedTable ? (
              <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded font-sans font-bold">
                VERIFIED
              </span>
            ) : (
              <span className="text-[10px] bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded font-sans font-bold">
                LOCKED
              </span>
            )}
          </div>
        ) : (
          /* Opening Hours Badge */
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#131826]/85 backdrop-blur-md border border-[#232A3D] text-[11px] sm:text-xs font-medium text-zinc-300 shadow-lg">
            <Clock className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
            <span className="truncate max-w-[200px] sm:max-w-none">{openingHours}</span>
          </div>
        )}

        <div className="flex items-center gap-2 ml-auto">
          {/* Top Header Review Quick Link */}
          <a
            href={targetReviewUrl}
            target="_blank"
            rel="noopener noreferrer"
            title="Review Dining Delight on Google (4.9 ★)"
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-gradient-to-r from-amber-500/20 to-amber-600/15 hover:from-amber-500/35 hover:to-amber-600/30 backdrop-blur-md border border-amber-500/40 text-[11px] sm:text-xs font-bold text-white shadow-lg active:scale-95 transition-all cursor-pointer"
          >
            <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
            <span>Review</span>
            <span className="text-amber-400 font-black">{googleRating} ★</span>
          </a>

          {/* 100% PURE VEG HIGHLIGHT */}
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-950/75 backdrop-blur-md border border-emerald-400/40 text-[11px] sm:text-xs font-bold text-emerald-300 shadow-lg">
            <span className="veg-indicator scale-90" />
            <span>100% Pure Veg</span>
          </div>
        </div>
      </header>

      {/* Center Floating 3D Glass Restaurant Showcase */}
      <div className="relative z-10 px-3 sm:px-6 py-6 sm:py-10 flex flex-col items-center justify-center my-auto w-full">
        <div className="hero-glass-3d relative w-full max-w-xl rounded-[2rem] px-5 py-7 sm:px-9 sm:py-10 flex flex-col items-center text-center animate-slide-up bg-[#131826]/80 border border-[#232A3D] shadow-2xl backdrop-blur-md">
          {/* Subtle Top Corner Light Accents */}
          <div className="pointer-events-none absolute -top-px left-1/2 -translate-x-1/2 w-2/3 h-[2px] bg-gradient-to-r from-transparent via-[#2F5BFF]/80 to-transparent" />

          {/* Floating 3D Circular Logo Frame */}
          {logoUrl ? (
            <div className="relative mb-5 animate-float-3d group">
              {/* Soft Halo Glow */}
              <div className="absolute -inset-2.5 rounded-full bg-gradient-to-tr from-[#2F5BFF]/35 via-amber-500/25 to-[#2F5BFF]/20 blur-xl pointer-events-none" />
              {/* Outer 3D Ring */}
              <div className="relative p-1.5 rounded-full bg-gradient-to-br from-white via-[#2F5BFF] to-[#1E3A8A] shadow-[0_14px_30px_rgba(0,0,0,0.85)]">
                <div className="rounded-full p-1 bg-[#0B0E17]">
                  <img
                    src={logoUrl || '/uploads/branding/dining-delight-logo.jpg'}
                    alt={hotelName}
                    className="w-24 h-24 sm:w-32 sm:h-32 object-contain rounded-full bg-[#fffdf7] p-1 shadow-inner"
                    onError={(e) => {
                      const fallback = '/uploads/branding/dining-delight-logo.jpg';
                      if (!e.target.dataset.retried) {
                        e.target.dataset.retried = '1';
                        e.target.src = fallback;
                      }
                    }}
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="w-20 h-20 rounded-full border-2 border-[#2F5BFF] bg-[#131826] flex items-center justify-center text-3xl mb-4 animate-float-3d">
              🍽️
            </div>
          )}

          {/* 4.9 Rating Badge Out of 5 */}
          <a
            href={targetReviewUrl}
            target="_blank"
            rel="noopener noreferrer"
            title="Rated 4.9 out of 5 on Google Reviews"
            className="mb-3 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#0B0E17]/85 hover:bg-[#1a2133] border border-amber-500/40 shadow-md transition-all active:scale-95 cursor-pointer group"
          >
            <div className="flex items-center gap-0.5">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star key={star} className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
              ))}
            </div>
            <span className="font-extrabold text-xs sm:text-sm text-white">
              <strong className="text-amber-400 font-black">{googleRating}</strong> / 5 Rating
            </span>
            <span className="text-[10px] text-zinc-400 uppercase tracking-wider font-bold border-l border-zinc-700 pl-2">
              Google Reviews
            </span>
          </a>

          {/* Restaurant Name */}
          <h1 className="font-serif text-2xl sm:text-4xl md:text-[2.6rem] font-extrabold text-transparent bg-clip-text bg-gradient-to-b from-white via-zinc-200 to-zinc-400 tracking-wide leading-tight drop-shadow-[0_4px_12px_rgba(0,0,0,0.85)]">
            {hotelName}
          </h1>

          {/* Ornamental Divider */}
          <div className="mt-3 mb-2.5 flex items-center justify-center gap-3 w-48 sm:w-64">
            <div className="h-px bg-gradient-to-r from-transparent via-[#2F5BFF]/70 to-transparent flex-1" />
            <Sparkles className="w-3.5 h-3.5 text-[#2F5BFF] flex-shrink-0" />
            <div className="h-px bg-gradient-to-r from-transparent via-[#2F5BFF]/70 to-transparent flex-1" />
          </div>

          {/* Tagline */}
          <p className="text-xs sm:text-sm md:text-base text-zinc-300 font-light max-w-md italic tracking-wide leading-relaxed">
            "{tagline}"
          </p>

          {/* Location Badge */}
          <div className="mt-3.5 flex flex-wrap items-center justify-center gap-2 text-[11px] sm:text-xs">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#0B0E17]/80 border border-[#232A3D] text-zinc-300">
              <MapPin className="w-3.5 h-3.5 text-[#2F5BFF] flex-shrink-0" />
              <span>Rajkot, Gujarat</span>
            </span>
          </div>

          {/* Quick Action Pills: Call / WhatsApp / Location */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2 sm:gap-2.5 w-full">
            {phone && (
              <a
                href={`tel:${cleanPhone}`}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0B0E17]/80 hover:bg-[#1a2133] active:scale-95 border border-[#232A3D] text-xs sm:text-sm font-medium text-white transition-all shadow-md"
                title={`Call ${phone}`}
              >
                <Phone className="w-3.5 h-3.5 text-[#2F5BFF]" />
                <span>Call: {phone}</span>
              </a>
            )}

            {whatsapp && (
              <a
                href={`https://wa.me/${cleanWa}?text=Hello%20Dining%20Delight`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-950/70 hover:bg-emerald-900/75 active:scale-95 border border-emerald-500/40 text-xs sm:text-sm font-medium text-emerald-300 transition-all shadow-md"
                title="WhatsApp Restaurant"
              >
                <MessageCircle className="w-3.5 h-3.5 text-emerald-400" />
                <span>WhatsApp</span>
              </a>
            )}

            {googleMapsUrl && (
              <a
                href={googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0B0E17]/80 hover:bg-[#1a2133] active:scale-95 border border-[#232A3D] text-xs sm:text-sm font-medium text-white transition-all shadow-md"
                title={address}
              >
                <MapPin className="w-3.5 h-3.5 text-rose-400" />
                <span>Location</span>
              </a>
            )}
          </div>

          {/* Order Here Verification Action if on Table */}
          {tableNumber && (
            <div className="mt-5 w-full">
              {isVerifiedTable ? (
                <div className="p-3 rounded-2xl bg-emerald-950/40 border border-emerald-500/40 text-emerald-300 text-xs font-bold flex items-center justify-center gap-2 shadow-lg">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
                  <span>Ordering is UNLOCKED for Table {tableNumber}! Add dishes below.</span>
                </div>
              ) : (
                <button
                  onClick={onRequestOrder}
                  className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#2F5BFF] via-[#3B82F6] to-[#1D4ED8] text-white font-extrabold text-sm sm:text-base tracking-wide shadow-xl shadow-[#2F5BFF]/30 active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-2 animate-bounce"
                >
                  <Lock className="w-4 h-4" />
                  <span>Order at Table {tableNumber} (Tap to Unlock)</span>
                </button>
              )}
            </div>
          )}

          {/* Primary CTA Button */}
          <button
            onClick={onExploreClick}
            className="mt-6 inline-flex items-center gap-2.5 px-7 sm:px-8 py-3.5 rounded-full bg-gradient-to-r from-[#2F5BFF] to-[#1E40AF] text-white font-extrabold text-sm sm:text-base tracking-wide shadow-lg shadow-[#2F5BFF]/30 cursor-pointer hover:shadow-[#2F5BFF]/50 transition-all active:scale-95"
          >
            <span>Explore Digital Menu</span>
            <ChevronDown className="w-4 h-4 group-hover:translate-y-0.5 transition-transform" />
          </button>
        </div>
      </div>

      {/* Seamless Bottom Transition into Menu */}
      <div className="h-10 bg-gradient-to-b from-transparent to-[#0B0E17] w-full pointer-events-none" />
    </section>
  );
}
