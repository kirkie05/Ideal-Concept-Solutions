import React from "react";
import Link from "next/link";
import { LearningListModule } from "@/components/forms/LearningListModule";
import {
  RevealBlock,
  StaggerGroup,
  StaggerItem,
} from "@/components/motion/RevealBlock";
import { ScrollParallax, ScrollRule } from "@/components/motion/ScrollEffects";

interface SiteFooterProps {
  showLearningList?: boolean;
}

export function SiteFooter({ showLearningList = true }: SiteFooterProps) {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="relative z-10 border-t border-white/[0.08] bg-[#06080b] overflow-hidden">
      <div className="ics-container">
        {showLearningList && (
          <RevealBlock>
            <LearningListModule source="footer-learning-list" />
          </RevealBlock>
        )}

        <ScrollRule accent />

        {/* Main 4-Column Footer Matrix */}
        <StaggerGroup
          stagger={0.09}
          className="py-16 lg:py-20 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12"
        >
          {/* Col 1: Brand & Address */}
          <StaggerItem className="space-y-5">
            <p className="mono-kicker text-[#38e8ff]">IDEAL CONCEPT SOLUTIONS</p>
            <p className="font-display font-bold text-xl text-[#f3f5f8] leading-snug">
              Transforming Live Sound. Developing People. Advancing Excellence.
            </p>
            <p className="text-sm text-[#9aa7ba] leading-relaxed">
              Professional audio engineering, audiovisual integration and
              practical education from Lagos, Nigeria.
            </p>
            <div className="pt-2 space-y-1.5 text-sm text-[#9aa7ba]">
              <p className="mono-kicker text-[10px] text-[#6c7a8e] mb-2">
                VISIT / CONTACT
              </p>
              <p>8 Atunwa Street, off Unity Road, Ikeja, Lagos, Nigeria</p>
              <p>
                <a
                  href="tel:+2348034398177"
                  className="hover:text-[#38e8ff] transition-colors"
                >
                  +234 803 439 8177
                </a>{" "}
                ·{" "}
                <a
                  href="tel:+2348188752164"
                  className="hover:text-[#38e8ff] transition-colors"
                >
                  +234 818 875 2164
                </a>
              </p>
              <p className="pt-1">
                <a
                  href="mailto:idealconceptsolutions@gmail.com"
                  className="inline-block bg-[#38e8ff] px-2 py-0.5 font-mono text-xs font-bold text-[#05070a] hover:bg-[#70f0ff] transition-colors"
                >
                  idealconceptsolutions@gmail.com
                </a>
              </p>
            </div>
          </StaggerItem>

          {/* Col 2: Explore */}
          <StaggerItem className="space-y-4">
            <p className="mono-kicker text-[#6c7a8e]">[EXPLORE]</p>
            <ul className="space-y-3 font-display font-bold text-xl text-[#f3f5f8]">
              {[
                { label: "About Us", href: "/about" },
                { label: "David Joshua Owulo", href: "/about/david-joshua-owulo" },
                { label: "Services", href: "/services" },
                { label: "Projects", href: "/projects" },
                { label: "Contact", href: "/contact" },
              ].map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="hover:text-[#38e8ff] transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </StaggerItem>

          {/* Col 3: Learn */}
          <StaggerItem className="space-y-4">
            <p className="mono-kicker text-[#6c7a8e]">[LEARN]</p>
            <ul className="space-y-3 font-display font-bold text-xl text-[#f3f5f8]">
              {[
                { label: "Studio Grade 1", href: "/studio-grade-1" },
                { label: "Store", href: "/store" },
                { label: "Training", href: "/training" },
                { label: "Insights", href: "/insights" },
                { label: "Events", href: "/events" },
              ].map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="hover:text-[#38e8ff] transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </StaggerItem>

          {/* Col 4: Connect & Information */}
          <StaggerItem className="space-y-8">
            <div className="space-y-4">
              <p className="mono-kicker text-[#6c7a8e]">[CONNECT]</p>
              <ul className="space-y-2.5 font-mono text-xs uppercase tracking-wider text-[#9aa7ba]">
                <li>
                  <Link
                    href="/partnerships"
                    className="hover:text-[#38e8ff] transition-colors"
                  >
                    1.0 / Partnerships
                  </Link>
                </li>
                <li>
                  <a
                    href="https://instagram.com/idealconceptsolutions"
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-[#38e8ff] transition-colors"
                  >
                    1.1 / Instagram (@idealconceptsolutions)
                  </a>
                </li>
                <li>
                  <a
                    href="https://wa.me/2348034398177"
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-[#38e8ff] transition-colors"
                  >
                    1.2 / WhatsApp Direct
                  </a>
                </li>
              </ul>
            </div>

            <div className="space-y-4">
              <p className="mono-kicker text-[#6c7a8e]">[INFORMATION]</p>
              <ul className="space-y-2.5 font-mono text-xs uppercase tracking-wider text-[#9aa7ba]">
                <li>
                  <Link
                    href="/privacy"
                    className="hover:text-[#38e8ff] transition-colors"
                  >
                    2.0 / Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link
                    href="/terms"
                    className="hover:text-[#38e8ff] transition-colors"
                  >
                    2.1 / Terms of Use
                  </Link>
                </li>
                <li>
                  <Link
                    href="/purchase-terms"
                    className="hover:text-[#38e8ff] transition-colors"
                  >
                    2.2 / Purchase Terms
                  </Link>
                </li>
                <li>
                  <Link
                    href="/admin/sign-in"
                    className="hover:text-[#38e8ff] transition-colors"
                  >
                    2.3 / Staff Workspace
                  </Link>
                </li>
              </ul>
            </div>
          </StaggerItem>
        </StaggerGroup>

        <ScrollRule />

        {/* Bottom Giant Editorial Wordmark (Kyma Signature with Scroll Parallax) */}
        <div className="pt-8 pb-6 flex flex-col gap-6">
          <RevealBlock y={20}>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 font-mono text-[11px] text-[#6c7a8e]">
              <p>© {currentYear} Ideal Concept Solutions. All rights reserved.</p>
              <p>AUDIO · SYSTEMS · EDUCATION · LAGOS, NIGERIA</p>
            </div>
          </RevealBlock>

          <ScrollParallax offset={22}>
            <div
              aria-hidden="true"
              className="select-none overflow-hidden font-display font-extrabold tracking-[-0.06em] leading-[0.82] text-[clamp(3.6rem,13.5vw,13rem)] text-white/[0.06]"
            >
              IDEAL CONCEPT
            </div>
          </ScrollParallax>
        </div>
      </div>
    </footer>
  );
}
