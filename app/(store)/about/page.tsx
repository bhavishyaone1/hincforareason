import Link from "next/link";
import { ArrowUpRight, Lock, MapPin } from "lucide-react";
import { HincLogo } from "@/components/ui/HincLogo";

export default function AboutPage() {
  return (
    <div>
      <section className="border-b border-black/10 bg-[#F6F4F8] py-20 text-[#0A0A0B]">
        <div className="mx-auto grid max-w-[1440px] items-center gap-12 px-4 sm:px-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="text-[11px] font-bold uppercase tracking-[0.26em] text-[#7B1FFF]">
              About @hincforareason · Sector 7, Faridabad
            </p>
            <h1 className="font-display mt-3 text-[clamp(3.5rem,9vw,7.5rem)] leading-[0.86]">
              BUILT LIKE A GALLERY WALL
            </h1>
            <p className="mt-6 max-w-[58ch] text-base leading-relaxed text-[#0A0A0B]/80 sm:text-lg">
              Trending menswear, heavyweight streetwear, and sculpted footwear from <strong>Sector 7, Faridabad</strong>. Every drop carries our physical ink-and-violet mark, with <strong>custom sizing and personalization available</strong> directly over WhatsApp.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/contact"
                className="inline-flex h-12 items-center gap-2 bg-[#0A0A0B] px-6 text-xs font-bold uppercase tracking-[0.16em] text-white hover:bg-[#7B1FFF]"
              >
                <MapPin className="h-3.5 w-3.5" /> Visit Faridabad Store
              </Link>
              <a
                href="https://maps.app.goo.gl/SKRALbt2soM4oG1p7"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-12 items-center gap-1.5 border border-black/25 px-6 text-xs font-bold uppercase tracking-[0.16em] text-[#0A0A0B] hover:border-[#7B1FFF] hover:text-[#7B1FFF]"
              >
                Google Maps <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
          <div className="flex justify-center lg:col-span-5">
            <HincLogo variant="paper" size={300} className="w-60 sm:w-72" />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-4 py-16 sm:px-8">
        <div className="grid gap-8 md:grid-cols-3">
          {[
            { n: "01", title: "TRENDING MENSWEAR", body: "Heavyweight 480 GSM brushed fleece, 280 GSM pigment-washed jersey, articulated cargos, and sculpted footwear." },
            { n: "02", title: "CUSTOMIZATION AVAILABLE", body: "Looking for a specific fit, print placement, or custom batch? Message us directly on WhatsApp and we'll craft it." },
            { n: "03", title: "DIRECT & PERSONAL", body: "Every order is confirmed 1-on-1 over WhatsApp—no automated payment gateways, real humans answering fast." },
          ].map((item) => (
            <div key={item.n} className="border border-white/10 bg-[#121216] p-7">
              <p className="font-mono text-xs text-[#B65CFF]">{item.n}</p>
              <h2 className="font-display mt-3 text-3xl text-white">{item.title}</h2>
              <p className="mt-3 text-sm leading-relaxed text-[#8A8A93]">{item.body}</p>
            </div>
          ))}
        </div>
        <div className="mt-12 flex flex-wrap items-center gap-3">
          <Link
            href="/shop"
            className="inline-block bg-[#7B1FFF] px-8 py-4 text-xs font-bold uppercase tracking-[0.2em] text-white hover:bg-[#B65CFF]"
          >
            Explore Drop 01
          </Link>
          <Link
            href="/admin/login"
            rel="nofollow"
            className="inline-flex items-center gap-2 border border-white/15 px-6 py-4 text-xs font-bold uppercase tracking-[0.18em] text-[#8A8A93] transition-colors hover:border-[#7B1FFF] hover:text-white"
          >
            <Lock className="h-3.5 w-3.5" />
            Admin Portal
          </Link>
        </div>
      </section>
    </div>
  );
}
