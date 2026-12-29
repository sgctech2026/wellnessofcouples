import { useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Check, X, ChevronDown, ChevronLeft, ChevronRight, ArrowRight, Lock, Truck, ShieldCheck, Wallet, Zap, Sparkles, Flame } from "lucide-react";
import { ProductNav } from "@/components/desire/ProductNav";
import { Footer } from "@/components/desire/Footer";
import { addToCart } from "@/lib/cartStore";
import { INGREDIENTS } from "@/components/desire/Ingredients";
import {
  PRODUCT_IMAGES_HIM,
  BUNDLES_HIM,
  FREEBIES,
  FREEBIES_TOTAL_WORTH,
  REVIEWS,
} from "@/routes/products";
import pain1 from "@/assets/pain-1.webp";
import pain3 from "@/assets/pain-3.webp";
import pain4 from "@/assets/pain-4.webp";
import pain6 from "@/assets/pain-6.webp";
import "./men-kit.css";

/* ------------------------------------------------------------
 * Desire for Men, Starter Kit page (CRO layout).
 * Same brand (cream + red, Montserrat), new layout:
 * gallery left, one focused buy panel right, then proof sections.
 * All prices, bundles and freebies come from the main product page,
 * so they always match it.
 * ------------------------------------------------------------ */

/* Only real reviews about energy, mood and confidence (owner, 2026-12-26: men's health, nothing sexual). */
const HEALTH_REVIEW_AUTHORS = ["Joseph Ramirez", "Paolo Santiago", "Mark Anthony Villanueva"];
const HEALTH_REVIEWS = REVIEWS.filter((r) => HEALTH_REVIEW_AUTHORS.includes(r.author));

const QUOTES = HEALTH_REVIEWS.map((r) => ({
  text: r.quote.find((p) => p.em)?.text ?? "",
  author: r.author.split(" ")[0] + " " + (r.author.split(" ").slice(-1)[0]?.charAt(0) ?? "") + ".",
}));

const BENEFITS = [
  "Supports healthy testosterone levels, naturally",
  "Helps boost daily energy and stamina",
  "Supports focus and a clear, sharp mind",
  "Helps improve mood and ease everyday stress",
  "100% natural, no harsh stimulants, no crash",
];

const TIMELINE = [
  {
    icon: Zap,
    day: "Day 10–15: The Kickstart",
    points: ["More energy in the morning and a better mood.", "Less everyday stress, easier to keep showing up."],
  },
  {
    icon: Sparkles,
    day: "Day 30: Back in Gear",
    points: ["Stamina and focus start to show at work and in the gym.", "You finish the full 30-day challenge."],
  },
  {
    icon: Flame,
    day: "Day 90: The Long Game",
    points: ["The full 90-day cycle is when most men feel the deepest change.", "Steady energy and confidence that become part of your routine."],
  },
];

const COMPARE = [
  { label: "Ingredients", desire: "Plant-based, natural", others: "Synthetic chemicals" },
  { label: "Format", desire: "Chocolate gummies", others: "Hard pills, bitter taste" },
  { label: "Sugar", desire: "Sugar-free (Stevia)", others: "Often sugar or fillers" },
  { label: "Side effects", desire: "No harsh stimulants, no crash", others: "Jitters and energy crashes" },
  { label: "Daily use", desire: "Made for daily use", others: "Made for quick, short-term use" },
  { label: "Third-party tested", desire: "NSF Certified", others: "No certification" },
];

/* Ingredient lines for this page (same facts as the main page, men's-health wording). */
const ING_DESC: Record<string, string> = {
  "01": "Supports healthy testosterone levels naturally, for energy and stamina without overstimulation.",
  "02": "An adaptogen that supports stamina and overall vitality, for steady drive all day.",
  "03": "Supports healthy circulation, mental focus and heart health.",
  "04": "Supports testosterone production, muscle strength and confidence.",
  "05": "Supports normal testosterone production and a healthy immune system.",
  "06": "Helps the body make nitric oxide, for healthy blood flow and circulation.",
};

