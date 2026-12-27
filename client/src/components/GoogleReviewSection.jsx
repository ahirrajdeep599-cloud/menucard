import React, { useState } from 'react';
import { Star, ExternalLink, QrCode, Heart, X, ShieldCheck, Utensils } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import confetti from 'canvas-confetti';
import { sanitizeUrl } from '../utils/security';

const OFFICIAL_GOOGLE_REVIEW_URL = "https://search.google.com/local/writereview?placeid=ChIJ7YyN2UKx5zsRmjazahDWKFo";
const launchConfetti = confetti.create(null, { resize: true, useWorker: false });

export default function GoogleReviewSection({
  googleReviewUrl,
  hotelName = "Olivea Cafe And Restaurant",
  settings,
  totalDishes = 0,
  totalCategories = 0
}) {
  const [selectedStars, setSelectedStars] = useState(5);
  const [hoveredStars, setHoveredStars] = useState(0);
  const [showQrModal, setShowQrModal] = useState(false);

  const targetUrl = sanitizeUrl(googleReviewUrl) || OFFICIAL_GOOGLE_REVIEW_URL;

  const dynamicRating = settings?.googleRating || settings?.rating;
  const dynamicReviewCount = settings?.reviewCount || settings?.googleReviewCount;

  const handleStarClick = (rating) => {
    setSelectedStars(rating);
    try {
      launchConfetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.8 },
        colors: ['#173F35', '#8FA99A', '#EAF0EB', '#F59E0B']
      });
    } catch (e) {
      // ignore
    }
  };

  const handleReviewClick = () => {
    try {
      launchConfetti({
        particleCount: 75,
        spread: 80,
        origin: { y: 0.85 },
        colors: ['#173F35', '#8FA99A', '#EAF0EB', '#F59E0B']
      });
    } catch (e) {
      // ignore
    }
  };

  const ratingFeedback = {
    1: "We strive for excellence — please let us know how we can improve.",
    2: "Thank you for your feedback. We value every detail.",
    3: "Thank you! We'd love to make your next visit extraordinary.",
    4: "Delighted you enjoyed your meal with us!",
    5: `Magnificent! Thank you for sharing your 5-star ${hotelName} love!`
  };

  return (
    <section className="w-full max-w-5xl mx-auto px-3 sm:px-6 my-10 sm:my-14">
      {/* Premium White + Forest Green Review Card */}
      <div className="relative overflow-hidden rounded-3xl p-6 sm:p-10 bg-white border border-[#E2E6E2] shadow-sm text-center">
        
        <div className="relative z-10 flex flex-col items-center">
          {/* Loyalty Badge */}
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#EAF0EB] text-[#173F35] text-xs font-bold mb-3">
            <Heart className="w-3.5 h-3.5 fill-[#173F35] text-[#173F35]" />
            <span>Guest Experience & Google Reviews</span>
          </div>

          {/* Heading */}
          <h2 className="font-serif text-xl sm:text-3xl font-black text-[#102F28] leading-snug max-w-xl">
            Loved Your Meal? Share Your Experience!
          </h2>

          <p className="mt-2 text-xs sm:text-sm text-[#5A655E] max-w-md leading-relaxed">
            Your thoughtful review helps fellow food lovers discover {hotelName} and inspires our culinary team every day.
          </p>

          {/* Interactive 5-Star Rating Row */}
          <div className="mt-5 flex items-center justify-center gap-2 sm:gap-3 py-1.5 px-4 rounded-2xl bg-[#F8F7F2] border border-[#E2E6E2]">
            {[1, 2, 3, 4, 5].map((star) => {
              const active = hoveredStars ? star <= hoveredStars : star <= selectedStars;
              return (
                <button
                  key={star}
                  type="button"
                  onMouseEnter={() => setHoveredStars(star)}
                  onMouseLeave={() => setHoveredStars(0)}
                  onClick={() => handleStarClick(star)}
                  className="p-1 sm:p-1.5 cursor-pointer transition-transform duration-200 hover:scale-120 active:scale-110 focus:outline-none"
                  aria-label={`Rate ${star} stars`}
                >
                  <Star
                    className={`w-7 h-7 sm:w-8 sm:h-8 transition-colors ${
                      active
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-zinc-300 hover:text-amber-300'
                    }`}
                  />
                </button>
              );
            })}
          </div>

          <p className="text-xs text-[#173F35] font-medium italic mt-2.5 min-h-[1.25rem]">
            {ratingFeedback[hoveredStars || selectedStars]}
          </p>

          {/* Action Buttons */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3 w-full">
            <a
              href={targetUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={handleReviewClick}
              className="inline-flex items-center justify-center gap-2 px-6 sm:px-7 py-3 rounded-full bg-[#173F35] hover:bg-[#102F28] text-white font-semibold text-xs sm:text-sm shadow-md transition-all active:scale-95 cursor-pointer"
            >
              <span>Write a Google Review</span>
              <ExternalLink className="w-4 h-4" />
            </a>

            <button
              type="button"
              onClick={() => setShowQrModal(true)}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-[#F7F8F5] hover:bg-[#EAF0EB] text-[#202923] border border-[#E7EAE6] text-xs sm:text-sm font-semibold transition-all active:scale-95 cursor-pointer shadow-xs"
            >
              <QrCode className="w-4 h-4 text-[#173F35]" />
              <span>Show Review QR</span>
            </button>
          </div>

          {/* Dynamic Statistics Bar */}
          <div className="mt-7 pt-5 border-t border-[#E7EAE6] w-full flex flex-wrap items-center justify-center gap-4 sm:gap-6 text-xs text-[#737B75]">
            {dynamicRating && (
              <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F7F8F5] border border-[#E7EAE6]">
                <span className="text-amber-500 font-bold">{dynamicRating} ★</span>
                <span>Google Rating</span>
              </div>
            )}

            {dynamicReviewCount && (
              <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F7F8F5] border border-[#E7EAE6]">
                <span className="text-[#202923] font-bold">{dynamicReviewCount}</span>
                <span>Verified Reviews</span>
              </div>
            )}

            {totalDishes > 0 && (
              <div className="flex items-center gap-1.5">
                <Utensils className="w-3.5 h-3.5 text-[#173F35]" />
                <span>
                  <strong className="text-[#202923]">{totalDishes}</strong> Pure Veg Dishes
                </span>
              </div>
            )}

            {totalCategories > 0 && (
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#173F35]" />
                <span>
                  <strong className="text-[#202923]">{totalCategories}</strong> Curated Sections
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Review QR Code Modal */}
      {showQrModal && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in"
          onClick={() => setShowQrModal(false)}
        >
          <div
            className="relative w-full max-w-sm rounded-3xl bg-white border border-[#E7EAE6] p-6 text-center shadow-2xl animate-slide-up"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setShowQrModal(false)}
              className="absolute top-4 right-4 p-2 text-[#737B75] hover:text-[#202923] rounded-full bg-[#F7F8F5] border border-[#E7EAE6] cursor-pointer"
              aria-label="Close QR modal"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="font-serif text-lg font-bold text-[#102F28]">
              Scan to Review on Google
            </h3>
            <p className="text-xs text-[#737B75] mt-1">
              Point your camera to review {hotelName}.
            </p>

            <div className="my-5 p-4 bg-[#F7F8F5] rounded-2xl inline-block border border-[#E7EAE6]">
              <QRCodeSVG
                value={targetUrl}
                size={190}
                level="M"
                includeMargin={false}
              />
            </div>

            <p className="text-xs text-[#173F35] font-semibold">
              ★ Opens official Google Reviews page directly
            </p>

            <button
              onClick={() => setShowQrModal(false)}
              className="mt-4 w-full py-2.5 rounded-xl bg-[#F7F8F5] hover:bg-[#EAF0EB] text-[#202923] border border-[#E7EAE6] text-xs font-semibold cursor-pointer transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
