"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, ArrowUpRight, Clock, MapPin, MessageCircle, ShieldCheck, Sparkles, Star } from "lucide-react";
import { InstagramIcon } from "@/components/ui/InstagramIcon";
import { StoreMapCard } from "@/components/ui/StoreMapCard";
import { useStore } from "@/lib/store";
import { buildGeneralChatRedirectUrl } from "@/lib/whatsapp";
import { BrushLoader } from "@/components/motion/BrushLoader";
import { Marquee } from "@/components/ui/Marquee";
import { HincLogo } from "@/components/ui/HincLogo";
import { ProductCard } from "@/components/product/ProductCard";
import { CountdownTimer } from "./CountdownTimer";
import { formatINR, getEffectivePricePaise } from "@/lib/utils";

gsap.registerPlugin(ScrollTrigger);

export function HomeClient() {
  const { products, collections, reviews, siteContent, subscribeNewsletter } = useStore();
  const [email, setEmail] = useState("");
  const heroRef = useRef<HTMLElement>(null);
  const wordmarkRef = useRef<HTMLHeadingElement>(null);
  const logoMarkRef = useRef<HTMLDivElement>(null);
  const pinSectionRef = useRef<HTMLElement>(null);
  const pinTrackRef = useRef<HTMLDivElement>(null);
  const dropProgressRef = useRef<HTMLDivElement>(null);

  const publishedProducts = useMemo(
    () => products.filter((p) => p.status === "published"),
    [products]
  );

  const approvedReviews = useMemo(
    () => reviews.filter((r) => r.status === "approved").slice(0, 3),
    [reviews]
  );

  const upcomingDrop = useMemo(
    () => collections.find((c) => c.status === "upcoming") ?? collections[0],
    [collections]
  );

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      // Hero parallax drift
      if (heroRef.current && wordmarkRef.current && logoMarkRef.current) {
        gsap.to(wordmarkRef.current, {
          yPercent: 22,
          opacity: 0.35,
          ease: "none",
          scrollTrigger: {
            trigger: heroRef.current,
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        });
        gsap.to(logoMarkRef.current, {
          yPercent: -18,
          rotate: -6,
          ease: "none",
          scrollTrigger: {
            trigger: heroRef.current,
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        });
      }

      // Desktop horizontal drop scrub using CSS `sticky` (zero DOM reparenting / React-safe!)
      mm.add("(min-width: 1024px)", () => {
        const section = pinSectionRef.current;
        const track = pinTrackRef.current;
        if (!section || !track) return;

        const scrollDistance = () =>
          Math.max(0, track.scrollWidth - window.innerWidth + 96);

        gsap.to(track, {
          x: () => -scrollDistance(),
          ease: "none",
          scrollTrigger: {
            trigger: section,
            start: "top top+=68",
            end: "bottom bottom",
            scrub: 0.75,
            invalidateOnRefresh: true,
          },
        });

        if (dropProgressRef.current) {
          gsap.fromTo(
            dropProgressRef.current,
            { scaleX: 0 },
            {
              scaleX: 1,
              ease: "none",
              scrollTrigger: {
                trigger: section,
                start: "top top+=68",
                end: "bottom bottom",
                scrub: 0.75,
              },
            }
          );
        }
      });
    });

    return () => {
      mm.revert();
      ctx.revert();
    };
  }, [publishedProducts.length]);

  const handleNewsletter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes("@")) return;
    subscribeNewsletter(email.trim());
    setEmail("");
  };

  return (
    <>
      <BrushLoader />

      {/* Marquee directly under navbar matching mockup */}
      <Marquee text={siteContent.announcementBar} />

      {/* HERO SECTION */}
      <section
        ref={heroRef}
        className="relative overflow-hidden border-b border-white/10 bg-[#0A0A0B]"
      >
        {/* Subtle violet ambient glow */}
        <div
          className="pointer-events-none absolute -right-24 top-1/4 h-[420px] w-[420px] rounded-full bg-[#7B1FFF]/20 blur-[120px]"
          aria-hidden="true"
        />

        <div className="mx-auto grid max-w-[1440px] items-center gap-12 px-4 py-14 sm:px-8 sm:py-20 md:grid-cols-12 lg:min-h-[calc(100vh-110px)] lg:py-16">
          {/* Left Typography */}
          <div className="relative z-10 md:col-span-7">
            <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-[#B65CFF]">
              {siteContent.heroEyebrow}
            </p>
            <h1
              ref={wordmarkRef}
              className="font-display mt-3 text-[clamp(5.2rem,20vw,15.5rem)] leading-[0.82] tracking-[-0.02em] text-[#F6F4F8] will-change-transform"
            >
              {siteContent.heroWordmark}
            </h1>
            <p className="font-display mt-2 text-[clamp(2.2rem,6.5vw,5rem)] leading-[0.9] text-[#7B1FFF]">
              {siteContent.heroTagline}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4 sm:mt-10">
              <Link
                href="/shop"
                data-cursor="DROP"
                className="inline-flex h-13 items-center justify-center bg-[#F6F4F8] px-8 text-xs font-extrabold uppercase tracking-[0.2em] text-[#0A0A0B] transition-colors hover:bg-[#7B1FFF] hover:text-white"
              >
                {siteContent.heroCta}
              </Link>
              <Link
                href="/drops"
                className="inline-flex h-13 items-center gap-2 border border-white/20 px-6 text-xs font-semibold uppercase tracking-[0.18em] text-[#F6F4F8] transition-colors hover:border-[#B65CFF] hover:text-[#B65CFF]"
              >
                View Drops
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {/* Instant Trust Proof Strip Above the Fold */}
            <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-white/10 pt-5 text-[11px] uppercase tracking-[0.12em] text-[#8A8A93]">
              <span className="inline-flex items-center gap-1.5 text-[#F6F4F8]/85">
                <MapPin className="h-3 w-3 text-[#B65CFF]" />
                Sector 7, Faridabad
              </span>
              <span className="inline-flex items-center gap-1.5 text-[#F6F4F8]/85">
                <Sparkles className="h-3 w-3 text-[#B65CFF]" />
                Custom Sizing
              </span>
              <span className="inline-flex items-center gap-1.5 text-[#F6F4F8]/85">
                <ShieldCheck className="h-3 w-3 text-[#B65CFF]" />
                7-Day Exchange
              </span>
              <span className="inline-flex items-center gap-1.5 text-[#F6F4F8]/85">
                <MessageCircle className="h-3 w-3 text-[#25D366]" />
                WhatsApp Ordering
              </span>
            </div>
          </div>

          {/* Right Iconic Brush-Stroke H & Geometric Slash */}
          <div
            ref={logoMarkRef}
            className="relative flex items-center justify-center will-change-transform md:col-span-5"
          >
            {/* Geometric slash echo from mockup */}
            <div className="relative flex h-[300px] w-full max-w-[440px] items-center justify-center sm:h-[380px]">
              <div
                className="absolute left-[18%] top-[12%] h-[78%] w-[18%] rotate-[9deg] border border-white/15"
                aria-hidden="true"
              />
              <div
                className="absolute right-[18%] top-[8%] h-[78%] w-[18%] rotate-[9deg] border border-white/15"
                aria-hidden="true"
              />
              <div
                className="absolute h-10 w-[86%] -rotate-[22deg] bg-gradient-to-r from-[#3A0CA3] via-[#7B1FFF] to-[#B65CFF] opacity-90 shadow-[0_0_52px_rgba(123,31,255,0.45)]"
                aria-hidden="true"
              />
              <div className="relative z-10 -rotate-3 border border-white/15 bg-[#F6F4F8] p-3 shadow-[0_30px_90px_rgba(0,0,0,0.65)] sm:p-4">
                <HincLogo variant="paper" size={180} className="h-36 w-36 sm:h-48 sm:w-48" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* STICKY HORIZONTAL SCROLL — DROP 01 SHOWCASE (React 19 safe, zero pin-spacer) */}
      <section
        ref={pinSectionRef}
        className="border-b border-white/10 bg-[#0A0A0B] py-16 lg:h-[230vh] lg:py-0"
      >
        <div className="lg:sticky lg:top-[68px] lg:flex lg:h-[calc(100vh-68px)] lg:flex-col lg:justify-center lg:overflow-hidden">
          <div className="mx-auto mb-8 flex w-full max-w-[1440px] items-end justify-between px-4 sm:px-8">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#B65CFF]">
                Scroll to explore · Numbered small batch
              </p>
              <h2 className="font-display mt-2 text-4xl text-[#F6F4F8] sm:text-6xl">
                THE DROP
              </h2>
            </div>
            <Link
              href="/shop"
              className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.18em] text-[#B65CFF] transition-colors hover:text-white"
            >
              View All <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div
            ref={pinTrackRef}
            className="flex gap-5 overflow-x-auto px-4 pb-4 will-change-transform sm:px-8 lg:w-max lg:overflow-visible lg:pb-0"
          >
            {publishedProducts.map((product, index) => (
              <Link
                key={product.id}
                href={`/product/${product.slug}`}
                data-cursor="OPEN"
                className="group relative flex w-[78vw] max-w-[380px] shrink-0 flex-col border border-white/10 bg-[#121216] transition-colors hover:border-[#7B1FFF] sm:w-[340px] lg:w-[360px]"
              >
                <div className="relative aspect-[4/5] w-full overflow-hidden">
                  <img
                    src={product.images[0]?.url}
                    alt={product.name}
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0A0A0B]/90 via-transparent to-transparent" />
                  <span className="absolute left-3 top-3 font-mono text-[10px] font-bold tracking-[0.2em] text-white/70">
                    0{index + 1} / 0{publishedProducts.length}
                  </span>
                  {product.badge && (
                    <span className="absolute bottom-3 left-3 bg-[#7B1FFF] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-white">
                      {product.badge}
                    </span>
                  )}
                </div>
                <div className="flex items-center justify-between p-4">
                  <div>
                    <h3 className="text-sm font-bold text-[#F6F4F8] group-hover:text-[#B65CFF]">
                      {product.name}
                    </h3>
                    <p className="text-[11px] uppercase tracking-[0.12em] text-[#8A8A93]">
                      {product.category}
                    </p>
                  </div>
                  <span className="text-sm font-bold text-[#F6F4F8]">
                    {formatINR(getEffectivePricePaise(product))}
                  </span>
                </div>
              </Link>
            ))}
          </div>

          {/* Desktop Horizontal Scrub Progress Rail */}
          <div className="mx-auto mt-7 hidden w-full max-w-[1440px] px-8 lg:block">
            <div className="h-[2px] w-full overflow-hidden bg-white/10">
              <div
                ref={dropProgressRef}
                className="h-full origin-left bg-gradient-to-r from-[#3A0CA3] via-[#7B1FFF] to-[#B65CFF]"
                style={{ transform: "scaleX(0)" }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* PAPER-WHITE CONTRAST SECTION — BRAND STORY & PHYSICAL BRUSH LOGO */}
      <section className="border-b border-black/10 bg-[#F6F4F8] py-20 text-[#0A0A0B] sm:py-28">
        <div className="mx-auto grid max-w-[1440px] items-center gap-12 px-4 sm:px-8 lg:grid-cols-12">
          <div className="flex flex-col items-center justify-center lg:col-span-5">
            <HincLogo variant="paper" size={320} className="w-60 sm:w-80" />
            <p className="mt-4 text-[10px] font-bold uppercase tracking-[0.3em] text-[#3A0CA3]">
              Sector 7, Faridabad · Customization Available
            </p>
          </div>
          <div className="lg:col-span-7">
            <p className="text-[11px] font-bold uppercase tracking-[0.26em] text-[#7B1FFF]">
              Why HINC Exists
            </p>
            <h2 className="font-display mt-3 text-[clamp(3rem,7vw,5.6rem)] leading-[0.88] text-[#0A0A0B]">
              ONE MARK. ZERO NOISE.
            </h2>
            <p className="mt-6 max-w-[60ch] text-base leading-relaxed text-[#0A0A0B]/78 sm:text-lg">
              Two raw black strokes crossed with electric violet. Everything we make—from 480 GSM enzyme-washed hoodies to sculpted runner soles—is built like a gallery piece for the street. Quiet framing. Unmistakable energy.
            </p>
            <div className="mt-8 grid max-w-xl grid-cols-3 gap-6 border-t border-black/15 pt-7">
              <div>
                <p className="font-display text-3xl text-[#0A0A0B] sm:text-4xl">480</p>
                <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.16em] text-[#8A8A93]">
                  GSM Fleece
                </p>
              </div>
              <div>
                <p className="font-display text-3xl text-[#7B1FFF] sm:text-4xl">01</p>
                <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.16em] text-[#8A8A93]">
                  Current Drop
                </p>
              </div>
              <div>
                <p className="font-display text-3xl text-[#0A0A0B] sm:text-4xl">LTD</p>
                <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.16em] text-[#8A8A93]">
                  Never Restocked
                </p>
              </div>
            </div>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                href="/about"
                className="inline-flex h-12 items-center gap-2 bg-[#0A0A0B] px-7 text-xs font-bold uppercase tracking-[0.18em] text-[#F6F4F8] transition-colors hover:bg-[#7B1FFF]"
              >
                Our Story <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/journal"
                className="inline-flex h-12 items-center border border-black/20 px-7 text-xs font-bold uppercase tracking-[0.18em] text-[#0A0A0B] transition-colors hover:border-[#7B1FFF] hover:text-[#7B1FFF]"
              >
                Read Journal
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* SHOP BY CATEGORY — 1-Tap Instagram Navigation */}
      <section className="border-b border-white/10 bg-[#0A0A0B] py-16 sm:py-20">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8">
          <div className="mb-8 flex items-end justify-between">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#B65CFF]">
                Jump Straight In
              </p>
              <h2 className="font-display mt-2 text-4xl text-[#F6F4F8] sm:text-5xl">
                SHOP BY CATEGORY
              </h2>
            </div>
            <Link
              href="/shop"
              className="text-xs font-bold uppercase tracking-[0.16em] text-[#8A8A93] hover:text-white"
            >
              All ({publishedProducts.length}) →
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {[
              { name: "Hoodies", tag: "480 GSM Fleece", img: "/images/product-heavy-hoodie.jpg" },
              { name: "Tees", tag: "280 GSM Oversized", img: "/images/product-oversized-tee.jpg" },
              { name: "Cargos", tag: "Articulated Utility", img: "/images/product-cargo-pants.jpg" },
              { name: "Sneakers", tag: "Sculpted Footwear", img: "/images/product-runner-sneaker.jpg" },
            ].map((cat) => {
              const count = publishedProducts.filter((p) => p.category === cat.name).length;
              return (
                <Link
                  key={cat.name}
                  href={`/shop?category=${encodeURIComponent(cat.name)}`}
                  data-cursor="BROWSE"
                  className="group relative aspect-[4/5] overflow-hidden border border-white/10 bg-[#121216] transition-colors hover:border-[#7B1FFF]"
                >
                  <img
                    src={cat.img}
                    alt={cat.name}
                    className="h-full w-full object-cover opacity-80 transition-transform duration-700 ease-out group-hover:scale-105 group-hover:opacity-100"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0B] via-[#0A0A0B]/35 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-4 sm:p-5">
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#B65CFF]">
                        {cat.tag}
                      </p>
                      <h3 className="font-display mt-1 text-3xl leading-none text-white sm:text-4xl">
                        {cat.name}
                      </h3>
                    </div>
                    <span className="border border-white/20 bg-[#0A0A0B]/80 px-2 py-1 font-mono text-[10px] text-white/90">
                      {count}
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* FULL PRODUCT GRID */}
      <section className="border-b border-white/10 bg-[#0A0A0B] py-20">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8">
          <div className="mb-10 flex items-end justify-between">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#B65CFF]">
                Curated Catalog
              </p>
              <h2 className="font-display mt-2 text-4xl text-[#F6F4F8] sm:text-5xl">
                NEW ARRIVALS
              </h2>
            </div>
            <Link
              href="/shop"
              className="text-xs font-bold uppercase tracking-[0.16em] text-[#B65CFF] hover:text-white"
            >
              Shop All →
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {publishedProducts.slice(0, 4).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* UPCOMING DROP COUNTDOWN */}
      {upcomingDrop && (
        <section className="relative overflow-hidden border-b border-white/10 bg-[#0A0A0B]">
          <img
            src={upcomingDrop.bannerUrl}
            alt={upcomingDrop.title}
            className="absolute inset-0 h-full w-full object-cover opacity-35"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0A0A0B] via-[#0A0A0B]/80 to-[#3A0CA3]/45" />
          <div className="relative mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-10 px-4 py-20 sm:px-8 lg:flex-row lg:items-center lg:py-24">
            <div className="max-w-xl">
              <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-[#B65CFF]">
                {upcomingDrop.subtitle}
              </p>
              <h2 className="font-display mt-2 text-[clamp(2.8rem,6vw,5rem)] leading-[0.88] text-white">
                {upcomingDrop.title}
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#F6F4F8]/80">
                {upcomingDrop.description}
              </p>
            </div>
            <div className="flex flex-col items-start gap-6">
              <CountdownTimer targetIso={upcomingDrop.launchAt} />
              <Link
                href="/drops"
                className="inline-flex h-12 items-center gap-2 bg-[#7B1FFF] px-7 text-xs font-bold uppercase tracking-[0.18em] text-white transition-colors hover:bg-[#B65CFF]"
              >
                Get Early Access <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* REVIEW HIGHLIGHTS */}
      <section className="border-b border-white/10 bg-[#0A0A0B] py-20">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8">
          <div className="mb-10 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#B65CFF]">
                Verified Buyers
              </p>
              <h2 className="font-display mt-2 text-4xl text-[#F6F4F8] sm:text-5xl">
                WORN IN THE WILD
              </h2>
            </div>
            <p className="text-xs uppercase tracking-[0.14em] text-[#8A8A93]">
              4.9 / 5 Average Rating · Drop 01
            </p>
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            {approvedReviews.map((rev) => (
              <div
                key={rev.id}
                className="flex flex-col justify-between border border-white/10 bg-[#121216] p-6"
              >
                <div>
                  <div className="flex items-center gap-1 text-[#B65CFF]">
                    {Array.from({ length: rev.rating }).map((_, i) => (
                      <Star key={i} className="h-3.5 w-3.5 fill-current" />
                    ))}
                  </div>
                  <h3 className="mt-4 text-base font-bold text-[#F6F4F8]">{rev.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#8A8A93]">
                    &ldquo;{rev.body}&rdquo;
                  </p>
                </div>
                <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4 text-xs">
                  <span className="font-semibold text-[#F6F4F8]">{rev.customerName}</span>
                  <span className="uppercase tracking-[0.12em] text-[#B65CFF]">
                    {rev.productName}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* INSTAGRAM FEED */}
      <section className="border-b border-white/10 bg-[#0A0A0B] py-20">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#B65CFF]">
                <InstagramIcon className="h-3.5 w-3.5" /> {siteContent.instagramHandle}
              </p>
              <h2 className="font-display mt-2 text-4xl text-[#F6F4F8] sm:text-5xl">
                TAGGED ON IG
              </h2>
            </div>
            <a
              href="https://www.instagram.com/hincforareason/"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.16em] text-white hover:text-[#B65CFF]"
            >
              Follow @hincforareason <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {[
              "/images/editorial-lookbook-1.jpg",
              "/images/product-heavy-hoodie-back.jpg",
              "/images/editorial-lookbook-2.jpg",
              "/images/editorial-studio.jpg",
            ].map((src, i) => (
              <a
                key={i}
                href="https://www.instagram.com/hincforareason/"
                target="_blank"
                rel="noreferrer"
                data-cursor="IG"
                className="group relative aspect-square overflow-hidden border border-white/10 bg-[#121216]"
              >
                <img
                  src={src}
                  alt={`HINC Instagram editorial ${i + 1}`}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 flex items-end bg-gradient-to-t from-black/70 via-transparent to-transparent p-3 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                  <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-white">
                    Shop the look →
                  </span>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* VISIT US AT THE STORE — LOCATION & LIVE MAP */}
      <section className="border-b border-white/10 bg-[#0A0A0B] py-20">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8">
          <div className="grid gap-8 overflow-hidden border border-white/10 bg-[#121216] lg:grid-cols-12">
            {/* Store Details */}
            <div className="flex flex-col justify-between p-6 sm:p-10 lg:col-span-5">
              <div>
                <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.24em] text-[#B65CFF]">
                  <MapPin className="h-3.5 w-3.5" /> Visit Us At The Store
                </p>
                <h2 className="font-display mt-3 text-4xl leading-[0.9] text-[#F6F4F8] sm:text-5xl">
                  {siteContent.shopName}
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-[#F6F4F8]/80">
                  {siteContent.shopAddress}
                </p>
                <p className="mt-3 flex items-center gap-2 text-xs text-[#8A8A93]">
                  <Clock className="h-3.5 w-3.5 text-[#B65CFF]" />
                  {siteContent.shopHours}
                </p>
                <p className="mt-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#B65CFF]">
                  Trending Menswear · Customization Available
                </p>
              </div>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <a
                  href={siteContent.googleMapsUrl || "https://maps.app.goo.gl/SKRALbt2soM4oG1p7"}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor="MAPS"
                  className="inline-flex h-12 flex-1 items-center justify-center gap-2 bg-[#F6F4F8] px-5 text-xs font-extrabold uppercase tracking-[0.16em] text-[#0A0A0B] transition-colors hover:bg-[#7B1FFF] hover:text-white"
                >
                  <MapPin className="h-3.5 w-3.5" /> Get Directions <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
                <a
                  href={buildGeneralChatRedirectUrl("visiting the store")}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-12 flex-1 items-center justify-center gap-2 bg-[#25D366] px-5 text-xs font-extrabold uppercase tracking-[0.16em] text-[#0A0A0B] transition-colors hover:bg-[#2ee872]"
                >
                  <MessageCircle className="h-4 w-4" /> WhatsApp
                </a>
              </div>
            </div>

            {/* Custom Zero-Error Store Pin Card */}
            <div className="relative border-t border-white/10 lg:col-span-7 lg:border-l lg:border-t-0">
              <StoreMapCard
                shopName={siteContent.shopName}
                shopCity={siteContent.shopCity}
                shopAddress={siteContent.shopAddress}
                googleMapsUrl={siteContent.googleMapsUrl}
              />
            </div>
          </div>
        </div>
      </section>

      {/* NEWSLETTER BANNER */}
      <section className="bg-gradient-to-r from-[#121216] via-[#1C0B3A] to-[#0A0A0B] py-16 sm:py-20">
        <div className="mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-8 px-4 sm:px-8 lg:flex-row lg:items-center">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.26em] text-[#B65CFF]">
              Private Access
            </p>
            <h2 className="font-display mt-2 text-4xl text-white sm:text-5xl">
              GET FIRST SHOT AT DROP 02
            </h2>
            <p className="mt-2 max-w-md text-sm text-white/75">
              One SMS/email right before launch. No spam—just early access and secret restock codes.
            </p>
          </div>
          <form onSubmit={handleNewsletter} className="flex w-full max-w-md flex-col gap-3 sm:flex-row">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              className="h-12 flex-1 border border-white/20 bg-[#0A0A0B]/90 px-4 text-sm text-white placeholder:text-[#8A8A93] focus:border-[#B65CFF] focus:outline-none"
            />
            <button
              type="submit"
              className="h-12 shrink-0 bg-[#7B1FFF] px-7 text-xs font-bold uppercase tracking-[0.2em] text-white transition-colors hover:bg-[#B65CFF]"
            >
              Join List
            </button>
          </form>
        </div>
      </section>
    </>
  );
}
