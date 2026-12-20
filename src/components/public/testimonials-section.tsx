"use client";

import React, { useRef } from "react";
import { Star, MessageSquareQuote } from "lucide-react";
import { TestimonialData } from "@/lib/dummy-data";
import { useTranslation } from "@/lib/i18n";
import { OSWindow } from "@/components/public/os/os-window";
import { ShareButton } from "@/components/public/share-button";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

interface TestimonialsSectionProps {
  testimonials: TestimonialData[];
  /** Bila true, terapkan layout rapat & proporsional untuk tampilan di dalam window desktop. */
  compact?: boolean;
}

export function TestimonialsSection({ testimonials: propTestimonials, compact = false }: TestimonialsSectionProps) {
  const { t, language } = useTranslation();
  const containerRef = useRef<HTMLElement>(null);
  // Tanpa fallback dummy: tanpa testimoni, tampil empty state jujur
  const testimonials = ((propTestimonials && Array.isArray(propTestimonials)) ? propTestimonials : []).filter(
    (item) => item.published !== false
  );

  useGSAP(
    () => {
      gsap.from(".sigit-testi-card", {
        scrollTrigger: {
          trigger: containerRef.current,
          start: "top 80%",
          toggleActions: "play none none none",
        },
        opacity: 0,
        y: 40,
        stagger: 0.12,
        duration: 0.85,
        ease: "power3.out",
        clearProps: "all",
      });
    },
    { scope: containerRef }
  );

  return (
    <section
      ref={containerRef}
      id="testimoni"
      className={`relative scroll-mt-14 ${compact ? "py-2 sm:py-4" : "py-8 md:py-14"}`}
    >
      <div className="max-w-7xl mx-auto px-2 sm:px-4">
        {/* Section Heading */}
        <div className={`flex flex-col sm:flex-row sm:items-end justify-between gap-4 ${compact ? "mb-3 sm:mb-4" : "mb-8"}`}>
          <div>
            <div className="flex items-center gap-2 mb-2 font-pixel text-xs text-[var(--vt-blue)]">
              <span className="h-2 w-2 rounded-full bg-[var(--vt-blue)] animate-pulse" />
              <span>{t.testi_badge}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold font-display tracking-tight text-[var(--vt-ink)]">
              {t.testi_title}
            </h2>
            <p className="text-xs sm:text-sm font-mono text-[var(--vt-ink)] font-medium mt-1 max-w-2xl">
              {t.testi_subtitle}
            </p>
          </div>

          <div className="shrink-0">
            <ShareButton
              title={language === "en" ? "Client Testimonials & Reviews: Sigit Adi Irianto" : "Testimoni & Ulasan Klien: Sigit Adi Irianto"}
              url="/testimoni"
              summary={
                language === "en"
                  ? "Authentic reviews and testimonials from clients and collaborators regarding satisfaction with web development, code quality, and professional communication."
                  : "Ulasan autentik dan umpan balik dari klien serta kolaborator mengenai kepuasan kerja sama pengembangan sistem web, kualitas kode, dan komunikasi profesional."
              }
              badge={language === "en" ? "REVIEWS" : "TESTIMONI"}
              thumbnailUrl={`/api/og?section=testimoni${language === "en" ? "&lang=en" : ""}`}
              buttonText={language === "en" ? "Share Reviews" : "Bagikan Testimoni"}
              className="vt-btn vt-btn-chrome text-xs font-mono font-bold"
            />
          </div>
        </div>

        {/* Testimonials Grid */}
        {testimonials.length === 0 ? (
          <div className="text-center py-10 vt-card-inset bg-[var(--vt-card)] rounded-xs border border-dashed border-border font-mono text-xs">
            <MessageSquareQuote className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
            <p className="font-bold text-sm text-[var(--vt-ink)]">{t.testimonials_empty}</p>
          </div>
        ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
          {testimonials.map((testi, index) => {
            const role = (language === "en" && testi.clientRoleEn) ? testi.clientRoleEn : testi.clientRole;
            const content = (language === "en" && testi.contentEn) ? testi.contentEn : testi.content;

            return (
              <div key={testi.id} className="sigit-testi-card flex flex-col h-full">
                <OSWindow
                  title={`Feedback_Log_0${index + 1}.txt`}
                  icon={<MessageSquareQuote className="h-3 w-3 text-[#ffd400]" />}
                  statusText={`Verified Client Rating: ${testi.rating}/5.0`}
                  className="h-full flex-1"
                  bodyClassName="flex flex-col justify-between h-full space-y-4 p-3 sm:p-4"
                >
                  {/* Rating Stars */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1 text-[#b45309] dark:text-[#ffd400]">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`h-4 w-4 ${
                            i < testi.rating ? "fill-[#b45309] dark:fill-[#ffd400]" : "text-muted opacity-30"
                          }`}
                        />
                      ))}
                    </div>
                    <span className="font-pixel text-[11px] bg-[var(--vt-blue)] text-white px-2.5 py-0.5 font-bold">
                      {language === "en" ? "VERIFIED 100%" : "TERVERIFIKASI 100%"}
                    </span>
                  </div>

                  {/* Testimonial Quote in Sunken Box */}
                  <div className="vt-card-inset p-3.5 bg-card text-[var(--vt-ink)] font-mono text-xs sm:text-sm leading-relaxed italic border-l-4 border-l-[var(--vt-pink)] font-semibold">
                    &ldquo;{content}&rdquo;
                  </div>

                  {/* Client Info */}
                  <div className="flex items-center gap-3 pt-2 border-t border-border/80">
                    <div className="relative w-10 h-10 rounded-xs vt-raised p-0.5 shrink-0 bg-[var(--vt-chrome)] overflow-hidden flex items-center justify-center">
                      <div className="w-full h-full flex items-center justify-center font-mono font-bold text-xs bg-[var(--vt-blue)] text-white select-none">
                        {testi.clientName.charAt(0)}
                      </div>
                      {testi.avatarUrl ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={testi.avatarUrl ? (testi.avatarUrl.includes("images.unsplash.com") ? `${testi.avatarUrl.split("?")[0]}?w=120&q=75&auto=format&fit=crop` : testi.avatarUrl) : ""}
                          alt={testi.clientName}
                          loading="lazy"
                          decoding="async"
                          width={40}
                          height={40}
                          className="absolute inset-0 w-full h-full object-cover rounded-xs"
                          onError={(e) => {
                            e.currentTarget.style.display = "none";
                          }}
                        />
                      ) : null}
                    </div>
                    {/* min-w-0 + flex-1 agar teks bisa wrap di ruang sempit.
                        Sebelumnya memakai truncate → nama panjang (mis.
                        "Budi Santoso Pratama") terpotong di ponsel. */}
                    <div className="min-w-0 flex-1">
                      <p className="font-mono text-base sm:text-lg font-bold text-[var(--vt-ink)] break-words leading-snug">
                        {testi.clientName}
                      </p>
                      <p className="font-mono text-xs font-bold text-[var(--vt-ink-soft)] break-words leading-snug">
                        {role}
                      </p>
                    </div>
                  </div>
                </OSWindow>
              </div>
            );
          })}
        </div>
        )}
      </div>
    </section>
  );
}
