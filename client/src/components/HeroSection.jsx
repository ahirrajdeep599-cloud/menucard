import React from 'react';
import { 
  Phone, 
  MessageCircle, 
  MapPin, 
  ChevronDown, 
  Clock, 
  Sparkles, 
  Star, 
  Utensils, 
  Award,
  CheckCircle2,
  Navigation
} from 'lucide-react';

const OFFICIAL_GOOGLE_REVIEW_URL = "https://reviews.to/dining-delight";

export default function HeroSection({ settings, onExploreClick, tableNumber }) {
  const {
    hotelName = "Dining Delight Multicuisine Restaurant",
    tagline = "Good Food Good Mood • Three Cuisines One Delight (Gujarati, Punjabi, Chinese)",
    phone = "09428925716",
    whatsapp = "+919428925716",
    address = "Bhavana Society, opp. Viral Vatika, near Shital Park Road, Puneet Nagar, Bajrang Wadi, Rajkot, Gujarat 360006",
    googleMapsUrl = "https://www.google.com/maps/search/?api=1&query=Dining+Delight+Multicuisine+Restaurant+Rajkot",
    googleReviewUrl,
    logoUrl = "/uploads/branding/dining-delight-logo.jpg",
    heroBgUrl = "/uploads/branding/dining-delight-ambiance.jpg",
    openingHours = "11:00 AM – 3:30 PM, 7:00 PM – 12:30 AM",
    googleRating = "4.9",
    googleReviewCount = "500+"
  } = settings || {};

  const cleanPhone = phone.replace(/[^0-9+]/g, '');
  const cleanWa = whatsapp.replace(/[^0-9]/g, '');
  const ambiancePhoto = heroBgUrl || '/uploads/branding/dining-delight-ambiance.jpg';
  const targetReviewUrl = (googleReviewUrl && googleReviewUrl.trim().length > 10)
    ? googleReviewUrl.trim()
    : OFFICIAL_GOOGLE_REVIEW_URL;

  return (
    <section className="relative w-full bg-[#F8F7F2] border-b border-[#E2E6E2] overflow-hidden">
      {/* Subtle organic luxury pattern in background */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[radial-gradient(#173F35_1px,transparent_1px)] [background-size:16px_16px]" />

      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 pt-4 pb-8 sm:py-10">
        
        {/* 1. Top Luxury Status Bar */}
        <header className="flex items-center justify-between flex-wrap gap-2.5 pb-4 mb-4 sm:mb-6 border-b border-[#E2E6E2]/70">
          {/* Table Badge if opened via Table QR, else Hours */}
          {tableNumber ? (
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#173F35] text-white text-xs sm:text-sm font-semibold shadow-[0_2px_8px_rgba(23,63,53,0.25)]">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="tracking-wide uppercase font-mono font-bold">TABLE {tableNumber}</span>
              <span className="text-[10px] bg-[#EAF0EB] text-[#173F35] px-2 py-0.5 rounded-full font-bold">
                Digital Ordering
              </span>
            </div>
          ) : (
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#E2E6E2] text-[11px] sm:text-xs font-medium text-[#5A655E] shadow-xs">
              <Clock className="w-3.5 h-3.5 text-[#173F35] flex-shrink-0" />
              <span className="truncate max-w-[220px] sm:max-w-none">{openingHours}</span>
            </div>
          )}

          {/* Right Header Badges: Google 4.9 ★ & 100% Pure Veg */}
          <div className="flex items-center gap-2 ml-auto">
            <a
              href={targetReviewUrl}
              target="_blank"
              rel="noopener noreferrer"
              title="Review Dining Delight on Google (4.9 ★)"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white hover:bg-[#EAF0EB] border border-[#E2E6E2] hover:border-[#8FA99A] text-[11px] sm:text-xs font-semibold text-[#102F28] shadow-xs transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-0.5">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star key={s} className="w-3 h-3 text-amber-500 fill-amber-500" />
                ))}
              </div>
              <span className="text-[#173F35] font-black">{googleRating} ★</span>
              <span className="text-[#5A655E] hidden sm:inline">({googleReviewCount})</span>
            </a>

            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#EAF0EB] border border-[#8FA99A]/40 text-[11px] sm:text-xs font-bold text-[#173F35] shadow-xs">
              <span className="veg-indicator scale-90" />
              <span>100% Pure Veg</span>
            </div>
          </div>
        </header>

        {/* 2. Hero Rich Balanced Showcase Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
          
          {/* Left Column: Brand Identity, Typography & Quick Actions (7 Cols) */}
          <div className="lg:col-span-7 flex flex-col items-center lg:items-start text-center lg:text-left">
            
            {/* Top Identity Tag */}
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-[#E2E6E2] text-[10px] sm:text-xs font-bold tracking-wider uppercase text-[#173F35] shadow-2xs mb-3.5">
              <Sparkles className="w-3.5 h-3.5 text-[#8FA99A]" />
              <span>Pure Veg Multicuisine • Gujarati • Punjabi • Chinese</span>
            </div>

            {/* Logo + Restaurant Title Row */}
            <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-5 mb-3 w-full justify-center lg:justify-start">
              {/* Prominent Circular Logo with Double Gold/Sage Luxury Ring */}
              <div className="relative group flex-shrink-0">
                <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full p-1 bg-white border-2 border-[#173F35]/20 ring-4 ring-[#8FA99A]/25 shadow-xl flex items-center justify-center transition-transform duration-300 group-hover:scale-105">
                  <img
                    src={logoUrl || '/uploads/branding/dining-delight-logo.jpg'}
                    alt={hotelName}
                    className="w-full h-full object-contain rounded-full bg-white p-1"
                    onError={(e) => {
                      const fallback = '/uploads/branding/dining-delight-logo.jpg';
                      if (!e.target.dataset.retried) {
                        e.target.dataset.retried = '1';
                        e.target.src = fallback;
                      }
                    }}
                  />
                </div>
                {/* 100% Pure Veg Mini Crest */}
                <div className="absolute -bottom-1 -right-1 bg-white rounded-full p-1 border border-[#E2E6E2] shadow-md" title="100% Pure Veg Restaurant">
                  <span className="veg-indicator block scale-90" />
                </div>
              </div>

              {/* Title & Ratings */}
              <div className="flex flex-col items-center lg:items-start">
                <h1 className="font-serif text-2xl sm:text-3xl md:text-4xl lg:text-[40px] font-black text-[#102F28] tracking-tight leading-tight">
                  {hotelName}
                </h1>
                
                {/* Google Reviews Clickable Badge */}
                <a
                  href={targetReviewUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#173F35] hover:text-[#102F28] transition-colors"
                >
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star key={s} className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                    ))}
                  </div>
                  <span className="font-bold underline decoration-[#8FA99A] underline-offset-2">
                    {googleRating} on Google ({googleReviewCount} Reviews)
                  </span>
                </a>
              </div>
            </div>

            {/* Restaurant Tagline & Cuisine Description */}
            <p className="mt-1 text-xs sm:text-sm text-[#5A655E] font-normal leading-relaxed max-w-xl">
              {tagline}
            </p>

            {/* Address & Landmark Row */}
            <div className="mt-3 flex items-center gap-1.5 text-xs text-[#5A655E]">
              <MapPin className="w-3.5 h-3.5 text-[#173F35] flex-shrink-0" />
              <span className="truncate max-w-[340px] sm:max-w-lg">
                Bhavana Society, opp. Viral Vatika, near Shital Park, Rajkot
              </span>
            </div>

            {/* Visual Action Buttons Row: Call, WhatsApp, Get Directions */}
            <div className="mt-5 flex flex-wrap items-center justify-center lg:justify-start gap-2.5 sm:gap-3 w-full">
              {phone && (
                <a
                  href={`tel:${cleanPhone}`}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-[#F8F7F2] border-2 border-[#173F35]/25 hover:border-[#173F35] text-xs sm:text-sm font-bold text-[#102F28] transition-all shadow-xs active:scale-95 cursor-pointer"
                  title={`Call ${phone}`}
                >
                  <Phone className="w-4 h-4 text-[#173F35]" />
                  <span>Call {phone}</span>
                </a>
              )}

              {whatsapp && (
                <a
                  href={`https://wa.me/${cleanWa}?text=Hello%20Dining%20Delight`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#173F35] hover:bg-[#102F28] text-white text-xs sm:text-sm font-bold transition-all shadow-sm hover:shadow-md active:scale-95 cursor-pointer"
                  title="WhatsApp Dining Delight"
                >
                  <MessageCircle className="w-4 h-4 text-emerald-300" />
                  <span>WhatsApp</span>
                </a>
              )}

              {googleMapsUrl && (
                <a
                  href={googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-[#F8F7F2] border border-[#E2E6E2] hover:border-[#8FA99A] text-xs sm:text-sm font-semibold text-[#102F28] transition-all shadow-xs active:scale-95 cursor-pointer"
                  title={address}
                >
                  <Navigation className="w-4 h-4 text-[#173F35]" />
                  <span>Get Directions</span>
                </a>
              )}

              {/* Primary Explore Menu Button */}
              <button
                type="button"
                onClick={onExploreClick}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#173F35] hover:bg-[#102F28] text-white text-xs sm:text-sm font-bold transition-all shadow-md hover:shadow-lg active:scale-95 cursor-pointer"
              >
                <span>Explore Menu</span>
                <ChevronDown className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Right Column: Prominent Restaurant Ambiance Photography Frame (5 Cols) */}
          <div className="lg:col-span-5 w-full mt-2 lg:mt-0">
            <div className="relative rounded-3xl overflow-hidden border-2 border-[#8FA99A]/40 shadow-[0_16px_40px_rgba(23,63,53,0.18)] bg-white group">
              {/* Actual Restaurant Interior Photo */}
              <div className="relative aspect-[4/3] sm:aspect-[16/11] w-full overflow-hidden bg-[#F8F7F2]">
                <img
                  src={ambiancePhoto}
                  alt={`${hotelName} Interior Ambiance`}
                  className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  onError={(e) => {
                    e.target.src = '/uploads/branding/dining-delight-ambiance.jpg';
                  }}
                />

                {/* Subtle Luxury Gradient Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#102F28]/90 via-[#102F28]/25 to-transparent pointer-events-none" />

                {/* Floating Top Rating Badge */}
                <div className="absolute top-3 right-3 px-3 py-1 rounded-full bg-white/95 backdrop-blur-sm border border-[#E2E6E2] shadow-md flex items-center gap-1.5 text-xs font-black text-[#102F28]">
                  <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                  <span>{googleRating} Google Rating</span>
                </div>

                {/* Floating Bottom Card: Restaurant Highlights */}
                <div className="absolute bottom-3 inset-x-3 p-3 sm:p-4 rounded-2xl bg-white/95 backdrop-blur-md border border-[#E2E6E2] shadow-lg flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="font-serif font-bold text-xs sm:text-sm text-[#102F28] truncate flex items-center gap-1.5">
                      <span>Dining Delight Fine Ambiance</span>
                      <Award className="w-3.5 h-3.5 text-[#173F35] flex-shrink-0" />
                    </h3>
                    <p className="text-[11px] text-[#5A655E] truncate mt-0.5">
                      Family AC Dining • Pure Vegetarian • Banquet Available
                    </p>
                  </div>

                  <a
                    href={targetReviewUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-shrink-0 px-3 py-1.5 rounded-xl bg-[#173F35] hover:bg-[#102F28] text-white text-[11px] font-bold transition-all shadow-xs"
                  >
                    Reviews
                  </a>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
