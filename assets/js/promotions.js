(() => {
  "use strict";

  const TIME_ZONE = "America/Detroit";
  const MANUAL_CAMPAIGN = null;

  const BRAND_HERO = {
    image: "assets/img/lemon-wookie-dutch-deli-hero.jpg",
    fallback: "assets/img/dutch-deli-oct.jpg",
    position: "center",
    size: "contain",
    href: "#deli",
    ariaLabel: "Lemon Wookie is now at the Dutch Deli. Premium flower from Dutch Touch Genetics."
  };

  const PROMOTIONS = {
    default: {
      enabled: true,
      banner: {
        headline: "THE DUTCH DELI · WEIGHED FRESH",
        products: "AWARD-WINNING DUTCH TOUCH GENETICS",
        offer: "EXPLORE TODAY'S TOP DEALS"
      },
      popup: {
        id: "flower-of-life-exclusive-drop",
        enabled: true,
        frequency: "daily",
        delay: 8000,
        type: "image",
        tabText: "FLOWER OF LIFE DROP",
        image: "assets/img/flower-of-life-popup.jpg",
        alt: "Flower of Life: Purple Haze and Detroit Runtz. 3.5g flower $30, half ounce flower $85, 1g pre-roll $10, five-pack $20.",
        href: "#deals",
        ariaLabel: "View the Flower of Life exclusive drop and Green Labs deals"
      }
    },
    batchWednesday: {
      enabled: true,
      banner: {
        headline: "BATCH WEDNESDAY",
        products: "BATCH SIGNATURE 4G — $45 or 2/$80",
        offer: "25% OFF BATCH PRODUCTS"
      },
      popup: {
        id: "batch-wednesday-weekly-v2",
        enabled: false,
        frequency: "daily",
        delay: 10000,
        type: "deals",
        tabText: "BATCH WEDNESDAY",
        headline: "BATCH WEDNESDAY",
        subhead: "BATCH PRODUCTS — 25% OFF · TAX NOT INCLUDED",
        items: [
          "💨 Batch products — 25% OFF",
          "💨 Batch Signature 4g Disposable — $45 or 2/$80",
          "🌿 Death By Funk Shake — $10 OUNCE"
        ],
        href: "#deals",
        ariaLabel: "View Batch Wednesday and current deals"
      }
    },
    thirstyThursday: {
      enabled: true,
      banner: {
        headline: "THIRSTY THURSDAY",
        products: "THC DRINKS",
        offer: "20% OFF"
      },
      popup: {
        id: "thirsty-thursday-v2",
        enabled: false,
        frequency: "daily",
        delay: 10000,
        type: "deals",
        tabText: "THIRSTY THURSDAY",
        headline: "THIRSTY THURSDAY",
        subhead: "DRINK DEALS · TAX NOT INCLUDED",
        items: [
          "🥤 THC Drinks — 20% OFF",
          "🌿 Dutch Daylight Hash D — $10 OUNCE",
          "🌿 Death By Funk Shake — $10 OUNCE"
        ],
        href: "#deals",
        ariaLabel: "View Thirsty Thursday drink and current deals"
      }
    }
  };

  
const WEEKLY_SCHEDULE = { 3: "batchWednesday", 4: "thirstyThursday" };
  const dateParts = () => Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: TIME_ZONE, year: "numeric", month: "2-digit", day: "2-digit", weekday: "long", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date()).filter(p => p.type !== "literal").map(p => [p.type, p.value]));
  const weekday = () => ({Sunday:0, Monday:1, Tuesday:2, Wednesday:3, Thursday:4, Friday:5, Saturday:6})[dateParts().weekday];
  const localStamp = () => { const p = dateParts(); return Number(`${p.year}${p.month}${p.day}${p.hour}${p.minute}`); };
  function updateAnniversaryTeaser() {
    const teaser = document.getElementById("anniversaryTeaser");
    const now = localStamp();
    if (teaser) { teaser.hidden = now >= 202611160000; teaser.textContent = ""; }
  }

  function applySeasonalTheme() {
    const {month, day} = dateParts();
    const halloweenActive = month === "10" && Number(day) >= 27 && Number(day) <= 31;
    const anniversaryActive = month === "11" && Number(day) >= 10 && Number(day) <= 15;
    document.body?.classList.toggle("halloween-theme", halloweenActive);
    document.body?.classList.toggle("anniversary-theme", anniversaryActive);
  }
  const activeName = () => { const p = dateParts(); if (MANUAL_CAMPAIGN && PROMOTIONS[MANUAL_CAMPAIGN]?.enabled) return MANUAL_CAMPAIGN; const scheduled = WEEKLY_SCHEDULE[weekday()]; return PROMOTIONS[scheduled]?.enabled ? scheduled : "default"; };
  const getStored = key => { try { return localStorage.getItem(key); } catch { return null; } };
  const setStored = (key, value) => { try { localStorage.setItem(key, value); } catch {} };

  function updateBanner(banner) { if (!banner) return; const p = dateParts(); ["headline", "products", "offer"].forEach(part => document.querySelectorAll(`[data-promo-banner-part="${part}"]`).forEach(el => el.textContent = banner[part] || "")); }

  function updateBrandHeroCopy() {
    const badge = document.querySelector(".hero__badge-text"); if (badge) badge.textContent = "CRAFT CANNABIS & CURATED BRANDS";
    const title = document.querySelector(".hero__title"); if (title) title.textContent = "MICHIGAN STARTS HERE.";
    const award = document.querySelector(".hero__copy .badge--award"); if (award) award.style.display = "none";
    const sub = document.querySelector(".hero__sub"); if (sub) sub.textContent = "Independent. Award-winning. Different by design. Green Labs brings together exceptional cannabis, Michigan’s most sought-after brands, and a team that actually knows the products we sell.";
    const buttons = document.querySelectorAll(".hero__cta .hero__btn");
    if (buttons[0]) { buttons[0].textContent = "Shop Online"; buttons[0].setAttribute("data-open-shop", "rec"); buttons[0].removeAttribute("data-scroll"); buttons[0].onclick = null; }
    if (buttons[1]) { buttons[1].textContent = "Explore Deli"; buttons[1].removeAttribute("data-open-shop"); buttons[1].setAttribute("data-scroll", "#deli"); buttons[1].onclick = () => document.querySelector("#deli")?.scrollIntoView({behavior:"smooth", block:"start"}); }
    if (buttons[2]) buttons[2].textContent = "Today's Deals";

    const hiddenDeliStrains = new Set(["super silver hashplant", "hash d"]);
    document.querySelectorAll(".deli-card").forEach(card => {
      const name = card.querySelector(".deli-card__label h3")?.textContent.trim().toLowerCase();
      if (hiddenDeliStrains.has(name)) card.closest(".deli-card-wrapper")?.remove() || card.remove();
    });

  }

  function updateHero(hero) {
    const link = document.getElementById("promoHeroLink"), image = document.getElementById("promoHeroImage");
    if (link) { link.href = hero.href || "#deli"; link.setAttribute("aria-label", hero.ariaLabel || "Explore the Green Labs Deli"); link.removeAttribute("data-open-deals"); link.removeAttribute("data-open-shop"); link.removeAttribute("data-scroll"); if ((hero.href || "") === "#deals") link.setAttribute("data-open-deals", ""); link.querySelector(".promo-hero-shop-cta")?.remove(); }
    if (image) {
      const setBackground = src => { image.style.backgroundImage = `url("${src}")`; };
      image.dataset.heroSource = hero.image;
      setBackground(hero.image);
      if (hero.fallback) {
        const probe = new Image();
        probe.onerror = () => {
          if (image.dataset.heroSource === hero.image) setBackground(hero.fallback);
        };
        probe.src = hero.image;
      }
      image.style.backgroundPosition = hero.position || "center"; image.style.backgroundSize = hero.size || "cover"; image.style.backgroundRepeat = "no-repeat"; image.setAttribute("aria-label", hero.ariaLabel || "Green Labs Deli hero");
    }
  }
  function initHeroCarousel(firstSlide) {
    const controls = document.getElementById("promoHeroControls");
    if (!controls || firstSlide.image !== BRAND_HERO.image) {
      updateHero(firstSlide);
      return;
    }

    const slides = [firstSlide, {
      image: "assets/img/doghouse-farms-limited-deli-drop.webp",
      size: "cover",
      href: "#deli",
      ariaLabel: "Doghouse Farms limited deli drop. Gratiot Gold and Petrol Parfait exclusive flower, while supplies last."
    }, {
      image: "assets/img/glacier-eighths.webp",
      size: "contain",
      href: "#deli",
      ariaLabel: "Glacier $20 eighths at the Dutch Deli. Featured strains include Blueberry Muffin, Super Boof, and Maui Wowie 2.0."
    }, {
      image: "assets/img/first-class-funk-deli-hero.webp",
      size: "contain",
      href: "#deli",
      ariaLabel: "Franklin Fields First Class Funk is now at the Dutch Deli."
    }, {
      image: "assets/img/flower-of-life-hero.jpg",
      size: "contain",
      href: "#deals",
      ariaLabel: "Flower of Life exclusive drop at Green Labs. Purple Haze and Detroit Runtz available while supplies last."
    }, {
      image: "assets/img/dutch-deli-oct.jpg",
      size: "contain",
      href: "#deli",
      ariaLabel: "Explore the Dutch Deli flower selection at Green Labs"
    }, {
      image: "assets/img/twelve-days-christmas-hero.webp",
      size: "cover",
      href: "#deals",
      ariaLabel: "Green Labs 12 Days of Christmas. Giveaways, promos, presents, deals, and drops coming soon."
    }];
    const carousel = controls.parentElement;
    const toggle = document.getElementById("promoHeroToggle");
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let playing = !motion.matches;
    let current = 0;
    let timer;

    const heroImage = document.getElementById("promoHeroImage");
    const outgoing = document.createElement("div");
    outgoing.setAttribute("aria-hidden", "true");
    outgoing.hidden = true;
    Object.assign(outgoing.style, {
      position: "absolute",
      inset: "0",
      borderRadius: "inherit",
      pointerEvents: "none"
    });
    if (getComputedStyle(heroImage).position === "static") {
      heroImage.style.position = "relative";
    }
    heroImage.append(outgoing);
    const nextArtwork = new Image();
    nextArtwork.src = slides[1].image;
    let transition;

    function showSlide(index) {
      const next = (index + slides.length) % slides.length;
      transition?.cancel();
      outgoing.hidden = true;

      if (next !== current && !motion.matches && typeof outgoing.animate === "function") {
        const previous = heroImage.style;
        Object.assign(outgoing.style, {
          backgroundImage: previous.backgroundImage,
          backgroundPosition: previous.backgroundPosition,
          backgroundSize: previous.backgroundSize,
          backgroundRepeat: previous.backgroundRepeat
        });
        outgoing.hidden = false;
        transition = outgoing.animate([{ opacity: 1 }, { opacity: 0 }], {
          duration: 520,
          easing: "ease-in-out"
        });
        transition.onfinish = () => { outgoing.hidden = true; };
      }

      current = next;
      updateHero(slides[current]);
    }

    function scheduleRotation() {
      window.clearInterval(timer);
      toggle.textContent = playing ? "Ⅱ" : "▶";
      toggle.setAttribute("aria-label", playing ? "Pause slideshow" : "Play slideshow");
      if (playing && !document.hidden && !carousel.matches(":hover, :focus-within")) {
        timer = window.setInterval(() => showSlide(current + 1), 7000);
      }
    }

    controls.addEventListener("click", event => {
      const button = event.target.closest("button");
      if (!button) return;
      if (button === toggle) {
        playing = !playing;
      } else {
        showSlide(current + Number(button.dataset.direction));
      }
      scheduleRotation();
    });
    carousel.addEventListener("pointerenter", scheduleRotation);
    carousel.addEventListener("pointerleave", scheduleRotation);
    carousel.addEventListener("focusin", scheduleRotation);
    carousel.addEventListener("focusout", () => window.setTimeout(scheduleRotation, 0));
    document.addEventListener("visibilitychange", scheduleRotation);
    motion.addEventListener("change", () => {
      if (motion.matches) {
        playing = false;
        transition?.cancel();
        outgoing.hidden = true;
      }
      scheduleRotation();
    });
    showSlide(0);
    controls.hidden = false;
    scheduleRotation();
  }

  const escapeHtml = value => String(value ?? "").replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[char]);
  function updatePopup(popup) { const wrap = document.getElementById("weeklyPromoPopup"); if (!popup || popup.enabled === false) { if (wrap) wrap.hidden = true; return; } const link = document.getElementById("weeklyPromoLink"), image = document.getElementById("weeklyPromoImage"), video = document.getElementById("weeklyPromoVideo"), label = document.getElementById("weeklyPromoTabLabel"); if (!link || !image || !video) return; if (label) label.textContent = popup.tabText || "SEE TODAY'S SPECIAL"; const destination = popup.href || "#deals"; link.href = destination; link.setAttribute("aria-label", popup.ariaLabel || "View Green Labs promotion"); destination === "#deals" ? link.setAttribute("data-open-deals", "") : link.removeAttribute("data-open-deals"); if (popup.type === "deals") { video.pause(); video.hidden = true; video.removeAttribute("src"); image.hidden = true; const items = [...(Array.isArray(popup.items) ? popup.items : []), ...(weekday() === 5 ? (popup.fridayItems || []).map(item => `FRIDAY ONLY: ${item}`) : [])], primary = items.slice(0,3), secondary = items.slice(3); link.innerHTML = `<div style="background:linear-gradient(145deg,#07110d,#0b1d16);color:#fff;padding:20px 18px 18px;border-radius:22px;border:1px solid rgba(46,248,187,.28);box-shadow:0 20px 55px rgba(0,0,0,.45);font-family:Inter,system-ui,sans-serif;min-width:min(84vw,360px);max-width:380px;max-height:calc(100dvh - 100px);overflow-y:auto;box-sizing:border-box;"><div style="font-size:10px;font-weight:900;letter-spacing:.16em;color:#2ef8bb;margin-bottom:7px;">${escapeHtml(popup.subhead || "GREEN LABS")}</div><div style="font-family:Cinzel,serif;font-size:22px;font-weight:900;line-height:1.05;margin-bottom:14px;">${escapeHtml(popup.headline || "BEST DEALS")}</div><div style="display:grid;gap:8px;margin-bottom:12px;">${primary.map(item => `<div style="padding:10px 11px;border-radius:12px;background:rgba(214,163,74,.12);border:1px solid rgba(214,163,74,.34);font-size:13px;font-weight:900;line-height:1.25;">${escapeHtml(item)}</div>`).join("")}</div><div style="display:grid;gap:6px;">${secondary.map(item => `<div style="font-size:11px;font-weight:750;line-height:1.25;color:rgba(255,255,255,.82);padding:0 2px;">• ${escapeHtml(item)}</div>`).join("")}</div><div style="margin-top:14px;font-size:11px;font-weight:900;letter-spacing:.08em;color:#2ef8bb;">SEE ALL DEALS →</div><div style="margin-top:6px;font-size:9px;color:rgba(255,255,255,.48);">All prices pre-tax. While supplies last.</div></div>`; return; } if (popup.type === "video" && popup.video) { image.hidden = true; video.hidden = false; video.src = popup.video; video.poster = popup.poster || ""; video.load(); video.play().catch(() => {}); } else { video.pause(); video.hidden = true; video.removeAttribute("src"); video.load(); image.hidden = false; image.src = popup.image || ""; image.alt = popup.alt || ""; } }
  const dateKey = () => { const p = dateParts(); return `${p.year}-${p.month}-${p.day}`; };
  const storageKey = (popup, name) => `greenLabsWeeklyPromo_${popup.id || name}_${popup.frequency === "daily" ? dateKey() : "campaign"}`;
  function closePopup() { const wrap = document.getElementById("weeklyPromoPopup"), video = document.getElementById("weeklyPromoVideo"); if (!wrap) return; wrap.classList.remove("is-open"); wrap.classList.add("is-collapsed"); wrap.querySelector(".weekly-promo__tab")?.setAttribute("aria-expanded", "false"); if (video && !video.hidden) video.pause(); }
  function burstAnniversaryConfetti(wrap) {
    if (!["anniversaryWeekend"].includes(window.GreenLabsPromotion?.name) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const colors = ["#d6a34a", "#fff6dc", "#1e7041", "#f1bc55"];
    for (let i = 0; i < 30; i += 1) {
      const piece = document.createElement("span");
      piece.className = "anniversary-confetti";
      piece.style.setProperty("--x", `${(Math.random() - .5) * 300}px`);
      piece.style.setProperty("--y", `${-35 - Math.random() * 210}px`);
      piece.style.setProperty("--r", `${Math.round(Math.random() * 720 - 360)}deg`);
      piece.style.setProperty("--delay", `${Math.random() * 90}ms`);
      piece.style.backgroundColor = colors[i % colors.length];
      wrap.append(piece);
      piece.addEventListener("animationend", () => piece.remove(), {once:true});
    }
  }
  function expandPopup() { const wrap = document.getElementById("weeklyPromoPopup"); if (!wrap) return; const wasOpen = wrap.classList.contains("is-open"); wrap.hidden = false; wrap.classList.add("is-open"); wrap.classList.remove("is-collapsed"); wrap.querySelector(".weekly-promo__tab")?.setAttribute("aria-expanded", "true"); if (!wasOpen) burstAnniversaryConfetti(wrap); }
  function initPopupControls() { const wrap = document.getElementById("weeklyPromoPopup"), link = document.getElementById("weeklyPromoLink"); if (!wrap) return; wrap.querySelector(".weekly-promo__tab")?.addEventListener("click", () => wrap.classList.contains("is-open") ? closePopup() : expandPopup()); wrap.querySelectorAll("[data-close-weekly-promo]").forEach(el => el.addEventListener("click", closePopup)); link?.addEventListener("click", closePopup); document.addEventListener("keydown", e => { if (e.key === "Escape" && !wrap.hidden) closePopup(); }); }
  function showPopup(popup, name) { if (!popup || popup.enabled === false) return; const wrap = document.getElementById("weeklyPromoPopup"); if (!wrap) return; wrap.hidden = false; wrap.classList.remove("is-open"); wrap.classList.add("is-collapsed"); }

  const BLACK_FRIDAY_HERO = {
    ...BRAND_HERO,
    image: "assets/img/dutch-deli-oct.jpg",
    ariaLabel: "Green Labs Dutch Deli flower selection"
  };

  const DELI_DROP = "SKY LOTUS & HASH D #16 NOW AVAILABLE";

  async function showBlackFridayDeals(name) {
    const popup = {
      id: "black-friday-weekend-2026",
      type: "deals",
      tabText: "SEE TOP DEALS",
      headline: "Today's Top Deals",
      href: "#deals",
      ariaLabel: "View all Green Labs deals",
      items: []
    };

    try {
      const response = await fetch("./deals.json", { cache: "no-store" });
      if (!response.ok) throw new Error(`Deals request failed (${response.status})`);
      const { deals } = await response.json();
      const allItems = deals.flatMap(({ groups = [] }) => groups.flatMap(({ items = [] }) => items));
      const featured = [
        "Hash D — $10/oz",
        "DTG Indoor Shake — $25/oz",
        "269 1g Full Flower Pre-Rolls — $1 each",
        "Choice Gummies — $4 each or 5/$18",
        "Mix & Match Carts — 5/$35",
        "True North One Hitters — 10/$35",
        "Redbud Roots Full Spectrum — $10 or 3/$25"
      ];
      popup.items = featured.map(label => allItems.find(item => item.startsWith(label))).filter(Boolean);
      if (localStamp() >= 202611300000 && localStamp() < 202612010000) {
        popup.headline = "CYBER MONDAY TOP DEALS";
        popup.items.unshift("20% OFF ONLINE ORDERS — CYBER MONDAY ONLY!");
      }
    } catch (error) {
      console.warn("[Green Labs Promotions] Unable to load featured deals", error);
    }

    window.GreenLabsPromotion.popup = popup;
    updatePopup(popup);
    showPopup(popup, name);
  }

  function init() {
    applySeasonalTheme();
    updateAnniversaryTeaser();

    const name = activeName();
    const campaign = PROMOTIONS[name] || PROMOTIONS.default;
    const now = localStamp();
    const blackFridayWeekend = now >= 202611280000 && now < 202612010000;
    const cyberMonday = now >= 202611300000 && now < 202612010000;
    const popup = null;

    window.GreenLabsPromotion = { name, campaign, popup, promotions: PROMOTIONS };
    updateBrandHeroCopy();
    updateBanner({
      headline: "LEMON WOOKIE",
      products: "NOW BACK ON DELI!",
      offer: "PREMIUM FLOWER • WHILE SUPPLIES LAST"
    });
    initHeroCarousel(blackFridayWeekend ? BLACK_FRIDAY_HERO : campaign.hero || BRAND_HERO);
    initPopupControls();
    showBlackFridayDeals(name);
  }
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", init, {once:true}) : init();
})();
