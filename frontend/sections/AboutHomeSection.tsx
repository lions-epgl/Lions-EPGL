"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { ScrollSlideIn } from "@/frontend/components/ScrollSlideIn";
import type { CompanyProfileDTO, TeamMemberDTO } from "@/types";

export function AboutHomeSection({
  profile,
  team,
}: {
  profile: CompanyProfileDTO;
  team: TeamMemberDTO[];
}) {
  const sliderRef = useRef<HTMLDivElement>(null);
  const pausedRef = useRef(false);
  const resumeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const el = sliderRef.current;
    if (!el || team.length === 0) return;

    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    let rafId = 0;
    let carry = 0;

    const tick = () => {
      if (!pausedRef.current && el.scrollWidth > el.clientWidth) {
        const half = el.scrollWidth / 2;
        carry += 0.6;
        if (carry >= 1) {
          const step = Math.floor(carry);
          carry -= step;
          el.scrollLeft += step;
        }
        if (el.scrollLeft >= half) {
          el.scrollLeft -= half;
        }
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
    };
  }, [team.length]);

  function pauseTemporarily(ms = 900) {
    pausedRef.current = true;
    if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
    resumeTimerRef.current = setTimeout(() => {
      pausedRef.current = false;
    }, ms);
  }

  function handleSliderScroll() {
    const el = sliderRef.current;
    if (!el) return;
    const half = el.scrollWidth / 2;
    if (half <= 0) return;
    if (el.scrollLeft >= half) {
      el.scrollLeft -= half;
    }
  }

  function scrollTeam(direction: "left" | "right") {
    const el = sliderRef.current;
    if (!el) return;
    pauseTemporarily(900);
    const half = el.scrollWidth / 2;
    if (direction === "left" && el.scrollLeft <= 240 && half > 0) {
      el.scrollLeft += half;
    }
    const delta = direction === "left" ? -240 : 240;
    el.scrollBy({ left: delta, behavior: "smooth" });
  }

  return (
    <section className="py-14 sm:py-16 bg-white overflow-x-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* About Company Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <ScrollSlideIn direction="left" className="lg:col-span-5">
            <div className="relative rounded-2xl overflow-hidden border border-slate-200 shadow-md bg-slate-50 aspect-[4/3]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={profile.homeImageUrl || "/images/company-about.svg"}
                alt={profile.companyName}
                className="h-full w-full object-cover"
              />
              <div className="absolute bottom-3 left-3 rounded-xl bg-emerald-800/95 px-3.5 py-2 text-xs font-bold text-white shadow-sm">
                Certified Electro-Mechanical Engineering
              </div>
            </div>
          </ScrollSlideIn>

          <ScrollSlideIn direction="right" delayMs={100} className="lg:col-span-7 space-y-4">
            <span className="inline-block rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-bold uppercase tracking-wider text-emerald-800">
              About Our Company
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 leading-snug">
              {profile.companyName}
            </h2>
            <p className="text-base font-semibold text-emerald-800">
              {profile.shortIntro}
            </p>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              {profile.homeDescription}
            </p>
            <div className="pt-2">
              <Link
                href="/about"
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-bold text-white hover:bg-emerald-800 transition-colors"
              >
                <span>Read More About Us</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </ScrollSlideIn>
        </div>

        {/* Team Member Horizontal Slider */}
        {team.length > 0 && (
          <ScrollSlideIn direction="left" delayMs={120} className="space-y-4 pt-4 border-t border-slate-100">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-lg sm:text-xl font-bold text-slate-900">
                  Our Engineering &amp; Leadership Team
                </h3>
                <p className="text-xs sm:text-sm text-slate-500">
                  Dedicated specialists powering safe mobility and clean energy.
                </p>
              </div>
              <Link
                href="/team"
                className="text-xs font-bold text-emerald-700 hover:underline shrink-0"
              >
                View Full Team &rarr;
              </Link>
            </div>

            <div
              className="relative rounded-2xl bg-slate-50 border border-slate-200/80 py-5 px-2 sm:px-4"
              onMouseEnter={() => {
                pausedRef.current = true;
              }}
              onMouseLeave={() => {
                pausedRef.current = false;
              }}
            >
              <button
                type="button"
                onClick={() => scrollTeam("left")}
                aria-label="Scroll team left"
                className="absolute left-2 top-1/2 -translate-y-1/2 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white/95 text-slate-700 shadow-md hover:bg-emerald-700 hover:text-white hover:border-emerald-700 transition-colors"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => scrollTeam("right")}
                aria-label="Scroll team right"
                className="absolute right-2 top-1/2 -translate-y-1/2 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white/95 text-slate-700 shadow-md hover:bg-emerald-700 hover:text-white hover:border-emerald-700 transition-colors"
              >
                <ChevronRight className="h-4 w-4" />
              </button>

              <div
                ref={sliderRef}
                onScroll={handleSliderScroll}
                onTouchStart={() => {
                  pausedRef.current = true;
                }}
                onTouchEnd={() => pauseTemporarily(1000)}
                className="flex gap-4 overflow-x-auto no-scrollbar touch-pan-x px-8 sm:px-10"
              >
                {[...team, ...team].map((member, idx) => (
                  <div
                    key={`${member._id}-${idx}`}
                    className="w-56 shrink-0 rounded-2xl bg-white border border-slate-200 p-4 text-center shadow-xs hover:border-emerald-500 transition-colors"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={member.profileImageUrl}
                      alt={member.fullName}
                      loading="lazy"
                      className="mx-auto h-20 w-20 rounded-full object-cover border-2 border-emerald-100"
                    />
                    <h4 className="mt-3 text-sm font-bold text-slate-900 truncate">
                      {member.fullName}
                    </h4>
                    <p className="mt-0.5 text-xs font-medium text-emerald-700 line-clamp-2">
                      {member.designation}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </ScrollSlideIn>
        )}
      </div>
    </section>
  );
}
