"use client";

import { useRef, useEffect, useState } from "react";
import Link from "next/link";
import { motion, useInView } from "framer-motion";
import { ArrowRight } from "lucide-react";

const ease = [0.23, 1, 0.32, 1] as const;
const fade = (delay = 0) => ({
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6, ease, delay },
});

/* ─── Animated counter ─── */
function Counter({ target, prefix = "", suffix = "" }: { target: number; prefix?: string; suffix?: string }) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });

  useEffect(() => {
    if (!inView) return;
    const duration = 1800;
    const start = Date.now();
    const tick = () => {
      const progress = Math.min((Date.now() - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.round(eased * target));
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, [inView, target]);

  return <span ref={ref}>{prefix}{count.toLocaleString()}{suffix}</span>;
}

/* ─── Navbar ─── */
function Navbar() {
  return (
    <motion.nav
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease }}
      className="fixed top-0 left-0 right-0 z-50"
      style={{ background: "rgba(20,12,4,0.9)", backdropFilter: "blur(20px) saturate(180%)", WebkitBackdropFilter: "blur(20px) saturate(180%)", borderBottom: "1px solid rgba(255,255,255,0.07)" }}
    >
      <div className="max-w-6xl mx-auto px-6 h-14 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-md flex items-center justify-center text-white text-[11px] font-bold tracking-tight"
            style={{ background: "linear-gradient(135deg, #B87333, #C8832A)" }}>
            UK
          </div>
          <span className="font-bold text-[15px] tracking-tight text-white">UKBIC</span>
        </div>

        <div className="hidden md:flex items-center gap-7 text-[13px]" style={{ color: "rgba(255,255,255,0.5)" }}>
          <a href="#about-section" className="hover:text-white transition-colors">About</a>
          <a href="#pubs" className="hover:text-white transition-colors">Research</a>
          <a href="https://www.ukbic.co.uk" target="_blank" rel="noopener" className="hover:text-white transition-colors">ukbic.co.uk ↗</a>
        </div>

        <div className="flex items-center gap-2">
          <Link href="/login">
            <button className="text-[13px] px-3.5 py-1.5 rounded-lg transition-colors hover:bg-white/10"
              style={{ color: "rgba(255,255,255,0.6)" }}>Sign in</button>
          </Link>
          <Link href="/login">
            <motion.button
              whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
              className="px-3.5 py-1.5 rounded-lg text-[13px] font-medium text-white flex items-center gap-1.5"
              style={{ background: "linear-gradient(135deg, #B87333, #C8832A)" }}>
              Get access <ArrowRight size={12} />
            </motion.button>
          </Link>
        </div>
      </div>
    </motion.nav>
  );
}