const PAINS = [
  { title: "Always Tired, Low Energy", img: pain1 },
  { title: "Brain Fog, Hard to Focus", img: pain3 },
  { title: "Stress and Anxiety", img: pain4 },
  { title: "Poor, Restless Sleep", img: pain6 },
];

const STORIES = [
  {
    img: "https://desirephilippines.b-cdn.net/Shop%20Page/4th%20-%20Real%20Stories%20Section/story-2.webp",
    name: "Rick & Bridge",
    meta: "Both in their 60s",
    quote: "We're both in our 60s and people assume na wala na yun. But Desire gave us that extra boost. Mas may energy si Eddie, mas magaan ang pakiramdam ko.",
  },
];

/* Bonus e-books for this page: the 2 relationship books stay, 4 new men's-health books
   take the places of the sexual ones (owner, 2026-12-27). Same unlock rules as the main page. */
const NEW_EBOOKS: Record<string, string> = {
  "ebook-1": "Stay in Love Forever",
  "ebook-2": "The Morning Energy Blueprint",
  "ebook-3": "The Relationship Recharge",
  "ebook-4": "The Testosterone Habits Guide",
  "ebook-5": "The Deep Sleep Reset",
  "ebook-6": "The Stress-Proof Man",
};
const GIFTS = FREEBIES.map((f) => (NEW_EBOOKS[f.id] ? { ...f, title: NEW_EBOOKS[f.id], img: `https://hub.stalliondigitalteam.app/w/3b8bed7d-28c4-4297-a828-d3ffd6f76fbe/wellnessofcouples/men-kit-${f.id}-new.webp` } : { ...f, img: `https://hub.stalliondigitalteam.app/w/3b8bed7d-28c4-4297-a828-d3ffd6f76fbe/wellnessofcouples/men-kit-${f.id}.webp` }));

/* Everyday pictures for the review cards (no faces: they sit next to real reviews). */
const REVIEW_IMG: Record<string, string> = {
  "Mark Anthony Villanueva": "https://hub.stalliondigitalteam.app/w/3b8bed7d-28c4-4297-a828-d3ffd6f76fbe/wellnessofcouples/men-kit-review-morning.webp",
  "Joseph Ramirez": "https://hub.stalliondigitalteam.app/w/3b8bed7d-28c4-4297-a828-d3ffd6f76fbe/wellnessofcouples/men-kit-review-work.webp",
  "Paolo Santiago": "https://hub.stalliondigitalteam.app/w/3b8bed7d-28c4-4297-a828-d3ffd6f76fbe/wellnessofcouples/men-kit-review-gym.webp",
};

const FAQS = [
  { q: "How long before I see results?", a: "Most men feel more energy and a better mood within 2 weeks of daily use. For full results, steady stamina, focus and confidence, give it the full 30-day challenge." },
  { q: "Is Desire for Men safe to take daily?", a: "Yes. Desire is FDA-approved, doctor-formulated and made for daily use. No prescription needed, no harsh stimulants, and no crash." },
  { q: "How does Desire support testosterone?", a: "Desire uses natural ingredients like Tongkat Ali, Zinc and Lactobacillus rhamnosus that support the body's own testosterone production, so it supports what your body already makes." },
  { q: "How discreet is the shipping?", a: "Very. Orders ship in plain, unbranded packaging with no mention of Desire or what's inside. Shipping is free, and you can pay Cash on Delivery." },
  { q: "Can I take Desire with other supplements or medications?", a: "Desire is made from natural ingredients and is generally safe to take with most supplements. If you're on prescription medication or have a medical condition, check with your doctor first." },
  { q: "When is the best time of day to take it?", a: "Most men take their 2 gummies in the morning with breakfast for all-day energy and focus. The key is taking them every day." },
  { q: "How long will one bottle last?", a: "Each bottle is a 30-day supply when taken as directed (2 gummies daily). For best results, we recommend the 3-bottle bundle. The full 90-day cycle is when most men feel the deepest, lasting change." },
];

