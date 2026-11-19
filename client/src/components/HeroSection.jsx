import React from 'react';
import { Phone, MessageCircle, MapPin, ChevronDown, Clock, Sparkles, Star, Utensils } from 'lucide-react';

const OFFICIAL_GOOGLE_REVIEW_URL = "https://reviews.to/dining-delight";

export default function HeroSection({ settings, onExploreClick, tableNumber }) {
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
    <section className="relative w-full overflow-hidden bg-[#FFFFFF] border-b border-[#E7EAE6]">
      {/* 1. Subtle Elegant Ambiance Header Background */}
      <div className="relative w-full bg-[#F7F8F5] pt-4 pb-10 sm:pb-16 px-4 sm:px-6 overflow-hidden">
        {/* Soft Background Ambiance with White/Light Green Overlays */}
        <div
          className="absolute inset-0 bg-cover bg-center opacity-15 mix-blend-multiply pointer-events-none scale-105 transition-transform duration-1000"
          style={{ backgroundImage: `url(${bgImageSrc})` }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#FFFFFF]/90 via-[#F7F8F5]/80 to-[#FFFFFF] pointer-events-none" />

        {/* 2. Top Navigation Pill Bar */}
        <header className="relative z-10 max-w-5xl mx-auto flex items-center justify-between flex-wrap gap-2.5 mb-6 sm:mb-8">
          {/* Table Badge Callout if Opened from Table QR */}
          {tableNumber ? (
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#173F35] text-white text-xs sm:text-sm font-semibold shadow-sm">
              <span className="w-2 h-2 rounded-full bg-[#8FA99A] animate-pulse" />
              <span className="tracking-wide">TABLE {tableNumber}</span>
              <span className="text-[10px] bg-[#EAF0EB] text-[#173F35] px-2 py-0.5 rounded-full font-bold">
                Digital Menu
              </span>
            </div>
          ) : (
            /* Opening Hours Badge */
            <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border border-[#E7EAE6] text-[11px] sm:text-xs font-medium text-[#737B75] shadow-sm">
              <Clock className="w-3.5 h-3.5 text-[#173F35] flex-shrink-0" />
              <span className="truncate max-w-[210px] sm:max-w-none">{openingHours}</span>
            </div>
          )}

          <div className="flex items-center gap-2 ml-auto">
            {/* Top Header Review Quick Link */}
            <a
              href={targetReviewUrl}
              target="_blank"
              rel="noopener noreferrer"
              title="Review Dining Delight on Google (4.9 ★)"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white hover:bg-[#EAF0EB] border border-[#E7EAE6] text-[11px] sm:text-xs font-semibold text-[#202923] shadow-sm transition-colors cursor-pointer"
            >
              <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
              <span>Google</span>
              <span className="text-[#173F35] font-bold">{googleRating} ★</span>
            </a>

            {/* 100% Pure Veg Badge */}
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#EAF0EB] border border-[#8FA99A]/40 text-[11px] sm:text-xs font-bold text-[#173F35] shadow-sm">
              <span className="veg-indicator scale-90" />
              <span>100% Pure Veg</span>
            </div>
          </div>
        </header>

        {/* 3. Center Restaurant Brand Card */}
        <div className="relative z-10 max-w-2xl mx-auto flex flex-col items-center text-center">
          
          {/* Logo Frame with Fine Double Ring */}
          <div className="relative mb-4 group">
            <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full p-1 bg-white border border-[#E7EAE6] shadow-md flex items-center justify-center">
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
          </div>

          {/* Google Review Score Bar */}
          <a
            href={targetReviewUrl}
            target="_blank"
            rel="noopener noreferrer"
            title="Rated 4.9 out of 5 on Google Reviews"
            className="mb-2.5 inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white border border-[#E7EAE6] shadow-xs text-xs text-[#202923] hover:border-[#8FA99A] transition-all cursor-pointer"
          >
            <div className="flex items-center gap-0.5">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star key={star} className="w-3 h-3 text-amber-500 fill-amber-500" />
              ))}
            </div>
            <span className="font-bold text-[#173F35]">{googleRating}</span>
            <span className="text-[#737B75]">• 500+ Google Reviews</span>
          </a>

          {/* Restaurant Title (Serif Luxury Typography) */}
          <h1 className="font-serif text-2xl sm:text-4xl md:text-5xl font-bold text-[#102F28] tracking-tight leading-tight">
            {hotelName}
          </h1>

          {/* Elegant Botanical Divider */}
          <div className="my-3 flex items-center justify-center gap-3 w-40 sm:w-56">
            <div className="h-px bg-[#E7EAE6] flex-1" />
            <Sparkles className="w-3.5 h-3.5 text-[#8FA99A]" />
            <div className="h-px bg-[#E7EAE6] flex-1" />
          </div>

          {/* Restaurant Tagline */}
          <p className="text-xs sm:text-sm md:text-base text-[#737B75] font-normal max-w-lg leading-relaxed">
            {tagline}
          </p>

          {/* Location Badge */}
          <div className="mt-3 flex items-center justify-center gap-1.5 text-xs text-[#737B75]">
            <MapPin className="w-3.5 h-3.5 text-[#173F35]" />
            <span>Bhavana Society, opp. Viral Vatika, Rajkot, Gujarat</span>
          </div>

          {/* Quick Action Contact Pills: Call / WhatsApp / Location */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2 sm:gap-2.5">
            {phone && (
              <a
                href={`tel:${cleanPhone}`}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-[#F7F8F5] border border-[#E7EAE6] text-xs sm:text-sm font-semibold text-[#202923] transition-colors shadow-xs"
                title={`Call ${phone}`}
              >
                <Phone className="w-3.5 h-3.5 text-[#173F35]" />
                <span>Call Us</span>
              </a>
            )}

            {whatsapp && (
              <a
                href={`https://wa.me/${cleanWa}?text=Hello%20Dining%20Delight`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#EAF0EB] hover:bg-[#dce6de] border border-[#8FA99A]/40 text-xs sm:text-sm font-semibold text-[#173F35] transition-colors shadow-xs"
                title="WhatsApp Restaurant"
              >
                <MessageCircle className="w-3.5 h-3.5 text-[#173F35]" />
                <span>WhatsApp</span>
              </a>
            )}

            {googleMapsUrl && (
              <a
                href={googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-[#F7F8F5] border border-[#E7EAE6] text-xs sm:text-sm font-semibold text-[#202923] transition-colors shadow-xs"
                title={address}
              >
                <MapPin className="w-3.5 h-3.5 text-[#173F35]" />
                <span>Get Directions</span>
              </a>
            )}
          </div>

          {/* Primary CTA Button */}
          <button
            onClick={onExploreClick}
            className="mt-6 inline-flex items-center gap-2 px-7 py-3 rounded-full bg-[#173F35] hover:bg-[#102F28] text-white font-semibold text-xs sm:text-sm tracking-wide shadow-md hover:shadow-lg transition-all active:scale-95 cursor-pointer"
          >
            <span>Explore Menu</span>
            <ChevronDown className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
}