/* ─── Hero ─── */
function Hero() {
  return (
    <section className="pt-36 pb-32 px-6 relative overflow-hidden" style={{ background: "#14100A", minHeight: "100dvh", display: "flex", alignItems: "center" }}>
      <div className="absolute inset-0 pointer-events-none"
        style={{ backgroundImage: "radial-gradient(ellipse at 25% 40%, rgba(184,115,51,0.14), transparent 55%), radial-gradient(ellipse at 75% 20%, rgba(200,131,42,0.10), transparent 50%)" }} />
      <div className="absolute inset-0 pointer-events-none"
        style={{ backgroundImage: "linear-gradient(rgba(184,115,51,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(184,115,51,0.05) 1px, transparent 1px)", backgroundSize: "60px 60px" }} />

      <div className="max-w-5xl mx-auto relative w-full">
        <motion.div {...fade(0.05)} className="flex items-center gap-2.5 mb-8">
          <div className="w-2 h-2 rounded-full" style={{ background: "#E8A86B" }} />
          <span className="text-[12px] font-medium tracking-widest uppercase" style={{ color: "rgba(255,255,255,0.45)" }}>
            UK Battery Industrialisation Centre · Since 2021
          </span>
        </motion.div>

        <motion.h1 {...fade(0.12)}
          className="font-bold leading-[1.05] mb-6"
          style={{ fontSize: "clamp(42px,6vw,72px)", letterSpacing: "-0.025em", color: "#fff" }}>
          UKBIC<br />
          <em style={{ fontStyle: "italic", color: "#E8A86B" }}>Battery Manufacturing</em><br />
          <strong style={{ fontWeight: 700 }}>Technology</strong>
        </motion.h1>

        <motion.p {...fade(0.22)} className="text-lg max-w-2xl mb-10 leading-relaxed"
          style={{ color: "rgba(255,255,255,0.55)" }}>
          Bridging the gap between laboratory research and successful mass production. UKBIC provides
          state-of-the-art equipment, deep technical expertise, and specialist training to help
          manufacturers validate processes and reduce investment risk.
        </motion.p>

        <motion.div {...fade(0.3)} className="flex flex-col sm:flex-row gap-3 flex-wrap">
          <Link href="/simulations">
            <motion.button
              whileHover={{ scale: 1.03, boxShadow: "0 0 0 1px rgba(232,168,107,0.6), 0 6px 28px rgba(184,115,51,0.55)" }}
              whileTap={{ scale: 0.97 }}
              className="group relative px-7 py-3.5 rounded-xl font-bold text-[15px] text-white overflow-hidden"
              style={{
                background: "linear-gradient(135deg, #B87333 0%, #C8832A 50%, #E8A86B 100%)",
                boxShadow: "0 4px 20px rgba(184,115,51,0.45), inset 0 1px 0 rgba(255,255,255,0.15)",
                letterSpacing: "-0.01em",
              }}>
              <span className="relative z-10 flex items-center gap-2.5">
                <span className="text-[18px]">⚗</span>
                <span>Open Simulation</span>
                <motion.span
                  animate={{ x: [0, 4, 0] }}
                  transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
                  className="text-[16px]">
                  →
                </motion.span>
              </span>
              {/* shimmer sweep */}
              <motion.span
                className="absolute inset-0 -skew-x-12 translate-x-[-110%] group-hover:translate-x-[110%]"
                style={{ background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.18), transparent)" }}
                transition={{ duration: 0.55, ease: "easeInOut" }}
              />
            </motion.button>
          </Link>

          <a href="https://www.ukbic.co.uk" target="_blank" rel="noopener">
            <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
              className="px-6 py-3.5 rounded-xl font-semibold text-[14px] text-white"
              style={{ background: "linear-gradient(135deg, #B87333, #C8832A)", boxShadow: "0 4px 16px rgba(184,115,51,0.35)" }}>
              Visit ukbic.co.uk ↗
            </motion.button>
          </a>
          <button
            onClick={() => document.getElementById("about-section")?.scrollIntoView({ behavior: "smooth" })}
            className="px-6 py-3.5 rounded-xl font-semibold text-[14px] transition-all hover:bg-white/10"
            style={{ border: "1px solid rgba(255,255,255,0.14)", color: "rgba(255,255,255,0.65)" }}>
            About UKBIC ↓
          </button>
        </motion.div>
      </div>

      {/* Scroll indicator */}
      <motion.button
        {...fade(0.55)}
        className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 cursor-pointer"
        onClick={() => document.getElementById("stats-section")?.scrollIntoView({ behavior: "smooth" })}
      >
        <div className="w-px h-10 rounded-full" style={{ background: "linear-gradient(to bottom, rgba(255,255,255,0.4), transparent)" }} />
        <span className="text-[10px] tracking-widest uppercase" style={{ color: "rgba(255,255,255,0.28)" }}>SCROLL</span>
      </motion.button>
    </section>
  );
}

/* ─── Stats band ─── */
const STATS = [
  { target: 130, prefix: "£", suffix: "M", label: "Facility investment", sub: "Government-backed, part of the Faraday Battery Challenge" },
  { target: 18500, suffix: "m²", label: "Manufacturing space", sub: "End-to-end electrode and cell assembly lines" },
  { target: 100, suffix: "+", label: "Engineers & staff", sub: "Technicians, engineers, and support specialists" },
  { target: 2021, label: "Opened by PM Johnson", sub: "First facility of its kind in the world" },
];