/* New pictures from Design Room first, then the live page photos. */
const GALLERY = [
  { label: "Offer", src: "https://hub.stalliondigitalteam.app/w/3b8bed7d-28c4-4297-a828-d3ffd6f76fbe/wellnessofcouples/men-kit-offer.webp", thumb: "https://hub.stalliondigitalteam.app/w/3b8bed7d-28c4-4297-a828-d3ffd6f76fbe/wellnessofcouples/men-kit-thumb-offer.webp" },
  { ...PRODUCT_IMAGES_HIM[0], thumb: "https://hub.stalliondigitalteam.app/w/3b8bed7d-28c4-4297-a828-d3ffd6f76fbe/wellnessofcouples/men-kit-him-0.webp" },
  { label: "What's included", src: "https://hub.stalliondigitalteam.app/w/3b8bed7d-28c4-4297-a828-d3ffd6f76fbe/wellnessofcouples/men-kit-whats-included.webp", thumb: "https://hub.stalliondigitalteam.app/w/3b8bed7d-28c4-4297-a828-d3ffd6f76fbe/wellnessofcouples/men-kit-thumb-whats-included.webp" },
  { label: "How to take", src: "https://hub.stalliondigitalteam.app/w/3b8bed7d-28c4-4297-a828-d3ffd6f76fbe/wellnessofcouples/men-kit-how-to-take.webp", thumb: "https://hub.stalliondigitalteam.app/w/3b8bed7d-28c4-4297-a828-d3ffd6f76fbe/wellnessofcouples/men-kit-thumb-how-to-take.webp" },
  ...PRODUCT_IMAGES_HIM.slice(1).map((im, i) => ({ ...im, thumb: `https://hub.stalliondigitalteam.app/w/3b8bed7d-28c4-4297-a828-d3ffd6f76fbe/wellnessofcouples/men-kit-him-${i + 1}.webp` })),
];

/* Small copies made for this page (the originals are 900 to 2880 px). */
const ingImg = (n: string) => `https://hub.stalliondigitalteam.app/w/3b8bed7d-28c4-4297-a828-d3ffd6f76fbe/wellnessofcouples/men-kit-ing-${n}.webp`;

const KIT_IMAGE = "https://hub.stalliondigitalteam.app/w/3b8bed7d-28c4-4297-a828-d3ffd6f76fbe/wellnessofcouples/men-kit-whats-included.webp";

const peso = (n: number) => `₱${n.toLocaleString()}`;
const pctOff = (price: number, original: number) => Math.round((1 - price / original) * 100);

function Stars({ size = 16 }: { size?: number }) {
  return (
    <span className="mk-stars" aria-hidden>
      {[0, 1, 2, 3, 4].map((i) => (
        <svg key={i} viewBox="0 0 24 24" width={size} height={size}>
          <polygon fill="currentColor" points="12,2.5 14.9,8.9 21.8,9.6 16.6,14.2 18.1,21 12,17.5 5.9,21 7.4,14.2 2.2,9.6 9.1,8.9" />
        </svg>
      ))}
    </span>
  );
}

