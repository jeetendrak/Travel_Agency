"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { gsap } from "@/lib/gsap-config";
import Reveal from "@/components/ui/reveal";
import MagneticButton from "@/components/ui/magnetic-button";
import AccordionItem from "@/components/ui/accordion-item";
import TiltCard from "@/components/ui/tilt-card";
import { openBookingEnquiry } from "@/components/booking-enquiry-modal";

// Replace this URL whenever you want to change the ORRAVELLE introduction video.
const INTRO_VIDEO_URL = "https://www.youtube-nocookie.com/embed/aGqyeJcCJI0?autoplay=1&rel=0";

const ACCORDION_ITEMS = [
  {
    title: "Consultation & Trip Planning",
    body: "Begin your journey with a consultation where you share your travel preferences, budget, and interests, so we can shape a trip that actually fits you.",
  },
  {
    title: "Customized Itinerary & Booking",
    body: "We build a day-by-day itinerary around your goals and handle every booking — flights, stays, and experiences — so nothing is left to chance.",
  },
  {
    title: "Seamless Payment & Confirmation",
    body: "Once your itinerary is confirmed, we provide secure payment options. After payment, you'll receive all travel documents, confirmations, and any necessary travel tips to ensure your journey is smooth from the start.",
  },
  {
    title: "Journey Assistance & Support",
    body: "From departure to return, our team stays reachable for any changes, questions, or on-the-ground support you need along the way.",
  },
];

export default function LetsDrive() {
  const sectionRef = useRef<HTMLElement>(null);
  const imageCardRef = useRef<HTMLDivElement>(null);
  const [openIndex, setOpenIndex] = useState(2);
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (!imageCardRef.current) return;
      gsap.fromTo(
        imageCardRef.current,
        { opacity: 0, y: 50, scale: 0.96 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.9,
          ease: "power3.out",
          scrollTrigger: {
            trigger: imageCardRef.current,
            start: "top 90%",
            toggleActions: "play none none none",
          },
        }
      );
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  const handleSeeProperties = () => {
    openBookingEnquiry({ message: "Please share available accommodation options for my trip." });
  };

  const handlePlayVideo = () => {
    setModalOpen(true);
  };

  const handleStartConsultation = () => {
    setModalOpen(false);
    openBookingEnquiry({ message: "I would like to schedule a travel consultation." });
  };

  return (
    <section ref={sectionRef} id="lets-drive" className="mx-auto max-w-7xl px-4 pb-16 md:px-10 md:pb-24">
      <div className="relative overflow-hidden rounded-4xl border border-border-subtle bg-gradient-to-b from-[#FAFDF6] to-white py-8 md:py-12">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-accent-green/20 blur-[100px]"
        />

        <div className="relative mb-10 flex items-end justify-between px-6 md:mb-12 md:px-10">
          <Reveal>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-text-muted">
              How It Works
            </p>
            <h2 className="mt-3 font-display text-2xl font-bold leading-[1.05] md:text-4xl lg:text-5xl">
              Let&apos;s drive your journey
            </h2>
          </Reveal>
          <MagneticButton
            onClick={handleSeeProperties}
            className="hidden shrink-0 bg-accent-green px-5 py-2.5 text-xs font-semibold text-text-primary md:inline-flex md:px-6 md:py-3 md:text-sm"
          >
            See All Properties
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path
                d="M1 7H13M13 7L8 2M13 7L8 12"
                stroke="#0B0F0D"
                strokeWidth="1.3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </MagneticButton>
        </div>

        <div className="relative grid grid-cols-1 gap-8 px-6 lg:grid-cols-2 lg:items-start lg:gap-10 lg:px-10">
          <div ref={imageCardRef}>
            <TiltCard className="group relative aspect-[4/3] w-full overflow-hidden rounded-2xl shadow-[0_20px_60px_rgba(0,0,0,0.12)] md:rounded-[2rem]">
              <Image
                src="/travel-images/fc1d3bb67539b24e1f0a73cf4f603488.jpg"
                alt="Stunning travel landscape for adventure seekers"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover transition-transform duration-700 group-hover:scale-110"
              />
              <div className="absolute left-4 top-4 flex items-center gap-2 rounded-full bg-white/90 px-3 py-1.5 text-xs font-medium backdrop-blur md:left-5 md:top-5 md:px-4 md:py-2">
                <span className="h-1.5 w-1.5 rounded-full bg-accent-green" />
                Nature
              </div>

              <button
                onClick={handlePlayVideo}
                aria-label="Play ORRAVELLE introduction video"
                className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 transition-transform hover:scale-110 md:right-5 md:top-5 md:h-12 md:w-12"
              >
                <span className="absolute inset-0 animate-ping rounded-full bg-white/60 [animation-duration:2s]" />
                <svg width="14" height="14" viewBox="0 0 16 16" fill="none" className="relative">
                  <path d="M5 3L13 8L5 13V3Z" fill="#0B0F0D" />
                </svg>
              </button>

              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent p-4 pt-16 md:p-6 md:pt-24">
                <p className="font-display text-sm font-bold text-white md:text-base">
                  Step 01 of 4
                </p>
                <p className="mt-1 text-xs leading-relaxed text-white/85 md:text-sm">
                  Begin your journey with a consultation where you share your
                  travel preferences, budget, and interests. Whether it&apos;s a
                  relaxing beach getaway, an adventure-packed trip.
                </p>
              </div>
            </TiltCard>
          </div>

          <div>
            <div className="flex flex-col">
              {ACCORDION_ITEMS.map((item, i) => (
                <AccordionItem
                  key={item.title}
                  title={item.title}
                  body={item.body}
                  index={i}
                  isOpen={openIndex === i}
                  isLast={i === ACCORDION_ITEMS.length - 1}
                  onClick={() => setOpenIndex(openIndex === i ? -1 : i)}
                />
              ))}
            </div>
            <MagneticButton
              onClick={handleStartConsultation}
              className="mt-6 w-full justify-center bg-accent-green px-6 py-3 text-sm font-semibold text-text-primary md:hidden"
            >
              Start Free Consultation
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path
                  d="M1 7H13M13 7L8 2M13 7L8 12"
                  stroke="#0B0F0D"
                  strokeWidth="1.3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </MagneticButton>
          </div>
        </div>
      </div>

      {/* YouTube introduction video modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/85 p-3 backdrop-blur-sm md:p-6"
          onClick={() => setModalOpen(false)}
          role="presentation"
        >
          <div
            className="relative w-full max-w-5xl overflow-hidden rounded-2xl bg-black shadow-2xl md:rounded-3xl"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="ORRAVELLE introduction video"
          >
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="absolute right-3 top-3 z-20 flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-2xl leading-none text-black shadow-lg transition-transform hover:scale-105"
              aria-label="Close video"
            >
              ×
            </button>

            <div className="aspect-video w-full bg-black">
              <iframe
                key={INTRO_VIDEO_URL}
                src={INTRO_VIDEO_URL}
                title="ORRAVELLE — Your World. Beautifully Curated."
                className="h-full w-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
              />
            </div>

            <div className="flex flex-col items-center justify-center gap-3 bg-black px-5 py-5 text-center sm:flex-row sm:justify-between sm:px-7">
              <p className="text-sm text-white/80">
                Ready to plan a journey of your own?
              </p>
              <button
                type="button"
                onClick={handleStartConsultation}
                className="shrink-0 rounded-full bg-accent-green px-6 py-3 text-sm font-semibold text-text-primary transition-transform hover:scale-105"
              >
                Plan my journey
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