function StatsBand() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  return (
    <div ref={ref} id="stats-section" style={{ background: "#2D1608" }}>
      <div className="max-w-6xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4">
        {STATS.map((s, i) => (
          <motion.div key={i}
            initial={{ opacity: 0, y: 14 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ delay: i * 0.1, duration: 0.5, ease }}
            className="py-10 px-4 text-center"
            style={{ borderRight: i < STATS.length - 1 ? "1px solid rgba(255,255,255,0.08)" : undefined }}>
            <div className="text-3xl md:text-4xl font-bold mb-1.5 tracking-tight text-white">
              {inView
                ? <Counter target={s.target} prefix={s.prefix} suffix={s.suffix} />
                : `${s.prefix ?? ""}0${s.suffix ?? ""}`}
            </div>
            <div className="text-[13px] font-semibold mb-1" style={{ color: "#E8A86B" }}>{s.label}</div>
            <div className="text-[12px] leading-snug" style={{ color: "rgba(255,255,255,0.38)" }}>{s.sub}</div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

/* ─── About ─── */
const ABOUT_CARDS = [
  { bg: "rgba(184,115,51,0.1)", label: "Mission", title: "Reducing commercial risk", body: "Our open-access facility bridges the gap between research and high-volume manufacturing, helping organisations validate processes before committing to large-scale capital investment." },
  { bg: "rgba(184,115,51,0.06)", label: "Who We Serve", title: "Open to the world", body: "UKBIC welcomes manufacturers, entrepreneurs, researchers, and educators from the UK and worldwide — covering electric vehicles, static energy storage, aerospace, rail, and industrial applications." },
  { bg: "rgba(217,142,0,0.1)", label: "Capabilities", title: "Full end-to-end lines", body: "From electrode mixing, coating and calendering — through cylindrical and pouch cell assembly — to formation, ageing, testing, and battery module and pack structures. Pilot and industrial-scale." },
  { bg: "rgba(255,92,92,0.12)", label: "Training & Skills", title: "Developing the workforce", body: "Accredited by EAL as a learning centre for battery manufacturing. With seven UK gigafactories projected by 2040, UKBIC is developing the skills the supply chain will need to deliver them." },
];

function AboutSection() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  return (
    <section id="about-section" ref={ref} className="py-24 px-6" style={{ background: "var(--bg)" }}>
      <div className="max-w-6xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={inView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.6, ease }} className="mb-12">
          <div className="text-[11px] font-semibold uppercase tracking-widest mb-3" style={{ color: "#B87333" }}>About UKBIC</div>
          <h2 className="text-3xl md:text-[42px] font-bold tracking-tight mb-4" style={{ color: "var(--text)", letterSpacing: "-0.025em" }}>
            Built for <em style={{ fontStyle: "italic", color: "#B87333"}}>scale-up</em>,<br />open to industry
          </h2>
          <p className="text-[15px] max-w-xl leading-relaxed" style={{ color: "var(--text2)" }}>
            UKBIC provides the missing link between battery technology that has proved promising at laboratory scale and successful,
            high-volume mass production. Any organisation scaling battery technology towards commercialisation can access the facility.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          {ABOUT_CARDS.map((c, i) => (
            <motion.div key={i}
              initial={{ opacity: 0, y: 20 }} animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: 0.1 + i * 0.08, duration: 0.55, ease }}
              className="card p-6">
              <div className="w-10 h-10 rounded-xl mb-4" style={{ background: c.bg }} />
              <div className="text-[11px] font-semibold uppercase tracking-widest mb-2" style={{ color: "var(--text3)" }}>{c.label}</div>
              <h3 className="font-semibold text-[16px] mb-2 tracking-tight" style={{ color: "var(--text)" }}>{c.title}</h3>
              <p className="text-[13px] leading-relaxed" style={{ color: "var(--text2)" }}>{c.body}</p>
            </motion.div>
          ))}
        </div>

        {/* Funding strip */}
        <motion.div
          initial={{ opacity: 0, y: 16 }} animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ delay: 0.45, duration: 0.5, ease }}
          className="card p-6 flex flex-col md:flex-row items-start md:items-center gap-5">
          <div className="flex-1">
            <h4 className="font-semibold text-[15px] mb-1.5" style={{ color: "var(--text)" }}>Part of the Faraday Battery Challenge</h4>
            <p className="text-[13px] leading-relaxed" style={{ color: "var(--text2)" }}>
              Funded by UK Research and Innovation (UKRI) and the Industrial Strategy Challenge Fund. Delivered through a consortium of
              Coventry City Council, Coventry & Warwickshire LEP, and WMG at the University of Warwick. Created in 2018 following a
              competition led by the Advanced Propulsion Centre.
            </p>
          </div>
          <a href="https://www.ukbic.co.uk" target="_blank" rel="noopener" style={{ flexShrink: 0 }}>
            <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
              className="px-5 py-2.5 rounded-xl font-semibold text-[13px] text-white whitespace-nowrap"
              style={{ background: "linear-gradient(135deg, #B87333, #C8832A)" }}>
              Learn more ↗
            </motion.button>
          </a>
        </motion.div>
      </div>
    </section>
  );
}