export function MenKitPage() {
  const navigate = useNavigate();
  const [img, setImg] = useState(0);
  const [bundleId, setBundleId] = useState(3);
  const [giftsOpen, setGiftsOpen] = useState(true);
  const [tab, setTab] = useState<"expect" | "faq" | "reviews">("expect");
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const bundle = BUNDLES_HIM.find((b) => b.id === bundleId) ?? BUNDLES_HIM[BUNDLES_HIM.length - 1];
  const unlocked = FREEBIES.filter((f) => bundleId >= f.unlockHim);
  const images = GALLERY;
  const men = INGREDIENTS.men;


  const prev = () => setImg((p) => (p - 1 + images.length) % images.length);
  const next = () => setImg((p) => (p + 1) % images.length);

  const touchX = useRef<number | null>(null);
  const [showSticky, setShowSticky] = useState(false);

  /* Rows of cards: drag them left and right with the mouse (phones swipe as usual), no scroll bar. */
  useEffect(() => {
    const rows = Array.from(document.querySelectorAll<HTMLElement>(".mk-page .mk-drag"));
    const offs = rows.map((el) => {
      let down = false, startX = 0, startLeft = 0, moved = 0;
      const onDown = (e: PointerEvent) => {
        if (e.pointerType !== "mouse" || e.button !== 0) return;
        down = true; moved = 0; startX = e.clientX; startLeft = el.scrollLeft;
        el.classList.add("dragging");
      };
      const onMove = (e: PointerEvent) => {
        if (!down) return;
        const dx = e.clientX - startX;
        moved = Math.max(moved, Math.abs(dx));
        el.scrollLeft = startLeft - dx;
      };
      const onUp = () => { if (!down) return; down = false; el.classList.remove("dragging"); };
      const onClick = (e: MouseEvent) => { if (moved > 6) { e.preventDefault(); e.stopPropagation(); moved = 0; } };
      el.addEventListener("pointerdown", onDown);
      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
      el.addEventListener("click", onClick, true);
      return () => {
        el.removeEventListener("pointerdown", onDown);
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
        el.removeEventListener("click", onClick, true);
      };
    });
    return () => offs.forEach((off) => off());
  }, []);

  /* Phone sticky bar: only after the main Check Out button has scrolled away,
     and hidden again while any Check Out / Try It Now button is on screen. */
  useEffect(() => {
    const ctas = Array.from(document.querySelectorAll<HTMLElement>(".mk-page .mk-cta"));
    const main = document.querySelector<HTMLElement>("#mk-main-cta");
    if (!main || typeof IntersectionObserver === "undefined") return;
    const seen = new Set<Element>();
    const update = () => setShowSticky(seen.size === 0 && main.getBoundingClientRect().bottom < 0);
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => (e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)));
      update();
    });
    ctas.forEach((c) => io.observe(c));
    window.addEventListener("scroll", update, { passive: true });
    return () => { io.disconnect(); window.removeEventListener("scroll", update); };
  }, []);

  const checkout = () => {
    addToCart({
      id: `him-${bundle.id}`,
      variant: "him",
      bundleId: bundle.id,
      name: "Desire for <em>Men</em>",
      meta: `${bundle.name} · ${bundle.supply}`,
      tag: "For Him",
      unitPrice: bundle.price,
      image: PRODUCT_IMAGES_HIM[0].src,
      isBundle: bundle.id > 1,
      bundleSize: bundle.id,
      basePrice: 899,
      originalPrice: bundle.original,
      bundleLabel: bundle.name,
    });
    navigate({ to: "/cart" });
  };

  const scrollToBuy = () => {
    document.getElementById("mk-buy")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="mk-page">
      {/* Offer bar */}
      <div className="mk-offer">
        <span className="mk-offer-claim">CLAIM YOUR OFFER </span><span className="mk-offer-pill">UP TO {pctOff(BUNDLES_HIM[2].price, BUNDLES_HIM[2].original)}% OFF</span> + {peso(FREEBIES_TOTAL_WORTH)} <span className="mk-offer-in">IN </span>FREE E-BOOKS
      </div>

      <ProductNav />

      {/* Quote marquee */}
      <div className="mk-quotes" aria-label="What customers say">
        <div className="mk-quotes-track">
          {[0, 1].map((rep) => (
            <div className="mk-quotes-group" key={rep} aria-hidden={rep === 1}>
              {QUOTES.map((q, i) => (
                <span className="mk-quote" key={i}>
                  “{q.text.replace(/[."]+$/, "")}” <span className="mk-quote-dot">●</span> <span className="mk-quote-name">{q.author}</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      <main>
        {/* HERO */}
        <section className="mk-hero" id="mk-buy">
          <div className="mk-hero-grid">
            {/* Gallery */}
            <div className="mk-gallery">
              <div
                className="mk-main-img"
                onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
                onTouchEnd={(e) => {
                  if (touchX.current === null) return;
                  const d = touchX.current - e.changedTouches[0].clientX;
                  if (Math.abs(d) > 50) (d > 0 ? next : prev)();
                  touchX.current = null;
                }}
              >
                {img !== 0 && <span className="mk-img-badge">GET {pctOff(bundle.price, bundle.original)}% OFF</span>}
                <img src={images[img].src} alt={`Desire for Men, ${images[img].label}`} width={700} height={700} loading="eager" fetchPriority="high" />
                <button type="button" className="mk-arrow mk-arrow-l" onClick={prev} aria-label="Previous picture"><ChevronLeft size={22} /></button>
                <button type="button" className="mk-arrow mk-arrow-r" onClick={next} aria-label="Next picture"><ChevronRight size={22} /></button>
              </div>
              <div className="mk-thumbs mk-drag">
                {images.map((im, i) => (
                  <button key={im.src} type="button" className={`mk-thumb${i === img ? " active" : ""}`} onClick={() => setImg(i)} aria-label={`View ${im.label}`}>
                    <img src={im.thumb} alt="" width={96} height={96} loading="lazy" />
                  </button>
                ))}
              </div>
              <div className="mk-mini-reviews mk-drag">
                {HEALTH_REVIEWS.map((r, i) => (
                  <div className="mk-mini-review" key={i}>
                    <p>
                      {r.quote.map((p, j) => (p.em ? <strong key={j}>{p.text}</strong> : <span key={j}>{p.text}</span>))}
                    </p>
                    <div className="mk-mini-foot">
                      <Stars size={13} />
                      <span><ShieldCheck size={13} /> {r.author}</span>
                    </div>
                  </div>
                ))}
              </div>
              <Link to="/our-science" preload="intent" className="mk-outline-btn">View Third Party Results</Link>
            </div>

            {/* Buy panel */}
            <div className="mk-panel">
              <div className="mk-eyebrow">DESIRE FOR MEN</div>
              <h1 className="mk-title">Boost Daily Natural <em>Testosterone</em> Support</h1>
              <p className="mk-subtitle">2 Chocolate Gummies a Day for Energy, Stamina &amp; Focus</p>
              <a href="#mk-reviews" className="mk-rating" onClick={() => setTab("reviews")}>
                <Stars /> <span><strong>4.8</strong> · <u>16,225 verified reviews</u></span>
              </a>

              <div className="mk-price-row">
                <div>
                  <div className="mk-price">
                    {peso(bundle.price)} <s>{peso(bundle.original)}</s>
                  </div>
                  <div className="mk-price-sub">+ FREE, DISCREET SHIPPING</div>
                </div>
                <div className="mk-price-right">
                  <span className="mk-save-pill">SAVE {pctOff(bundle.price, bundle.original)}%</span>
                  <div className="mk-price-sub">ONLY {peso(bundle.perDay)} / DAY</div>
                </div>
              </div>

              <p className="mk-desc">
                Desire for Men is your daily, natural way to support healthy testosterone. Just 2 sugar-free chocolate gummies a day to help you feel stronger, sharper and more energized, from morning to night.
              </p>

              <ul className="mk-checks">
                {BENEFITS.map((b) => (
                  <li key={b}><span className="mk-check"><Check size={12} strokeWidth={3.5} /></span>{b}</li>
                ))}
              </ul>

              {/* Bottles */}
              <div className="mk-label">CHOOSE HOW MANY BOTTLES</div>
              <div className="mk-bundles" role="radiogroup" aria-label="Choose how many bottles">
                {BUNDLES_HIM.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    role="radio"
                    aria-checked={bundleId === b.id}
                    className={`mk-bundle${bundleId === b.id ? " active" : ""}`}
                    onClick={() => setBundleId(b.id)}
                  >
                    {b.isPopular && <span className="mk-bundle-flag">MOST POPULAR</span>}
                    {!b.isPopular && b.id > 1 && <span className="mk-bundle-flag soft">SAVE {pctOff(b.price, b.original)}%</span>}
                    <span className="mk-radio" aria-hidden />
                    <span className="mk-bundle-info">
                      <span className="mk-bundle-name">{b.name}</span>
                      <span className="mk-bundle-meta">{b.supply} · {b.tierSub.startsWith("+") ? b.tierSub.replace("+", "+ ") : "no freebies"}</span>
                    </span>
                    <span className="mk-bundle-prices">
                      <span className="mk-bundle-price">{peso(b.price)}</span>
                      <s>{peso(b.original)}</s>
                    </span>
                  </button>
                ))}
              </div>

              {/* Free gifts */}
              <div className="mk-gifts">
                <button type="button" className="mk-gifts-head" onClick={() => setGiftsOpen((o) => !o)} aria-expanded={giftsOpen}>
                  <span>FREE GIFTS: ARRIVE WITH YOUR ORDER <em>({unlocked.length} of {FREEBIES.length})</em></span>
                  <ChevronDown size={18} className={giftsOpen ? "open" : ""} />
                </button>
                {giftsOpen && (
                  <>
                    <div className="mk-gift-grid mk-drag">
                      {GIFTS.map((f) => {
                        const on = bundleId >= f.unlockHim;
                        return (
                          <div className={`mk-gift${on ? "" : " locked"}`} key={f.id}>
                            <div className="mk-gift-img">
                              <img src={f.img} alt={f.title} loading="lazy" width={90} height={90} draggable={false} />
                              {!on && <span className="mk-gift-lock"><Lock size={14} /></span>}
                            </div>
                            <span className="mk-gift-free">{on ? "FREE" : `${f.unlockHim} BOTTLES`}</span>
                            <span className="mk-gift-title">{f.title}</span>
                          </div>
                        );
                      })}
                    </div>
                    {bundleId < 3 && (
                      <button type="button" className="mk-gift-nudge" onClick={() => setBundleId(3)}>
                        🔓 Get all {FREEBIES.length} e-books (worth {peso(FREEBIES_TOTAL_WORTH)}) with 3 Bottles, only {peso(BUNDLES_HIM[2].price - bundle.price)} more →
                      </button>
                    )}
                  </>
                )}
              </div>

              <button type="button" className="mk-cta" id="mk-main-cta" onClick={checkout}>
                CHECK OUT NOW <ArrowRight size={22} />
              </button>

              <div className="mk-trust">
                <div><Wallet size={20} /><span>Cash on Delivery<br />Available</span></div>
                <div><Truck size={20} /><span>Free &amp; Discreet<br />Shipping</span></div>
                <div><ShieldCheck size={20} /><span>Doctor-Formulated<br />FDA-Approved</span></div>
              </div>
              <p className="mk-fine">Each bottle is a 30-day supply (2 gummies daily). Ships in plain, unbranded packaging.</p>
            </div>
          </div>
        </section>

        {/* Tabs: what to expect / faq / reviews */}
        <section className="mk-tabs-section">
          <div className="mk-tabs" role="tablist">
            {([
              ["expect", "What to Expect"],
              ["faq", "FAQs"],
              ["reviews", "Reviews"],
            ] as const).map(([id, label]) => (
              <button key={id} type="button" role="tab" aria-selected={tab === id} className={tab === id ? "active" : ""} onClick={() => setTab(id)}>
                {label}
              </button>
            ))}
          </div>
          <div className="mk-tab-body">
            {tab === "expect" && (
              <>
                <h2>Your First 90 Days</h2>
                <div className="mk-timeline">
                  {TIMELINE.map((t) => (
                    <div key={t.day}>
                      <div className="mk-tl-day"><t.icon size={18} /> {t.day}</div>
                      <ul>{t.points.map((p) => <li key={p}>{p}</li>)}</ul>
                    </div>
                  ))}
                </div>
              </>
            )}
            {tab === "faq" && (
              <div className="mk-tab-faq">
                {FAQS.slice(0, 4).map((f) => (
                  <div key={f.q}><h3>{f.q}</h3><p>{f.a}</p></div>
                ))}
              </div>
            )}
            {tab === "reviews" && (
              <div className="mk-tab-faq">
                {HEALTH_REVIEWS.map((r, i) => (
                  <div key={i}>
                    <Stars size={14} />
                    <p>{r.quote.map((p) => p.text).join("")}</p>
                    <h3>{r.author}</h3>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Ingredients */}
        <section className="mk-ingredients">
          <div className="mk-wrap">
            <h2 className="mk-h2 light">{men.length} Ingredients<br /><em>2 Daily Gummies</em></h2>
            <p className="mk-lead light">Plant-based ingredients in research-backed amounts, chosen to support testosterone, energy and focus.</p>
          </div>
          <div className="mk-ing-row mk-drag">
            {men.map((ing) => (
              <article className="mk-ing" key={ing.name}>
                <div className="mk-ing-top"><span>NO. {ing.number}</span><span>{ing.amount.replace(" per serving", "").toUpperCase()}</span></div>
                <h3>{ing.name}</h3>
                <img src={ingImg(ing.number)} alt={ing.name} loading="lazy" width={600} height={600} draggable={false} />
                <p>{ING_DESC[ing.number] ?? ing.desc}</p>
              </article>
            ))}
          </div>
        </section>

        {/* Comparison */}
        <section className="mk-section">
          <div className="mk-wrap mk-diff-head">
            <div>
              <h2 className="mk-h2">The Desire <em>Difference</em></h2>
              <p className="mk-lead">Desire is not your typical testosterone booster. It's a daily, natural gummy made for long-term balance, not a one-time quick fix.</p>
            </div>
            <button type="button" className="mk-cta small mk-diff-cta-top" onClick={scrollToBuy}>TRY IT NOW <ArrowRight size={18} /></button>
          </div>
          <div className="mk-compare" role="table" aria-label="Desire compared with pill-type boosters">
            <div className="mk-compare-row head" role="row">
              <span role="columnheader" />
              <span role="columnheader" className="mk-col-desire">
                <img src="https://hub.stalliondigitalteam.app/w/3b8bed7d-28c4-4297-a828-d3ffd6f76fbe/wellnessofcouples/desire-logo-black.webp" alt="DESIRE" width={110} height={36} />
              </span>
              <span role="columnheader">Pill-Type<br />Boosters</span>
            </div>
            {COMPARE.map((c) => (
              <div className="mk-compare-row" role="row" key={c.label}>
                <span role="cell" className="mk-compare-label">{c.label}</span>
                <span role="cell" className="mk-col-desire"><span className="mk-ico ok"><Check size={14} strokeWidth={3} /></span>{c.desire}</span>
                <span role="cell" className="mk-col-other"><span className="mk-ico no"><X size={14} strokeWidth={3} /></span>{c.others}</span>
              </div>
            ))}
          </div>
          <button type="button" className="mk-cta mk-diff-cta-bottom" onClick={scrollToBuy}>TRY IT NOW <ArrowRight size={20} /></button>
        </section>

        {/* Problem */}
        <section className="mk-section mk-problem">
          <div className="mk-wrap mk-problem-grid">
            <div>
              <h2 className="mk-h2">Feeling Run Down Is More Common Than You Think</h2>
              <p className="mk-lead">
                Long hours at work. Bills. Family. Too little sleep. Little by little, your energy, focus and drive slip away, and many men just write it off as "getting older." It doesn't have to stay that way.
              </p>
            </div>
            <div className="mk-pain-grid four">
              {PAINS.map((p) => (
                <figure key={p.title}>
                  <img src={p.img} alt={p.title} loading="lazy" width={300} height={300} />
                  <figcaption>{p.title}</figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>

        {/* Real couples */}
        <section className="mk-section mk-dark">
          <h2 className="mk-h2 light center">Trusted by Real <em>Filipino Men</em> and Their Families</h2>
          <div className="mk-story-row mk-drag">
            {STORIES.map((s) => (
              <article className="mk-story" key={s.name}>
                <h3>{s.name.toUpperCase()}</h3>
                <span className="mk-story-meta">{s.meta}</span>
                <img src={s.img} alt={s.name} loading="lazy" width={600} height={600} draggable={false} />
                <p>“{s.quote}”</p>
              </article>
            ))}
            {HEALTH_REVIEWS.map((r) => (
              <article className="mk-story mk-story-quote" key={r.author}>
                {REVIEW_IMG[r.author] && <img src={REVIEW_IMG[r.author]} alt="Desire for Men in daily life" loading="lazy" width={600} height={450} draggable={false} />}
                <Stars size={15} />
                <p>{r.quote.map((p, j) => (p.em ? <strong key={j}>{p.text}</strong> : <span key={j}>{p.text}</span>))}</p>
                <h3>{r.author.toUpperCase()}</h3>
                <span className="mk-story-meta">Verified buyer</span>
              </article>
            ))}
          </div>
        </section>

        {/* Commitment */}
        <section className="mk-commit">
          <h2 className="mk-h2 center">We Commit When <em>You Commit</em></h2>
          <p className="mk-lead center">
            Take Desire every day for the full 30 days. If you showed up and still felt no change in your energy, message us. We reply within 24 hours and we'll make it right.
          </p>
          <button type="button" className="mk-cta small" onClick={scrollToBuy}>TRY IT NOW <ArrowRight size={18} /></button>
        </section>

        {/* Kit includes */}
        <section className="mk-section mk-kit">
          <div className="mk-kit-grid">
          <div className="mk-wrap">
            <div className="mk-kit-eyebrow">{peso(FREEBIES_TOTAL_WORTH)} IN FREE E-BOOKS</div>
            <h2 className="mk-h2">Your Order Includes:</h2>
            <div className="mk-kit-list">
              <div className="mk-kit-item main">
                <span><strong>Desire for Men, {bundle.name}</strong><small>{bundle.supply}</small></span>
                <span>{peso(bundle.price)} <s>{peso(bundle.original)}</s></span>
              </div>
              {GIFTS.map((f) => {
                const on = bundleId >= f.unlockHim;
                return (
                  <div className={`mk-kit-item${on ? "" : " off"}`} key={f.id}>
                    <span>E-Book: {f.title}</span>
                    <span>{on ? "Free" : `With ${f.unlockHim} bottles`}</span>
                  </div>
                );
              })}
              <div className="mk-kit-item">
                <span>Discreet, plain-box shipping</span>
                <span>Free</span>
              </div>
              <div className="mk-kit-item">
                <span>Cash on Delivery</span>
                <span>Available</span>
              </div>
            </div>
            <div className="mk-kit-switch">
              {BUNDLES_HIM.map((b) => (
                <button key={b.id} type="button" className={bundleId === b.id ? "active" : ""} onClick={() => setBundleId(b.id)}>{b.name}</button>
              ))}
            </div>
            <button type="button" className="mk-cta" onClick={checkout}>CHECK OUT NOW <ArrowRight size={22} /></button>
          </div>
          <img className="mk-kit-img" src={KIT_IMAGE} alt="Desire for Men bottles with the free e-books" loading="lazy" width={640} height={640} />
          </div>
        </section>

        {/* Reviews */}
        <section className="mk-section" id="mk-reviews">
          <div className="mk-wrap">
            <div className="mk-rev-head">
              <div className="mk-rev-score">4.8</div>
              <div>
                <Stars size={22} />
                <div className="mk-rev-count">16,225 verified reviews</div>
              </div>
            </div>
            <div className="mk-rev-grid mk-drag">
              {HEALTH_REVIEWS.map((r, i) => (
                <article className="mk-rev" key={i}>
                  <div className="mk-rev-top"><Stars size={14} /><span className="mk-rev-tag">{r.variant}</span></div>
                  <p>{r.quote.map((p, j) => (p.em ? <strong key={j}>{p.text}</strong> : <span key={j}>{p.text}</span>))}</p>
                  <span className="mk-rev-name"><ShieldCheck size={14} /> {r.author} · Verified buyer</span>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="mk-section mk-faq">
          <div className="mk-wrap mk-faq-grid">
            <h2 className="mk-h2">Questions?<br /><em>We're Here to Help.</em></h2>
            <div className="mk-faq-list">
              {FAQS.map((f, i) => (
                <div className={`mk-faq-item${openFaq === i ? " open" : ""}`} key={f.q}>
                  <button type="button" onClick={() => setOpenFaq(openFaq === i ? null : i)} aria-expanded={openFaq === i}>
                    {f.q} <ChevronDown size={18} />
                  </button>
                  {openFaq === i && <p>{f.a}</p>}
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />

      {/* Phone: sticky checkout */}
      <div className={`mk-sticky${showSticky ? " show" : ""}`} aria-hidden={!showSticky}>
        <button type="button" onClick={checkout} tabIndex={showSticky ? 0 : -1}>
          GET {pctOff(bundle.price, bundle.original)}% OFF <ArrowRight size={20} />
        </button>
      </div>
    </div>
  );
}
