import React, { useState, useEffect, useRef } from "react";
import { siteConfig } from "./siteContent";

const gallery = siteConfig.featuredOutreach.gallery;
const contact = siteConfig.contact;

// Encode form data for Netlify AJAX submissions
function encodeFormData(data) {
  return Object.keys(data)
    .map((key) => encodeURIComponent(key) + "=" + encodeURIComponent(data[key]))
    .join("&");
}

async function submitNetlifyForm(formName, data) {
  const res = await fetch("/", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: encodeFormData({ "form-name": formName, ...data }),
  });
  if (!res.ok) throw new Error("Form submit failed");
}

// Fade/slide sections in as they scroll into view
function useReveal() {
  useEffect(() => {
    const els = document.querySelectorAll(".reveal");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);
}

const DropletFlowerLogo = () => (
  <svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-8 h-8 flex-shrink-0" aria-hidden="true">
    <path
      d="M16 3C16 3 8 13.5 8 19.5C8 23.9183 11.5817 27.5 16 27.5C20.4183 27.5 24 23.9183 24 19.5C24 13.5 16 3 16 3Z"
      fill="#F26B5B"
      fillOpacity="0.25"
      stroke="#F26B5B"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path d="M16 11C14 15 11 18.5 11 21C11 23.7614 13.2386 26 16 26C18.7614 26 21 23.7614 21 21C21 18.5 18 15 16 11Z" fill="#5B1A4A" />
    <circle cx="16" cy="18" r="2" fill="#FCEDEA" />
  </svg>
);

function AnimatedStat({ target, suffix = "", isText = false }) {
  const [val, setVal] = useState(0);
  const ref = useRef(null);
  const started = useRef(false);

  useEffect(() => {
    if (isText) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started.current) {
          started.current = true;
          let current = 0;
          const step = Math.max(1, Math.floor(target / 40));
          const interval = setInterval(() => {
            current += step;
            if (current >= target) {
              setVal(target);
              clearInterval(interval);
            } else {
              setVal(current);
            }
          }, 35);
        }
      },
      { threshold: 0.3 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [target, isText]);

  if (isText) return <span className="font-serif font-bold text-3xl sm:text-4xl text-plum">{target}</span>;
  return (
    <span ref={ref} className="font-serif font-bold text-3xl sm:text-4xl text-plum">
      {val}
      {suffix}
    </span>
  );
}

const inputClass =
  "w-full px-4 py-3 rounded-lg border border-blush focus:border-coral focus:ring-1 focus:ring-coral outline-none text-sm transition-all bg-white";

const emptyModalForm = { action_type: "", full_name: "", email: "", phone: "", location: "", details: "", "bot-field": "" };
const emptyContactForm = { name: "", email: "", interest: "General Inquiry", message: "", "bot-field": "" };

export default function App() {
  useReveal();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const [testimonialIdx, setTestimonialIdx] = useState(0);
  const [scrollY, setScrollY] = useState(0);

  const [modalType, setModalType] = useState(null);
  const [modalForm, setModalForm] = useState(emptyModalForm);
  const [modalStatus, setModalStatus] = useState({ state: "idle", message: "" });

  const [contactForm, setContactForm] = useState(emptyContactForm);
  const [contactStatus, setContactStatus] = useState({ state: "idle", message: "" });

  // Hero parallax
  useEffect(() => {
    const onScroll = () => setScrollY(window.scrollY);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Lightbox keyboard controls
  useEffect(() => {
    const onKey = (e) => {
      if (lightboxIndex === null) return;
      if (e.key === "Escape") setLightboxIndex(null);
      if (e.key === "ArrowRight") setLightboxIndex((p) => (p + 1) % gallery.length);
      if (e.key === "ArrowLeft") setLightboxIndex((p) => (p - 1 + gallery.length) % gallery.length);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxIndex]);

  const openActionModal = (type) => {
    setModalType(type);
    setModalForm({ ...emptyModalForm, action_type: type });
    setModalStatus({ state: "idle", message: "" });
  };
  const closeActionModal = () => {
    setModalType(null);
    setModalForm(emptyModalForm);
  };

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    setContactStatus({ state: "submitting", message: "" });
    try {
      await submitNetlifyForm("contact-form", contactForm);
      setContactStatus({ state: "success", message: "Thank you! Your message has been sent to our team." });
      setContactForm(emptyContactForm);
    } catch {
      setContactStatus({ state: "error", message: "Something went wrong while sending. Please try again." });
    }
  };

  const handleModalSubmit = async (e) => {
    e.preventDefault();
    setModalStatus({ state: "submitting", message: "" });
    try {
      await submitNetlifyForm("get-involved-form", modalForm);
      setModalStatus({ state: "success", message: "Thank you! We have received your details and will get in touch soon." });
      setTimeout(closeActionModal, 3500);
    } catch {
      setModalStatus({ state: "error", message: "Submission failed. Please check your network and try again." });
    }
  };

  const navLinks = [
    { name: "About", href: "#about" },
    { name: "Focus Areas", href: "#focus" },
    { name: "Our Outreach", href: "#outreach" },
    { name: "Get Involved", href: "#get-involved" },
    { name: "Contact", href: "#contact" },
  ];

  const hasTestimonials = siteConfig.testimonials.length > 0;
  const video = siteConfig.featuredOutreach.videoSlot;

  return (
    <div className="min-h-screen bg-offwhite text-charcoal font-sans antialiased selection:bg-coral selection:text-white">
      {/* NAVIGATION */}
      <header className="sticky top-0 z-40 bg-offwhite/95 backdrop-blur-md border-b border-blush">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            <a href="#top" className="flex items-center gap-3 group rounded-lg p-1 focus:outline-none focus:ring-2 focus:ring-coral">
              <DropletFlowerLogo />
              <div className="flex flex-col">
                <span className="font-serif font-bold text-2xl tracking-tight text-plum group-hover:text-coral transition-colors">Her Day</span>
                <span className="text-[10px] uppercase font-semibold tracking-widest text-charcoal/60 -mt-1">Initiative</span>
              </div>
            </a>

            <nav className="hidden md:flex items-center gap-8">
              {navLinks.map((item) => (
                <a
                  key={item.name}
                  href={item.href}
                  className="text-sm font-medium text-charcoal/80 hover:text-plum hover:underline underline-offset-8 decoration-coral decoration-2"
                >
                  {item.name}
                </a>
              ))}
              <a href="#get-involved" className="bg-coral text-white text-sm font-semibold px-5 py-2.5 rounded-full hover:bg-coral-hover transition-all shadow-sm">
                Support Our Work
              </a>
            </nav>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-md text-plum hover:text-coral focus:outline-none focus:ring-2 focus:ring-coral"
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
            >
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                {mobileMenuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden bg-offwhite border-b border-blush px-4 pt-3 pb-6 space-y-3 shadow-lg">
            {navLinks.map((item) => (
              <a key={item.name} href={item.href} onClick={() => setMobileMenuOpen(false)} className="block py-2 text-base font-medium text-charcoal hover:text-coral">
                {item.name}
              </a>
            ))}
            <a
              href="#get-involved"
              onClick={() => setMobileMenuOpen(false)}
              className="block w-full text-center bg-coral text-white font-medium py-3 rounded-full hover:bg-coral-hover mt-3"
            >
              Support Our Work
            </a>
          </div>
        )}
      </header>

      <main id="top">
        {/* HERO */}
        <section className="relative min-h-[85vh] flex items-center justify-center overflow-hidden bg-plum text-white">
          <div
            className="absolute inset-0 bg-cover bg-center will-change-transform"
            style={{ backgroundImage: `url('${siteConfig.images.hero}')`, transform: `translateY(${scrollY * 0.22}px) scale(1.06)` }}
            aria-hidden="true"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-plum/95 via-plum/85 to-plum-dark/90" />

          <div className="relative max-w-4xl mx-auto px-4 sm:px-6 py-24 text-center z-10">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-xs sm:text-sm font-medium text-blush mb-6">
              <span className="w-2 h-2 rounded-full bg-coral animate-pulse" />
              Supporting the Nigerian girl-child
            </div>
            <h1 className="font-serif font-bold text-4xl sm:text-5xl md:text-6xl lg:text-7xl leading-tight tracking-tight mb-6">
              Every girl deserves her day — <span className="italic font-normal text-coral">with dignity.</span>
            </h1>
            <p className="max-w-2xl mx-auto text-lg sm:text-xl text-offwhite/90 leading-relaxed font-light mb-10">{siteConfig.brand.subhero}</p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <a
                href="#get-involved"
                className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-coral text-white font-semibold hover:bg-coral-hover transition-all shadow-lg shadow-coral/30 hover:scale-[1.02]"
              >
                Support Our Work
              </a>
              <a
                href="#outreach"
                className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-white/10 hover:bg-white/20 text-white font-semibold backdrop-blur-sm border border-white/30 transition-all"
              >
                See Our Outreach
              </a>
            </div>
          </div>
        </section>

        {/* IMPACT COUNTERS */}
        <section className="bg-blush border-y border-blush/80 relative z-20">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 divide-y sm:divide-y-0 sm:divide-x divide-plum/10 text-center">
              {siteConfig.impactStats.map((stat, i) => (
                <div key={i} className="pt-6 sm:pt-0 sm:px-6">
                  <AnimatedStat target={stat.value} suffix={stat.suffix} isText={stat.isText} />
                  <p className="text-xs sm:text-sm uppercase tracking-wider font-semibold text-charcoal/70 mt-1">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ABOUT */}
        <section id="about" className="py-20 sm:py-28 max-w-6xl mx-auto px-4 sm:px-6 reveal">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            <div className="lg:col-span-5 relative">
              <div className="relative rounded-2xl overflow-hidden shadow-2xl border-4 border-blush">
                <img src={siteConfig.images.about} alt="Her Day outreach with schoolgirls in Kaduna" className="w-full h-[450px] object-cover object-top" loading="lazy" />
                <div className="absolute inset-0 bg-gradient-to-t from-plum/60 via-transparent to-transparent" />
              </div>
              <div className="absolute -bottom-6 -right-4 sm:right-6 bg-white p-5 rounded-xl shadow-xl border border-blush max-w-xs">
                <p className="font-serif text-sm font-semibold text-plum italic">“A period should never be the reason a girl misses school.”</p>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-6">
              <div className="inline-block px-3 py-1 rounded-md bg-blush text-plum font-semibold text-xs tracking-wider uppercase">About Her Day Initiative</div>
              <h2 className="font-serif font-bold text-3xl sm:text-4xl text-plum leading-snug">
                Making sure no girl misses school simply because her period came.
              </h2>
              <div className="space-y-4 text-charcoal/85 leading-relaxed text-base sm:text-lg">
                <p>
                  In many communities across Nigeria, periods still come with shame, confusion and a lack of supplies. When a family
                  cannot afford sanitary pads, a girl can end up staying home from school for days every month.
                </p>
                <p>
                  <strong>Her Day Initiative</strong> exists to change that. Through school outreaches, sanitary pad distribution,
                  menstrual cycle calendars and open conversations, we give girls the supplies, knowledge and confidence to stay in class.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4">
                <div className="bg-blush/40 p-5 rounded-xl border border-blush">
                  <h3 className="font-serif font-semibold text-plum text-lg mb-1">Our Mission</h3>
                  <p className="text-sm text-charcoal/80 leading-relaxed">
                    To end period poverty among schoolgirls through sanitary supplies, cycle tracking education and shame-free health talks.
                  </p>
                </div>
                <div className="bg-blush/40 p-5 rounded-xl border border-blush">
                  <h3 className="font-serif font-semibold text-plum text-lg mb-1">Our Vision</h3>
                  <p className="text-sm text-charcoal/80 leading-relaxed">
                    A Nigeria where every girl walks into her classroom every day of the month with confidence and equal opportunity.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* FOCUS AREAS */}
        <section id="focus" className="py-20 bg-blush/40 border-y border-blush/70">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 reveal">
            <div className="text-center max-w-2xl mx-auto mb-16">
              <span className="text-xs uppercase font-semibold text-coral tracking-widest">What We Focus On</span>
              <h2 className="font-serif font-bold text-3xl sm:text-4xl text-plum mt-2 mb-4">How We Create Impact</h2>
              <p className="text-charcoal/80 text-base">Practical hygiene support, together with the knowledge girls need to manage their periods.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {siteConfig.focusAreas.map((area, idx) => (
                <div key={idx} className="bg-white rounded-2xl p-8 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 border border-blush">
                  <div className="w-12 h-12 rounded-xl bg-blush flex items-center justify-center mb-6 text-coral">
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      {idx === 0 && (
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                      )}
                      {idx === 1 && (
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                      )}
                      {idx === 2 && (
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      )}
                    </svg>
                  </div>
                  <span className="text-xs font-semibold text-coral uppercase tracking-wider">{area.tag}</span>
                  <h3 className="font-serif font-bold text-2xl text-plum mt-1 mb-3">{area.title}</h3>
                  <p className="text-charcoal/75 leading-relaxed text-sm">{area.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FEATURED OUTREACH */}
        <section id="outreach" className="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-14 reveal">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blush text-plum text-xs font-semibold mb-3">
              <span>Featured Outreach</span>
              <span>•</span>
              <span>{siteConfig.featuredOutreach.date}</span>
            </div>
            <h2 className="font-serif font-bold text-3xl sm:text-4xl md:text-5xl text-plum">{siteConfig.featuredOutreach.title}</h2>
            <p className="text-sm font-semibold text-coral mt-3">
              {siteConfig.featuredOutreach.location} · {siteConfig.featuredOutreach.reached}
            </p>
            <p className="text-charcoal/80 text-base sm:text-lg mt-4 max-w-2xl mx-auto">{siteConfig.featuredOutreach.summary}</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-16 reveal">
            {siteConfig.featuredOutreach.activities.map((act, i) => (
              <div key={i} className="bg-white p-6 rounded-xl border border-blush shadow-sm hover:border-coral transition-colors">
                <div className="flex items-center gap-2 mb-3">
                  <svg className="w-5 h-5 text-coral flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" />
                  </svg>
                  <h3 className="font-serif font-bold text-lg text-plum">{act.title}</h3>
                </div>
                <p className="text-sm text-charcoal/75 leading-relaxed">{act.description}</p>
              </div>
            ))}
          </div>

          {video.embedUrl && (
            <div className="mb-16 bg-plum rounded-3xl p-6 sm:p-10 text-white shadow-xl reveal">
              <div className="max-w-4xl mx-auto">
                <div className="mb-6">
                  <span className="text-xs uppercase font-semibold text-coral tracking-wider">Outreach Video</span>
                  <h3 className="font-serif font-bold text-2xl sm:text-3xl mt-1">Highlights from the Day</h3>
                </div>
                <div className="relative aspect-video rounded-2xl overflow-hidden bg-plum-dark border border-white/10">
                  <iframe
                    className="w-full h-full"
                    src={video.embedUrl}
                    title="Her Day outreach video"
                    loading="lazy"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
                <p className="text-xs sm:text-sm text-blush/70 italic text-center mt-3">{video.caption}</p>
              </div>
            </div>
          )}

          <div className="reveal">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="font-serif font-bold text-2xl text-plum">Outreach Photo Gallery</h3>
                <p className="text-sm text-charcoal/70">Tap any photo to view it full size</p>
              </div>
              <span className="text-xs font-semibold px-3 py-1 bg-blush text-plum rounded-full">{gallery.length} Photos</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {gallery.map((img, idx) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => setLightboxIndex(idx)}
                  className="group relative aspect-square rounded-xl overflow-hidden bg-blush focus:outline-none focus:ring-4 focus:ring-coral"
                  aria-label={`View photo: ${img.caption}`}
                >
                  <img src={img.url} alt={img.caption} loading="lazy" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                  <div className="absolute inset-0 bg-plum/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <span className="text-white text-xs font-medium px-3 py-1.5 rounded-full bg-coral/90">View</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* UPCOMING OUTREACH */}
        <section className="py-12 bg-blush/30 border-y border-blush">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 reveal">
            <div className="bg-white rounded-2xl p-8 sm:p-10 border border-coral/30 shadow-md flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="space-y-2 text-center md:text-left">
                <span className="inline-block px-3 py-1 rounded-full bg-coral/10 text-coral text-xs font-semibold uppercase tracking-wider">Coming Soon</span>
                <h3 className="font-serif font-bold text-2xl sm:text-3xl text-plum">Our next outreach</h3>
                <p className="text-charcoal/70 text-sm sm:text-base max-w-xl">
                  We're planning our next outreach. Know a school that needs us? Nominate it and we'll reach out.
                </p>
              </div>
              <button
                type="button"
                onClick={() => openActionModal("Partner With Us")}
                className="px-6 py-3 rounded-full bg-plum hover:bg-plum-light text-white text-sm font-semibold whitespace-nowrap transition-colors"
              >
                Nominate a School
              </button>
            </div>
          </div>
        </section>

        {/* GET INVOLVED */}
        <section id="get-involved" className="py-24 max-w-6xl mx-auto px-4 sm:px-6 reveal">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-xs uppercase font-semibold text-coral tracking-widest">Get Involved</span>
            <h2 className="font-serif font-bold text-3xl sm:text-4xl text-plum mt-2 mb-4">Join Our Mission</h2>
            <p className="text-charcoal/80 text-base">Your support helps us reach more girls with sanitary pads, cycle calendars and health talks.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                type: "Donate",
                title: "Donate",
                text: "Help us buy sanitary pads and print menstrual cycle calendars for schoolgirls.",
                button: "Pledge a Donation",
                btnClass: "bg-coral hover:bg-coral-hover text-white",
                icon: "M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z",
              },
              {
                type: "Volunteer",
                title: "Volunteer",
                text: "Join our volunteer team for future school outreaches.",
                button: "Sign Up as Volunteer",
                btnClass: "bg-plum hover:bg-plum-light text-white",
                featured: true,
                icon: "M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z",
              },
              {
                type: "Partner With Us",
                title: "Partner With Us",
                text: "Are you a school, NGO or sponsor? Let's plan a joint outreach.",
                button: "Propose Partnership",
                btnClass: "border border-plum text-plum hover:bg-plum hover:text-white",
                icon: "M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4",
              },
            ].map((card) => (
              <div
                key={card.type}
                className={`bg-white rounded-2xl p-8 border-2 flex flex-col justify-between transition-all duration-300 relative ${
                  card.featured ? "border-coral shadow-md" : "border-blush hover:border-coral shadow-sm"
                }`}
              >
                {card.featured && (
                  <span className="absolute top-4 right-4 text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-coral text-white">Field Team</span>
                )}
                <div>
                  <div className="w-12 h-12 rounded-xl bg-blush flex items-center justify-center mb-6 text-coral">
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={card.icon} />
                    </svg>
                  </div>
                  <h3 className="font-serif font-bold text-2xl text-plum mb-3">{card.title}</h3>
                  <p className="text-charcoal/75 text-sm leading-relaxed mb-6">{card.text}</p>
                </div>
                <button
                  type="button"
                  onClick={() => openActionModal(card.type)}
                  className={`w-full py-3 rounded-full text-sm font-semibold transition-colors ${card.btnClass}`}
                >
                  {card.button}
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* TESTIMONIALS (hidden until real quotes are added) */}
        {hasTestimonials && (
          <section className="py-20 bg-blush/50 border-y border-blush">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center reveal">
              <span className="text-xs uppercase font-semibold text-coral tracking-widest">Community Feedback</span>
              <h2 className="font-serif font-bold text-3xl text-plum mt-1 mb-8">Voices From The Outreach</h2>
              <div className="bg-white rounded-2xl p-8 sm:p-12 shadow-sm border border-blush min-h-[220px] flex flex-col justify-between">
                <p className="font-serif italic text-lg sm:text-xl text-charcoal/90 leading-relaxed">“{siteConfig.testimonials[testimonialIdx].quote}”</p>
                <div className="mt-8 pt-4 border-t border-blush">
                  <h4 className="font-bold text-plum text-base">{siteConfig.testimonials[testimonialIdx].author}</h4>
                  <p className="text-xs text-charcoal/60 mt-0.5">{siteConfig.testimonials[testimonialIdx].role}</p>
                </div>
              </div>
              <div className="flex items-center justify-center gap-2 mt-6">
                {siteConfig.testimonials.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setTestimonialIdx(i)}
                    className={`h-2.5 rounded-full transition-all ${testimonialIdx === i ? "w-8 bg-coral" : "w-2.5 bg-plum/20 hover:bg-plum/40"}`}
                    aria-label={`Show testimonial ${i + 1}`}
                  />
                ))}
              </div>
            </div>
          </section>
        )}

        {/* CONTACT */}
        <section id="contact" className="py-24 max-w-6xl mx-auto px-4 sm:px-6 reveal">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            <div className="lg:col-span-5 space-y-6">
              <span className="text-xs uppercase font-semibold text-coral tracking-widest">Get In Touch</span>
              <h2 className="font-serif font-bold text-3xl sm:text-4xl text-plum">Let's talk about keeping girls in school.</h2>
              <p className="text-charcoal/80 text-base leading-relaxed">
                Want to donate supplies, volunteer, or invite us to your school? Send us a message and our team will get back to you.
              </p>
              <div className="space-y-4 pt-4">
                {contact.email && (
                  <ContactRow label="Email" icon="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z">
                    <a href={`mailto:${contact.email}`} className="text-plum font-medium hover:text-coral transition-colors">
                      {contact.email}
                    </a>
                  </ContactRow>
                )}
                {contact.phone && (
                  <ContactRow
                    label="Phone & WhatsApp"
                    icon="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                  >
                    <a
                      href={contact.whatsapp || `tel:${contact.phone}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-plum font-medium hover:text-coral transition-colors"
                    >
                      {contact.phone}
                    </a>
                  </ContactRow>
                )}
                <ContactRow label="Location" icon="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0zM15 11a3 3 0 11-6 0 3 3 0 016 0z">
                  <span className="text-charcoal font-medium">{contact.location}</span>
                </ContactRow>
              </div>
            </div>

            <div className="lg:col-span-7 bg-white p-8 sm:p-10 rounded-2xl border border-blush shadow-lg">
              {contactStatus.state === "success" ? (
                <div className="bg-blush/60 border border-coral p-6 rounded-xl text-center">
                  <h4 className="font-serif font-bold text-xl mb-2 text-plum">Message Sent</h4>
                  <p className="text-sm text-charcoal/80">{contactStatus.message}</p>
                  <button
                    type="button"
                    onClick={() => setContactStatus({ state: "idle", message: "" })}
                    className="mt-4 px-5 py-2 text-xs font-semibold uppercase tracking-wider bg-coral text-white rounded-full hover:bg-coral-hover"
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form name="contact-form" method="POST" data-netlify="true" data-netlify-honeypot="bot-field" onSubmit={handleContactSubmit} className="space-y-5">
                  <input type="hidden" name="form-name" value="contact-form" />
                  <p className="hidden">
                    <label>
                      Don't fill this out:{" "}
                      <input name="bot-field" value={contactForm["bot-field"]} onChange={(e) => setContactForm({ ...contactForm, "bot-field": e.target.value })} />
                    </label>
                  </p>

                  {contactStatus.state === "error" && (
                    <div className="p-3 bg-red-50 text-red-700 text-xs rounded-lg border border-red-200">{contactStatus.message}</div>
                  )}

                  <div>
                    <label htmlFor="c_name" className="block text-xs font-semibold uppercase text-charcoal/70 mb-1">Your Name</label>
                    <input
                      type="text"
                      id="c_name"
                      name="name"
                      required
                      value={contactForm.name}
                      onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                      placeholder="e.g. Amina Bello"
                      className={inputClass}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="c_email" className="block text-xs font-semibold uppercase text-charcoal/70 mb-1">Email Address</label>
                      <input
                        type="email"
                        id="c_email"
                        name="email"
                        required
                        value={contactForm.email}
                        onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                        placeholder="you@example.com"
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label htmlFor="c_interest" className="block text-xs font-semibold uppercase text-charcoal/70 mb-1">Subject</label>
                      <select
                        id="c_interest"
                        name="interest"
                        value={contactForm.interest}
                        onChange={(e) => setContactForm({ ...contactForm, interest: e.target.value })}
                        className={inputClass}
                      >
                        <option>General Inquiry</option>
                        <option>Donate Hygiene Supplies</option>
                        <option>Volunteer Interest</option>
                        <option>Nominate a School</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="c_message" className="block text-xs font-semibold uppercase text-charcoal/70 mb-1">Message</label>
                    <textarea
                      id="c_message"
                      name="message"
                      rows="4"
                      required
                      value={contactForm.message}
                      onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                      placeholder="How would you like to work with us?"
                      className={inputClass}
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={contactStatus.state === "submitting"}
                    className="w-full py-3.5 rounded-full bg-coral hover:bg-coral-hover text-white font-semibold text-sm transition-all shadow-md hover:shadow-lg disabled:opacity-50"
                  >
                    {contactStatus.state === "submitting" ? "Sending..." : "Send Message"}
                  </button>
                </form>
              )}
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="bg-plum text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
            <div className="md:col-span-2 space-y-4">
              <div className="flex items-center gap-3">
                <DropletFlowerLogo />
                <span className="font-serif font-bold text-2xl">Her Day Initiative</span>
              </div>
              <p className="text-blush/80 text-sm max-w-sm font-light">“{siteConfig.brand.tagline}”</p>
              <p className="text-xs text-blush/60 max-w-md leading-relaxed">
                Working to end period poverty and keep Nigerian girls in school through menstrual hygiene support and cycle tracking education.
              </p>
            </div>
            <div>
              <h4 className="font-serif font-semibold text-lg text-coral mb-4">Quick Links</h4>
              <ul className="space-y-2 text-sm text-blush/80">
                {navLinks.map((item) => (
                  <li key={item.name}>
                    <a href={item.href} className="hover:text-white transition-colors">{item.name}</a>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="font-serif font-semibold text-lg text-coral mb-4">Connect</h4>
              <ul className="space-y-2 text-sm text-blush/80">
                {contact.instagram && (
                  <li><a href={contact.instagram} target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">Instagram</a></li>
                )}
                {contact.whatsapp && (
                  <li><a href={contact.whatsapp} target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">WhatsApp</a></li>
                )}
                {contact.email && (
                  <li><a href={`mailto:${contact.email}`} className="hover:text-white transition-colors">{contact.email}</a></li>
                )}
                <li><a href="#contact" className="hover:text-white transition-colors">Send us a message</a></li>
              </ul>
            </div>
          </div>
          <div className="mt-12 pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between text-xs text-blush/70 gap-4">
            <p>© {new Date().getFullYear()} Her Day Initiative. All rights reserved.</p>
            <p>
              Website by{" "}
              <a href={siteConfig.credit.url} target="_blank" rel="noopener noreferrer" className="text-coral font-medium hover:underline hover:text-white transition-colors">
                {siteConfig.credit.name}
              </a>
            </p>
          </div>
        </div>
      </footer>

      {/* LIGHTBOX */}
      {lightboxIndex !== null && (
        <div className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4" role="dialog" aria-modal="true" onClick={() => setLightboxIndex(null)}>
          <button
            onClick={() => setLightboxIndex(null)}
            className="absolute top-6 right-6 text-white/80 hover:text-white p-2 rounded-full bg-white/10 hover:bg-white/20 z-10"
            aria-label="Close photo"
          >
            <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              setLightboxIndex((p) => (p - 1 + gallery.length) % gallery.length);
            }}
            className="absolute left-4 sm:left-8 top-1/2 -translate-y-1/2 text-white/80 hover:text-white p-3 rounded-full bg-white/10 hover:bg-white/20 z-10"
            aria-label="Previous photo"
          >
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <div className="max-w-4xl max-h-[85vh] flex flex-col items-center" onClick={(e) => e.stopPropagation()}>
            <img src={gallery[lightboxIndex].url} alt={gallery[lightboxIndex].caption} className="max-h-[75vh] w-auto max-w-full rounded-lg object-contain shadow-2xl" />
            <p className="text-white text-sm sm:text-base font-medium mt-4 text-center">{gallery[lightboxIndex].caption}</p>
            <span className="text-xs text-white/60 mt-1">Photo {lightboxIndex + 1} of {gallery.length}</span>
          </div>
          <button
            onClick={(e) => {
              e.stopPropagation();
              setLightboxIndex((p) => (p + 1) % gallery.length);
            }}
            className="absolute right-4 sm:right-8 top-1/2 -translate-y-1/2 text-white/80 hover:text-white p-3 rounded-full bg-white/10 hover:bg-white/20 z-10"
            aria-label="Next photo"
          >
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      )}

      {/* GET INVOLVED MODAL */}
      {modalType && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4 backdrop-blur-sm" role="dialog" aria-modal="true">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 sm:p-8 shadow-2xl relative border border-blush max-h-[90vh] overflow-y-auto">
            <button onClick={closeActionModal} className="absolute top-5 right-5 text-charcoal/60 hover:text-plum p-1.5 rounded-full hover:bg-blush" aria-label="Close form">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            <span className="text-xs uppercase font-semibold text-coral tracking-wider">Get Involved</span>
            <h3 className="font-serif font-bold text-2xl text-plum mt-1 mb-2">
              {modalType === "Donate" && "Pledge a Donation"}
              {modalType === "Volunteer" && "Join Our Volunteer Team"}
              {modalType === "Partner With Us" && "Partner With Her Day Initiative"}
            </h3>
            <p className="text-xs sm:text-sm text-charcoal/70 mb-6">Fill in your details and our team will get back to you.</p>

            {modalStatus.state === "success" ? (
              <div className="bg-blush text-plum p-6 rounded-xl text-center">
                <svg className="w-8 h-8 text-coral mx-auto mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                </svg>
                <h4 className="font-serif font-bold text-lg mb-1">Submission Received!</h4>
                <p className="text-xs sm:text-sm text-charcoal/80">{modalStatus.message}</p>
              </div>
            ) : (
              <form name="get-involved-form" method="POST" data-netlify="true" data-netlify-honeypot="bot-field" onSubmit={handleModalSubmit} className="space-y-4">
                <input type="hidden" name="form-name" value="get-involved-form" />
                <input type="hidden" name="action_type" value={modalForm.action_type} />
                <p className="hidden">
                  <label>
                    Don't fill this out:{" "}
                    <input name="bot-field" value={modalForm["bot-field"]} onChange={(e) => setModalForm({ ...modalForm, "bot-field": e.target.value })} />
                  </label>
                </p>

                {modalStatus.state === "error" && (
                  <div className="p-3 bg-red-50 text-red-700 text-xs rounded-lg border border-red-200">{modalStatus.message}</div>
                )}

                <div>
                  <label htmlFor="m_name" className="block text-xs font-semibold uppercase text-charcoal/70 mb-1">Full Name</label>
                  <input id="m_name" type="text" name="full_name" required value={modalForm.full_name} onChange={(e) => setModalForm({ ...modalForm, full_name: e.target.value })} placeholder="Amina Bello" className={inputClass} />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="m_email" className="block text-xs font-semibold uppercase text-charcoal/70 mb-1">Email</label>
                    <input id="m_email" type="email" name="email" required value={modalForm.email} onChange={(e) => setModalForm({ ...modalForm, email: e.target.value })} placeholder="amina@example.com" className={inputClass} />
                  </div>
                  <div>
                    <label htmlFor="m_phone" className="block text-xs font-semibold uppercase text-charcoal/70 mb-1">Phone / WhatsApp</label>
                    <input id="m_phone" type="tel" name="phone" required value={modalForm.phone} onChange={(e) => setModalForm({ ...modalForm, phone: e.target.value })} placeholder="+234..." className={inputClass} />
                  </div>
                </div>
                <div>
                  <label htmlFor="m_location" className="block text-xs font-semibold uppercase text-charcoal/70 mb-1">Your Location (City / State)</label>
                  <input id="m_location" type="text" name="location" value={modalForm.location} onChange={(e) => setModalForm({ ...modalForm, location: e.target.value })} placeholder="e.g. Kaduna, Abuja, Lagos" className={inputClass} />
                </div>
                <div>
                  <label htmlFor="m_details" className="block text-xs font-semibold uppercase text-charcoal/70 mb-1">
                    {modalType === "Donate" && "What would you like to donate?"}
                    {modalType === "Volunteer" && "Your skills and availability"}
                    {modalType === "Partner With Us" && "Your organisation or school, and your idea"}
                  </label>
                  <textarea id="m_details" name="details" rows="3" required value={modalForm.details} onChange={(e) => setModalForm({ ...modalForm, details: e.target.value })} placeholder="Write a short note..." className={inputClass} />
                </div>
                <button
                  type="submit"
                  disabled={modalStatus.state === "submitting"}
                  className="w-full py-3 rounded-full bg-coral hover:bg-coral-hover text-white font-semibold text-sm transition-all shadow-md disabled:opacity-50"
                >
                  {modalStatus.state === "submitting" ? "Submitting..." : "Submit"}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function ContactRow({ label, icon, children }) {
  return (
    <div className="flex items-start gap-4">
      <div className="p-3 bg-blush rounded-lg text-plum">
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={icon} />
        </svg>
      </div>
      <div>
        <div className="text-xs font-semibold text-charcoal/60 uppercase">{label}</div>
        {children}
      </div>
    </div>
  );
}