/* ─── Publications ─── */
const PUBS = [
  { tag: "White Paper", tagColor: "#B87333", title: "Optimising Electrode Quality: Controlling Air in Battery Slurries for Superior Coating Performance", meta: "Dr Helen Walker & Andrew Robinson · Feb 2026", excerpt: "Air bubbles introduced during mixing cause voids in coated electrodes — this paper covers the physics-based de-gas model, equipment redesign, and best practices developed at UKBIC. The simulation on this platform is based on this work.", href: "https://www.ukbic.co.uk/white-paper-optimising-electrode-quality-controllng-air-in-battery-slurries-for-superior-coating-performance" },
  { tag: "White Paper", tagColor: "#B87333", title: "Prediction of Electrode Calendering Defects Through Finite Element Modelling", meta: "UKBIC Technology Team · Sep 2025", excerpt: "FEA-based model predicting defect formation during the calendering process — bridging computational simulation and real manufacturing outcomes.", href: "https://www.ukbic.co.uk/prediction-of-electrode-calendering-defects-through-finite-element-modelling" },
  { tag: "CFD / Multiphysics", tagColor: "#8B4A1A", title: "Slot Die Coating CFD Simulation Case Study", meta: "Dr Helen Walker · Feb 2025", excerpt: "Use of multiphysics models for process improvement of slot-die coating — reducing coating defects and improving film uniformity.", href: "https://www.ukbic.co.uk/use-of-multiphysics-models-for-process-improvement-of-slot-die-coating" },
  { tag: "White Paper", tagColor: "#B87333", title: "Battery Electrode Slurry Rheology and Its Impact on Manufacturing", meta: "UKBIC Technology Team · Nov 2024", excerpt: "How viscosity, shear thinning and particle suspension behaviour in battery slurries directly affect coating quality and electrode performance.", href: "https://www.ukbic.co.uk/battery-electrode-slurry-rheology-and-its-impact-on-manufacturing" },
  { tag: "White Paper", tagColor: "#B87333", title: "Pathways to Reduce Energy Consumption in Lithium-ion Battery Cell Manufacturing", meta: "UKBIC Technology Team · Nov 2022", excerpt: "Identifies the most energy-intensive process steps in cell manufacturing and maps viable pathways to reduce consumption at scale.", href: "https://www.ukbic.co.uk/white-paper-pathways-to-reduce-energy-consumption-in-lithium-ion-battery-cell-manufacturing" },
  { tag: "Brochure", tagColor: "#A0683A", title: "UKBIC Brochure — Capabilities & Facilities Overview", meta: "UKBIC Communications · Feb 2026", excerpt: "Full overview of UKBIC's 18,500m² facility, process capabilities from mixing to formation, and how to engage with the centre.", href: "https://www.ukbic.co.uk/ukbic-brochure" },
];

function PublicationsSection() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  return (
    <section id="pubs" ref={ref} className="py-24 px-6" style={{ background: "var(--bg2)" }}>
      <div className="max-w-6xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={inView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.6, ease }} className="mb-12">
          <div className="text-[11px] font-semibold uppercase tracking-widest mb-3" style={{ color: "#B87333" }}>Publications from ukbic.co.uk</div>
          <h2 className="text-3xl md:text-[42px] font-bold tracking-tight mb-4" style={{ color: "var(--text)", letterSpacing: "-0.025em" }}>
            Research & <em style={{ fontStyle: "italic", color: "#B87333"}}>knowledge</em>
          </h2>
          <p className="text-[15px] max-w-xl leading-relaxed" style={{ color: "var(--text2)" }}>
            Peer-reviewed papers, white papers and CFD case studies published by the UKBIC technology team — covering slurry rheology,
            de-gassing, coating, calendering, and energy efficiency.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {PUBS.map((p, i) => (
            <motion.a key={i} href={p.href} target="_blank" rel="noopener"
              initial={{ opacity: 0, y: 20 }} animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: 0.06 + i * 0.07, duration: 0.5, ease }}
              className="card p-5 flex flex-col gap-3 group hover:shadow-lg transition-all duration-300"
              style={{ textDecoration: "none" }}>
              <div className="inline-flex items-center px-2.5 py-1 rounded-md text-[11px] font-semibold w-fit"
                style={{ background: `${p.tagColor}18`, color: p.tagColor, border: `1px solid ${p.tagColor}28` }}>
                {p.tag}
              </div>
              <h3 className="font-semibold text-[14px] leading-snug group-hover:text-teal-700 transition-colors"
                style={{ color: "var(--text)" }}>
                {p.title}
              </h3>
              <p className="text-[12px]" style={{ color: "var(--text3)" }}>{p.meta}</p>
              <p className="text-[13px] leading-relaxed flex-1" style={{ color: "var(--text2)" }}>{p.excerpt}</p>
              <div className="text-[12px] font-medium mt-auto" style={{ color: "#B87333" }}>Read on ukbic.co.uk →</div>
            </motion.a>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── Footer ─── */
const FOOTER_LINKS = [
  { heading: "Links", items: [{ label: "ukbic.co.uk", href: "https://www.ukbic.co.uk" }, { label: "Brochure", href: "https://www.ukbic.co.uk/ukbic-brochure" }, { label: "Training Courses", href: "https://www.ukbic.co.uk/courses" }] },
  { heading: "Research", items: [{ label: "De-Gas White Paper", href: "https://www.ukbic.co.uk/white-paper-optimising-electrode-quality-controllng-air-in-battery-slurries-for-superior-coating-performance" }, { label: "Calendering FEA", href: "https://www.ukbic.co.uk/prediction-of-electrode-calendering-defects-through-finite-element-modelling" }, { label: "Slot Die CFD", href: "https://www.ukbic.co.uk/use-of-multiphysics-models-for-process-improvement-of-slot-die-coating" }] },
];

function Footer() {
  return (
    <footer className="py-14 px-6" style={{ background: "#14100A", borderTop: "1px solid rgba(255,255,255,0.06)" }}>
      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 mb-10">
          <div>
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-8 h-8 rounded-md flex items-center justify-center text-white text-[11px] font-bold tracking-tight"
                style={{ background: "linear-gradient(135deg, #B87333, #C8832A)" }}>
                UK
              </div>
              <span className="font-bold text-[16px] text-white tracking-tight">UKBIC</span>
            </div>
            <p className="text-[13px] leading-relaxed" style={{ color: "rgba(255,255,255,0.38)" }}>
              UKBIC — Battery Manufacturing Technology, based in Coventry.
            </p>
          </div>
          {FOOTER_LINKS.map((col) => (
            <div key={col.heading}>
              <h5 className="text-[11px] font-semibold uppercase tracking-widest mb-4" style={{ color: "rgba(255,255,255,0.28)" }}>{col.heading}</h5>
              <div className="flex flex-col gap-2.5">
                {col.items.map((l) => (
                  <a key={l.href} href={l.href} target="_blank" rel="noopener"
                    className="text-[13px] hover:text-white transition-colors" style={{ color: "rgba(255,255,255,0.45)" }}>
                    {l.label}
                  </a>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="pt-6 text-[12px]"
          style={{ borderTop: "1px solid rgba(255,255,255,0.06)", color: "rgba(255,255,255,0.22)" }}>
          © 2026 UK Battery Industrialisation Centre · Rowley Rd, Baginton, Coventry CV8 3AL
        </div>
      </div>
    </footer>
  );
}

export default function LandingPage() {
  return (
    <main>
      <Navbar />
      <Hero />
      <StatsBand />
      <AboutSection />
      <PublicationsSection />
      <Footer />
    </main>
  );
}
