import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";

/* ------------------------------------------------------------------ */
/* DATA                                                                */
/* (change the img paths to match the files in your /public folder)    */
/* ------------------------------------------------------------------ */
const F = [
  { k: "pudina", img: "/images/mint.png", name: "PUDINA", prod: "Pudina Makhana", tag: "Fresh. Cool. Addictive.", desc: "Cool Himalayan mint on crisp, air-popped makhana. Zesty, refreshing and impossible to stop at one handful.", c: "#1F9D63", on: "#ffffff", acc: "#1F9D63" },
  { k: "peri", img: "/images/peri-peri.png", name: "PERI-PERI", prod: "Peri-Peri Makhana", tag: "Spicy. Bold. Unapologetic.", desc: "Smoky bird's-eye chilli heat that builds with every bite. For anyone who likes their snacks with attitude.", c: "#E4361C", on: "#ffffff", acc: "#E4361C" },
  { k: "salt", img: "/images/himalyan-salt.png", name: "HIMALAYAN SALT", prod: "Himalayan Salt Makhana", tag: "Pure. Crisp. Elevated.", desc: "Pink Himalayan salt on perfectly popped makhana. Clean, simple and quietly addictive.", c: "#F2BFB4", on: "#171310", acc: "#E0806F" },
  { k: "pepper", img: "/images/black-pepper.png", name: "BLACK PEPPER", prod: "Black Pepper Makhana", tag: "Sharp. Warm. Intense.", desc: "Tellicherry black pepper with a warm, slow-building kick. The one connoisseurs keep coming back to.", c: "#2A2522", on: "#F7F1E6", acc: "#2A2522" },
];
const by = Object.fromEntries(F.map((f) => [f.k, f]));
const PRICE = 149, BOX_PRICE = 499, SLOTS = 4;
const WHATSAPP_NUMBER = "919990653366"; // country code + number, no "+", spaces or dashes

const D = [
  { e: "🌿", t: "Premium Bihar Makhana", d: "Sourced from Bihar's finest lotus farms, then sorted so only the best pops reach your jar." },
  { e: "💥", t: "Bold Flavours", d: "Four seasonings built to be tasted, not whispered. Every pop is coated edge to edge." },
  { e: "🔥", t: "Air-Popped Crunch", d: "Popped with air, never fried. Light, crisp and clean — a crunch you can feel good about." },
  { e: "✨", t: "Snacking, Modernised", d: "Made for people who've outgrown boring chips. Premium taste, ready whenever the craving hits." },
];
const G = [
  { e: "🎁", t: "Festival Hampers", d: "Diwali, Holi, Raksha Bandhan — make every celebration crunchier with a hamper people look forward to.", l: "Plan a hamper", c: "#E4361C", on: "#fff" },
  { e: "🎂", t: "Birthday Boxes", d: "Personalised, beautifully packed, and gone in a day. The gift they'll actually finish.", l: "Order a box", c: "#F2BFB4", on: "#171310" },
  { e: "🏢", t: "Corporate Gifting", d: "Bulk orders and branded packaging for clients, teams and events. Impress without the cliché.", l: "Get a quote", c: "#1F9D63", on: "#fff" },
];
const Q = [
  { q: "The best makhana I've ever had, hands down. The Peri-Peri is dangerously good.", n: "Priya S.", c: "Mumbai", bg: "#E4361C", fg: "#ffffff" },
  { q: "Ordered for Diwali gifting and every single person asked where it was from. Already reordering.", n: "Rahul M.", c: "Delhi", bg: "#F2BFB4", fg: "#171310" },
  { q: "Finally, a healthy snack that doesn't taste like cardboard. Flavoniq is in a league of its own.", n: "Ananya K.", c: "Bangalore", bg: "#2A2522", fg: "#F7F1E6" },
  { q: "The Pudina is so fresh it's unreal. One jar has never lasted me more than one sitting.", n: "Karan T.", c: "Pune", bg: "#1F9D63", fg: "#ffffff" },
];

/* ------------------------------------------------------------------ */
/* SMALL HELPERS (no React needed)                                     */
/* ------------------------------------------------------------------ */
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const money = (n) => "₹" + n.toLocaleString("en-IN");
const rand = gsap.utils.random;

// product image (files live in /public)
const pack = (f, cls = "", alt = "") =>
  `<img class="pack ${cls}" src="${f.img}" alt="${alt}" draggable="false">`;

// split text into words (or characters) for reveal animations
function split(el, chars) {
  const t = el.textContent.trim();
  el.innerHTML = t
    .split(" ")
    .map((w) => `<span class="wd" aria-hidden="true">${chars ? [...w].map((c) => `<span class="ch">${c}</span>`).join("") : `<span class="ch">${w}</span>`}</span>`)
    .join(" ");
}
function splitAll(el, chars) {
  const l = $$(".ln", el);
  (l.length ? l : [el]).forEach((n) => split(n, chars));
  return $$(".ch", el);
}

// little crumb burst
function crumbs(el, cols, n = 9, spread = 1) {
  const r = el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  for (let i = 0; i < n; i++) {
    const c = document.createElement("i");
    c.className = "crumb";
    c.style.cssText = `left:${cx}px;top:${cy}px;background:${cols[i % cols.length]}`;
    document.body.appendChild(c);
    const a = rand(0, Math.PI * 2), d = rand(50, 110) * spread;
    gsap.to(c, { x: Math.cos(a) * d, y: Math.sin(a) * d + 24, rotation: rand(0, 360), autoAlpha: 0, scale: 0.3, duration: 0.9, ease: "power2.out", onComplete: () => c.remove() });
  }
}

/* ------------------------------------------------------------------ */
/* PAGE                                                                */
/* ------------------------------------------------------------------ */
export default function Home() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);

    // every event listener goes through on() so it can be removed on cleanup
    const cleanups = [];
    const on = (el, type, fn, opts) => {
      el.addEventListener(type, fn, opts);
      cleanups.push(() => el.removeEventListener(type, fn, opts));
    };

    const ctx = gsap.context(() => {
      // preload product images so sizes are known when jars drop into the box
      F.forEach((f) => { new Image().src = f.img; });

      const R = matchMedia("(prefers-reduced-motion: reduce)").matches;
      const fine = matchMedia("(hover:hover) and (pointer:fine)").matches;
      const mq = matchMedia("(max-width:900px)");

      /* ---------- build dynamic DOM ---------- */
      const MQ = "<span>Air-popped</span><span>Never fried</span><span>Bold flavour</span><span>Zero guilt</span><span>All crunch</span>";
      $("#marq").innerHTML = MQ.repeat(4) + MQ.repeat(4);

      $("#diffRows").innerHTML = D.map((d, i) => `
        <div class="d-row"><i class="draw"></i>
          <span class="d-n">0${i + 1}</span>
          <div class="d-t"><span class="d-em">${d.e}</span><span>${d.t}</span></div>
          <p class="d-p">${d.d}</p>
        </div>`).join("");

      $("#strips").innerHTML = F.map((f, i) => `
        <article class="strip" data-k="${f.k}" style="--c:${f.c};--on:${f.on}">
          <button class="s-head" aria-expanded="false" aria-label="${f.name}">
            <span class="s-num">0${i + 1}</span><span class="s-name">${f.name}</span><span class="s-plus">+</span>
          </button>
          <div class="s-body">
            <div class="s-copy">
              <h3 class="h3">${f.name}</h3>
              <p class="s-tag">${f.tag}</p>
              <p class="s-desc">${f.desc}</p>
              <button class="btn s-btn" data-k="${f.k}">Shop this flavour</button>
            </div>
            <div class="s-art">${pack(f, "big", f.prod)}<div class="puff-i sat" style="--acc:${f.acc}"></div><div class="puff-i sat sat2" style="--acc:${f.acc}"></div></div>
          </div>
        </article>`).join("");

      $("#rows").innerHTML = F.map((f) => `
        <li class="row" data-k="${f.k}" style="--c:${f.c};--on:${f.on}">
          <i class="r-fill"></i>
          <div class="r-name"><small>Flavoniq · 50g jar</small><h3 class="h3">${f.prod}</h3><p class="r-tag">${f.tag}</p></div>
          <div class="r-price">${money(PRICE)}</div>
          <button class="btn add">Add to bag</button>
        </li>`).join("");

      $("#gGrid").innerHTML = G.map((g) => `
        <div class="g-item" style="--c:${g.c};--on:${g.on}">
          <span class="g-em">${g.e}</span><h3 class="h3">${g.t}</h3><p>${g.d}</p>
          <a class="g-link" href="mailto:hello@flavoniq.com?subject=${encodeURIComponent(g.t + " enquiry")}">${g.l} <span>→</span></a>
        </div>`).join("");

      $("#picks").innerHTML = F.map((f) => `<button class="pick" data-k="${f.k}" style="--c:${f.c};--on:${f.on}"><span class="pk-jar">${pack(f)}</span><span>${f.name}</span><em></em></button>`).join("");

      if (!R) gsap.set("[data-rv]", { autoAlpha: 0, y: 40 });

      /* ---------- scroll progress ---------- */
      if (!R) {
        gsap.set("#prog", { scaleX: 0 });
        gsap.to("#prog", { scaleX: 1, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: 0.2 } });
      }

      /* ---------- custom cursor ---------- */
      if (fine && !R) {
        const cur = $("#cur");
        gsap.set(cur, { xPercent: -50, yPercent: -50 });
        const cx = gsap.quickTo(cur, "x", { duration: 0.35, ease: "power3" }), cy = gsap.quickTo(cur, "y", { duration: 0.35, ease: "power3" });
        let shown = false;
        on(window, "mousemove", (e) => {
          if (!shown) { shown = true; gsap.set(cur, { x: e.clientX, y: e.clientY }); gsap.to(cur, { autoAlpha: 1, duration: 0.3 }); }
          cx(e.clientX); cy(e.clientY);
        });
        on(document, "mouseover", (e) => {
          const hit = e.target.closest && e.target.closest("a,button,.puff-i,.row,.pack,.strip .s-head");
          gsap.to(cur, { scale: hit ? 3 : 1, duration: 0.35, ease: "power3.out", overwrite: "auto" });
        });
        on(document.documentElement, "mouseleave", () => { shown = false; gsap.to(cur, { autoAlpha: 0, duration: 0.2 }); });
      }

      /* ---------- magnetic buttons ---------- */
      if (fine && !R) {
        $$(".btn,.cart").forEach((b) => {
          const xt = gsap.quickTo(b, "x", { duration: 0.5, ease: "power3" }), yt = gsap.quickTo(b, "y", { duration: 0.5, ease: "power3" });
          on(b, "mousemove", (e) => {
            const r = b.getBoundingClientRect();
            xt((e.clientX - r.left - r.width / 2) * 0.28);
            yt((e.clientY - r.top - r.height / 2) * 0.38);
          });
          on(b, "mouseleave", () => { xt(0); yt(0); });
        });
      }

      /* ---------- nav ---------- */
      const nav = $("#nav");
      function showNav() { nav.classList.add("solid"); gsap.to(nav, { yPercent: 0, duration: 0.3, overwrite: "auto" }); }
      ScrollTrigger.create({
        start: 0, end: "max",
        onUpdate: (s) => {
          nav.classList.toggle("solid", s.scroll() > 40);
          if (R) return;
          if (s.direction === 1 && s.scroll() > 260) gsap.to(nav, { yPercent: -110, duration: 0.4, overwrite: "auto" });
          else gsap.to(nav, { yPercent: 0, duration: 0.4, overwrite: "auto" });
        },
      });
      ["#flavours", "#shop", "#box", "#gifting", "#story"].forEach((id) => {
        const a = $(`.nav-links a[href="${id}"]`);
        if (a) ScrollTrigger.create({ trigger: id, start: "top 50%", end: "bottom 50%", toggleClass: { targets: a, className: "on" } });
      });
      on(document, "click", (e) => {
        const a = e.target.closest('a[href^="#"]');
        if (!a) return;
        const h = a.getAttribute("href");
        if (h === "#") { e.preventDefault(); return; }
        const t = $(h);
        if (!t) return;
        e.preventDefault();
        gsap.to(window, { scrollTo: { y: t, offsetY: h === "#top" ? 0 : 40 }, duration: R ? 0 : 1.2, ease: "power3.inOut" });
      });

      /* ---------- hero ---------- */
      const hero = $(".hero");
      const h1Chars = splitAll($("#heroH1"));
      const pcfg = [[66, 8, 10], [84, 32, 7], [56, 52, 13], [91, 60, 6], [75, 74, 9], [46, 18, 6]];
      pcfg.forEach(([l, t, s], i) => {
        const p = document.createElement("div");
        p.className = "puff";
        p.dataset.d = s;
        p.style.cssText = `left:${l}%;top:${t}%;--s:max(54px,${s}vw)`;
        p.innerHTML = '<div class="puff-b"><div class="puff-i"></div></div>';
        $("#puffs").appendChild(p);
        const b = $(".puff-b", p), pi = $(".puff-i", p);
        gsap.set(b, { rotation: rand(-25, 25) });
        if (!R) gsap.to(b, { y: rand(14, 26) * (i % 2 ? -1 : 1), rotation: "+=" + rand(-10, 10), duration: rand(3, 5), yoyo: true, repeat: -1, ease: "sine.inOut" });
        on(pi, "click", () => {
          gsap.timeline()
            .to(pi, { scale: 1.3, rotation: 14, duration: 0.15 })
            .to(pi, { scale: 0.92, rotation: -8, duration: 0.15 })
            .to(pi, { scale: 1, rotation: 0, duration: 0.6, ease: "elastic.out(1,.4)" });
          const col = getComputedStyle(pi).getPropertyValue("--acc").trim() || "#E4361C";
          crumbs(pi, [col, col, "#E6CFA2"]);
        });
      });
      if (fine && !R) {
        const pz = $$(".puff").map((p) => ({ x: gsap.quickTo(p, "x", { duration: 1, ease: "power3" }), y: gsap.quickTo(p, "y", { duration: 1, ease: "power3" }), d: +p.dataset.d }));
        on(hero, "mousemove", (e) => {
          const nx = e.clientX / innerWidth - 0.5, ny = e.clientY / innerHeight - 0.5;
          pz.forEach((o) => { o.x(-nx * o.d * 9); o.y(-ny * o.d * 9); });
        });
      }
      if (!R) {
        let ai = 0;
        const accs = F.map((f) => f.acc);
        const timer = setInterval(() => { ai = (ai + 1) % accs.length; gsap.to(hero, { "--acc": accs[ai], duration: 0.9, ease: "power2.inOut" }); }, 2600);
        cleanups.push(() => clearInterval(timer));
      }
      if (!R) {
        const tl = gsap.timeline({ defaults: { ease: "power4.out" }, delay: 0.1 });
        tl.from("#heroEy", { y: 20, autoAlpha: 0, duration: 0.7 })
          .from(h1Chars, { yPercent: 115, duration: 1.1, stagger: 0.12 }, "-=.4")
          .from(".puff", { scale: 0, autoAlpha: 0, duration: 1.2, stagger: 0.1, ease: "back.out(1.6)" }, "-=.9")
          .from(["#heroSub", "#heroCta", "#heroMicro"], { y: 26, autoAlpha: 0, duration: 0.9, stagger: 0.12 }, "-=.8")
          .from(".stat", { y: 34, autoAlpha: 0, duration: 0.9, stagger: 0.1 }, "-=.8");
        [["#s4", 0, 4], ["#s100", 0, 100], ["#s0", 99, 0]].forEach(([s, a, b]) => {
          const el = $(s), o = { v: a };
          el.textContent = a;
          gsap.to(o, { v: b, duration: 2.2, delay: 1.3, ease: "power2.out", onUpdate: () => (el.textContent = Math.round(o.v)) });
        });
        // hero scroll parallax
        const st = { trigger: hero, start: "top top", end: "bottom top", scrub: true };
        gsap.to(".hero-in", { yPercent: -10, ease: "none", scrollTrigger: st });
        gsap.to(".puffs", { yPercent: 28, ease: "none", scrollTrigger: st });
      }

      /* ---------- marquee ---------- */
      if (!R) {
        const mt = gsap.to("#marq", { xPercent: -50, duration: 30, ease: "none", repeat: -1 });
        ScrollTrigger.create({
          onUpdate: (s) => {
            const dir = s.direction, v = Math.min(Math.abs(s.getVelocity()) / 260, 7);
            gsap.to(mt, { timeScale: dir * (1 + v), duration: 0.25, overwrite: true, onComplete: () => gsap.to(mt, { timeScale: dir, duration: 1.2 }) });
          },
        });
      }

      /* ---------- headlines + reveals ---------- */
      $$(".sp").forEach((h) => {
        const words = splitAll(h);
        if (R) return;
        gsap.from(words, { yPercent: 115, duration: 1, stagger: 0.09, ease: "power4.out", scrollTrigger: { trigger: h, start: "top 88%", once: true } });
      });
      if (!R) {
        ScrollTrigger.batch("[data-rv]", {
          start: "top 92%", once: true,
          onEnter: (b) => gsap.to(b, { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.1, ease: "power3.out", overwrite: true }),
        });
        $$(".d-row").forEach((r) => {
          const tl = gsap.timeline({ scrollTrigger: { trigger: r, start: "top 88%", once: true } });
          tl.from($(".draw", r), { scaleX: 0, duration: 1.1, ease: "power3.inOut" })
            .from($$(".d-n,.d-t,.d-p", r), { y: 30, autoAlpha: 0, duration: 0.8, stagger: 0.1, ease: "power3.out" }, "-=.7");
        });
        gsap.from(".g-item", { y: 50, autoAlpha: 0, duration: 0.9, stagger: 0.12, ease: "power3.out", scrollTrigger: { trigger: "#gGrid", start: "top 85%", once: true } });
        gsap.from(".row", { y: 40, autoAlpha: 0, duration: 0.8, stagger: 0.1, ease: "power3.out", scrollTrigger: { trigger: "#rows", start: "top 85%", once: true } });
        gsap.from(".strip", { y: 70, autoAlpha: 0, duration: 0.9, stagger: 0.1, ease: "power3.out", scrollTrigger: { trigger: "#strips", start: "top 85%", once: true } });
      }

      /* ---------- "Why" rows: elastic icon hover ---------- */
      $$(".d-row").forEach((r) => {
        const em = $(".d-em", r), t = $(".d-t > span:last-child", r);
        on(r, "mouseenter", () => {
          gsap.to(em, { rotation: -14, scale: 1.12, backgroundColor: "rgba(255,255,255,1)", duration: R ? 0 : 0.8, ease: "elastic.out(1,.45)", overwrite: "auto" });
          gsap.to(t, { y: -6, duration: R ? 0 : 0.4, ease: "power3.out", overwrite: "auto" });
        });
        on(r, "mouseleave", () => {
          gsap.to(em, { rotation: 0, scale: 1, backgroundColor: "rgba(255,255,255,0)", duration: R ? 0 : 0.5, ease: "power3.out", overwrite: "auto" });
          gsap.to(t, { y: 0, duration: R ? 0 : 0.4, ease: "power3.out", overwrite: "auto" });
        });
      });

      /* ---------- gift cards: emoji follows cursor ---------- */
      $$(".g-item").forEach((g) => {
        const em = $(".g-em", g);
        on(g, "mouseenter", () => gsap.to(em, { rotation: -12, scale: 1.25, duration: R ? 0 : 0.8, ease: "elastic.out(1,.4)", overwrite: "auto" }));
        if (fine && !R) on(g, "mousemove", (e) => {
          const r = g.getBoundingClientRect();
          gsap.to(em, { x: (e.clientX - r.left - r.width / 2) * 0.14, y: (e.clientY - r.top - r.height / 2) * 0.14, duration: 0.6, ease: "power3", overwrite: "auto" });
        });
        on(g, "mouseleave", () => gsap.to(em, { rotation: 0, scale: 1, x: 0, y: 0, duration: R ? 0 : 0.6, ease: "power3.out", overwrite: "auto" }));
      });

      /* ---------- flavour strips ---------- */
      const strips = $$(".strip");
      let activeK = "pudina";
      function setStrip(k, instant) {
        activeK = k;
        const mob = mq.matches;
        strips.forEach((s) => {
          const isOn = s.dataset.k === k, body = $(".s-body", s), d = instant || R ? 0 : 0.75;
          s.classList.toggle("active", isOn);
          $(".s-head", s).setAttribute("aria-expanded", isOn);
          if (mob) gsap.to(s, { height: isOn ? "auto" : 76, duration: d, ease: "power3.inOut", overwrite: "auto" });
          else gsap.to(s, { flexGrow: isOn ? 1 : 0.2, duration: d, ease: "power3.inOut", overwrite: "auto" });
          gsap.to(body, { autoAlpha: isOn ? 1 : 0, duration: isOn ? 0.5 : 0.2, delay: isOn && d ? 0.3 : 0, overwrite: "auto" });
          if (isOn && d) {
            gsap.fromTo($$(".s-copy > *", s), { y: 28, autoAlpha: 0 }, { y: 0, autoAlpha: 1, stagger: 0.07, duration: 0.7, delay: 0.35, ease: "power3.out", overwrite: true });
            gsap.fromTo($(".big", s), { scale: 0.55, rotation: -35 }, { scale: 1, rotation: 0, duration: 1.1, delay: 0.35, ease: "back.out(1.5)", overwrite: "auto" });
          }
        });
      }
      $$(".s-art .puff-i").forEach((p) => { if (!R) gsap.to(p, { y: rand(-18, -10), rotation: rand(-12, 12), duration: rand(2.4, 3.6), yoyo: true, repeat: -1, ease: "sine.inOut" }); });
      $$(".s-art .big").forEach((p) => { if (!R) gsap.to(p, { y: rand(-14, -8), duration: rand(2.6, 3.4), yoyo: true, repeat: -1, ease: "sine.inOut" }); });
      setStrip("pudina", true);
      on(mq, "change", () => { gsap.set(strips, { clearProps: "height,flexGrow" }); setStrip(activeK, true); });

      let hv;
      cleanups.push(() => clearTimeout(hv));
      strips.forEach((s) => {
        const head = $(".s-head", s), f = by[s.dataset.k], big = $(".big", s), art = $(".s-art", s);
        on(head, "click", () => setStrip(s.dataset.k));
        if (fine) on(head, "mouseenter", () => { if (mq.matches) return; clearTimeout(hv); hv = setTimeout(() => setStrip(s.dataset.k), 110); });
        on(head, "mouseleave", () => clearTimeout(hv));
        on($(".s-btn", s), "click", () => {
          const row = $(`.row[data-k="${s.dataset.k}"]`);
          gsap.to(window, { scrollTo: { y: row, offsetY: window.innerHeight / 2 - 90 }, duration: 1.1, ease: "power3.inOut", onComplete: () => flash(row) });
        });
        // jar squish + crumbs
        on(big, "click", () => {
          if (R) return;
          gsap.timeline()
            .to(big, { scaleY: 0.88, scaleX: 1.07, duration: 0.12, overwrite: "auto" })
            .to(big, { scaleY: 1, scaleX: 1, duration: 0.9, ease: "elastic.out(1,.35)" });
          crumbs(big, ["#FCF4E4", "#E6CFA2", f.on], 12, 1.2);
        });
        // 3D tilt
        if (fine && !R) {
          gsap.set(art, { transformPerspective: 900 });
          const rx = gsap.quickTo(art, "rotationX", { duration: 0.7, ease: "power3" }), ry = gsap.quickTo(art, "rotationY", { duration: 0.7, ease: "power3" });
          on(s, "mousemove", (e) => {
            const r = s.getBoundingClientRect();
            ry(((e.clientX - r.left) / r.width - 0.5) * 30);
            rx(-((e.clientY - r.top) / r.height - 0.5) * 20);
          });
          on(s, "mouseleave", () => { rx(0); ry(0); });
        }
      });

      /* ---------- shop rows ---------- */
      const peek = $("#peek"), list = $("#rows");
      function setHot(row, isOn) {
        row.classList.toggle("hot", isOn);
        gsap.to($(".r-fill", row), { scaleY: isOn ? 1 : 0, duration: 0.5, ease: isOn ? "power3.out" : "power3.inOut", overwrite: "auto" });
      }
      function flash(row) { setHot(row, true); gsap.delayedCall(1.1, () => setHot(row, false)); }
      if (fine && !R) {
        gsap.set(peek, { autoAlpha: 0, scale: 0.5, xPercent: -50, yPercent: -60 });
        const px = gsap.quickTo(peek, "x", { duration: 0.55, ease: "power3" }), py = gsap.quickTo(peek, "y", { duration: 0.55, ease: "power3" }), pr = gsap.quickTo(peek, "rotation", { duration: 0.6, ease: "power3" });
        let lx = 0;
        on(list, "mousemove", (e) => { px(e.clientX + 150); py(e.clientY); pr(gsap.utils.clamp(-20, 20, (e.clientX - lx) * 1.1)); lx = e.clientX; });
        on(list, "mouseleave", () => gsap.to(peek, { autoAlpha: 0, scale: 0.5, duration: 0.3, overwrite: "auto" }));
        $$(".row").forEach((row) => on(row, "mouseenter", () => {
          peek.innerHTML = pack(by[row.dataset.k]);
          gsap.fromTo(peek.firstChild, { scale: 0.8, rotation: -8 }, { scale: 1, rotation: 0, duration: 0.5, ease: "back.out(2)" });
          gsap.to(peek, { autoAlpha: 1, scale: 1, duration: 0.4, ease: "back.out(2)", overwrite: "auto" });
        }));
      }
      $$(".row").forEach((row) => {
        const f = by[row.dataset.k], add = $(".add", row);
        on(row, "pointerenter", (e) => { if (e.pointerType === "mouse") setHot(row, true); });
        on(row, "pointerleave", (e) => { if (e.pointerType === "mouse") setHot(row, false); });
        on(add, "click", () => {
          addItem({ id: f.k, name: f.prod, sub: "50g jar", price: PRICE });
          fly(add, f.acc);
          add.textContent = "Added ✓";
          gsap.delayedCall(1.3, () => (add.textContent = "Add to bag"));
          if (!fine) flash(row);
        });
      });

      /* ---------- cart ---------- */
      const cart = [];
      const drawer = $("#drawer"), scrim = $("#scrim");
      gsap.set(drawer, { xPercent: 100 });
      function renderCart() {
        const n = cart.reduce((a, c) => a + c.qty, 0), total = cart.reduce((a, c) => a + c.qty * c.price, 0);
        $("#cartN").textContent = n;
        $("#dTotal").textContent = money(total);
        $("#dList").innerHTML = cart.length
          ? cart.map((c, i) => `<li><div><b>${c.name}</b><small>${c.sub}</small></div><div class="qty"><button data-i="${i}" data-d="-1" aria-label="Decrease">−</button><span>${c.qty}</span><button data-i="${i}" data-d="1" aria-label="Increase">+</button></div><span class="lp">${money(c.price * c.qty)}</span></li>`).join("")
          : '<li class="empty">Your bag is empty. Let\'s fix that.</li>';
        $("#checkout").disabled = !cart.length;
      }
      function addItem(it) {
        const ex = cart.find((c) => c.id === it.id);
        ex ? ex.qty++ : cart.push({ ...it, qty: 1 });
        renderCart();
      }
      on($("#dList"), "click", (e) => {
        const b = e.target.closest("button[data-i]");
        if (!b) return;
        const it = cart[+b.dataset.i];
        it.qty += +b.dataset.d;
        if (it.qty < 1) cart.splice(+b.dataset.i, 1);
        renderCart();
      });
      function bump() {
        gsap.fromTo("#cartN", { scale: 1.7 }, { scale: 1, duration: 0.6, ease: "elastic.out(1,.4)" });
        gsap.fromTo("#cartBtn", { rotation: -4 }, { rotation: 0, duration: 0.6, ease: "elastic.out(1,.3)" });
      }
      function fly(from, color) {
        const a = from.getBoundingClientRect(), b = $("#cartBtn").getBoundingClientRect();
        const sx = a.left + a.width / 2, sy = a.top + a.height / 2, dx = b.left + b.width / 2 - sx, dy = b.top + b.height / 2 - sy;
        showNav();
        const d = document.createElement("div");
        d.className = "fly";
        d.style.cssText = `left:${sx}px;top:${sy}px;background:${color}`;
        document.body.appendChild(d);
        if (R) { d.remove(); bump(); return; }
        gsap.fromTo(d, { scale: 0 }, { scale: 1.2, duration: 0.2, ease: "back.out(3)" });
        gsap.to(d, { x: dx, duration: 0.85, delay: 0.1, ease: "power1.inOut" });
        gsap.to(d, { y: dy, duration: 0.85, delay: 0.1, ease: "power3.in", onComplete: () => { d.remove(); bump(); } });
      }
      function openCart() {
        drawer.setAttribute("aria-hidden", "false");
        gsap.set(drawer, { visibility: "visible" });
        gsap.set(scrim, { visibility: "visible" });
        gsap.to(drawer, { xPercent: 0, duration: R ? 0 : 0.65, ease: "power4.out" });
        gsap.to(scrim, { opacity: 1, duration: 0.4 });
        $("#dClose").focus();
        if (!R) gsap.from("#dList li", { x: 40, autoAlpha: 0, duration: 0.55, stagger: 0.07, delay: 0.25, ease: "power3.out", clearProps: "transform,opacity,visibility" });
      }
      function closeCart() {
        drawer.setAttribute("aria-hidden", "true");
        gsap.to(drawer, { xPercent: 100, duration: R ? 0 : 0.5, ease: "power3.in", onComplete: () => gsap.set(drawer, { visibility: "hidden" }) });
        gsap.to(scrim, { opacity: 0, duration: 0.4, onComplete: () => gsap.set(scrim, { visibility: "hidden" }) });
      }
      on($("#cartBtn"), "click", openCart);
      on($("#dClose"), "click", closeCart);
      on(scrim, "click", closeCart);
      on(window, "keydown", (e) => { if (e.key === "Escape") closeCart(); });

      on($("#checkout"), "click", () => {
        if (!cart.length) return;

        const total = cart.reduce((a, c) => a + c.qty * c.price, 0);
        const lines = cart.map(
          (c, i) => `${i + 1}. ${c.name} (${c.sub}) × ${c.qty} = ${money(c.price * c.qty)}`
        );

        const text = [
          "Hi Flavoniq! I'd like to place an order:",
          "",
          ...lines,
          "",
          `Total: ${money(total)}`,
          "",
          "Name:",
          "Phone:",
          "Delivery address:",
          "Pincode:",
        ].join("\n");

        window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
      });
      renderCart();

      /* ---------- build your box ---------- */
      const bx = $("#bx"), inner = $("#bxInner"), tilt = $("#bxTilt"), stage = $("#bxStage"), shadow = $("#bxShadow"), lid = $("#bxLid"), slotEls = $$(".bx-slot"), boxBtn = $("#boxBtn");
      const REST = [-1.5, -0.5, 0.5, 1.5], COLS = F.map((f) => f.c);
      const keys = Array(SLOTS).fill(null), jars = Array(SLOTS).fill(null);
      let sealed = false, busy = false, note = "";
      const E = () => parseFloat(getComputedStyle(bx).fontSize) || 16;
      const landed = () => jars.every((p) => !p || p._landed);
      const full = () => keys.every(Boolean);
      gsap.set(lid, { autoAlpha: 0, yPercent: -135 });

      function packEl(f, i) {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "bx-p";
        b.dataset.i = i;
        b.setAttribute("aria-label", `Remove ${f.name}`);
        b.innerHTML = pack(f);
        return b;
      }
      function boxUI() {
        const n = keys.filter(Boolean).length, ready = full() && landed();
        $$("#picks .pick").forEach((b) => {
          const c = keys.filter((k) => k === b.dataset.k).length;
          $("em", b).textContent = c ? "×" + c : "";
          b.classList.toggle("has", c > 0);
        });
        $("#bxCount").textContent = sealed ? "Sealed ✓" : `${n} / ${SLOTS}`;
        bx.classList.toggle("is-sealed", sealed);
        let msg = note;
        if (!msg) {
          if (sealed) msg = "Sealed and ready to ship. Tap the box to make changes.";
          else if (full()) msg = !landed() || busy ? "Packing your box…" : "Tap a jar to swap it, or add the box to your bag.";
          else if (n === 0) msg = `Pick ${SLOTS} jars to fill your box.`;
          else msg = `${n} of ${SLOTS} packed — ${SLOTS - n} to go.`;
        }
        $("#boxStatus").textContent = msg;
        boxBtn.disabled = !(ready && !busy);
      }
      function impact(s = 1) {
        if (R) return;
        gsap.fromTo(inner, { scaleY: 1 - 0.035 * s, scaleX: 1 + 0.01 * s }, { scaleY: 1, scaleX: 1, duration: 0.8, ease: "elastic.out(1,.35)", overwrite: "auto" });
        gsap.fromTo(shadow, { scaleX: 1 + 0.05 * s }, { scaleX: 1, duration: 0.6, ease: "power2.out", overwrite: "auto" });
      }
      function maybeSeal() { if (!sealed && !busy && full() && landed()) seal(); }
      function add(k, btn) {
        if (busy) return;
        const i = keys.indexOf(null);
        if (i < 0) { if (!R) gsap.fromTo(inner, { x: -8 }, { x: 0, duration: 0.7, ease: "elastic.out(1,.25)" }); return; }
        note = "";
        keys[i] = k;
        const p = packEl(by[k], i);
        p._landed = false;
        jars[i] = p;
        slotEls[i].appendChild(p);
        if (R) { gsap.set(p, { rotation: REST[i] }); p._landed = true; boxUI(); maybeSeal(); return; }
        const r = p.getBoundingClientRect(), b = btn.getBoundingClientRect();
        const dx = b.left + b.width / 2 - (r.left + r.width / 2), dy = b.top + b.height / 2 - (r.top + r.height / 2), H = E() * 4.5;
        gsap.set(p, { x: dx, y: dy, scale: 0.28, rotation: rand(-40, 40) });
        p._tl = gsap.timeline()
          .to(p, { x: 0, duration: 0.55, ease: "power2.inOut" }, 0)
          .to(p, { y: -H, scale: 1, rotation: REST[i] * 2, duration: 0.55, ease: "power2.out" }, 0)
          .to(p, { y: 0, rotation: REST[i], duration: 0.38, ease: "power3.in" })
          .add(() => { p._landed = true; impact(1); boxUI(); maybeSeal(); });
        boxUI();
      }
      function remove(i) {
        if (busy) return;
        if (sealed) { unseal(); return; }
        const p = jars[i];
        if (!p) return;
        keys[i] = null; jars[i] = null; note = "";
        p._tl && p._tl.kill();
        gsap.killTweensOf(p);
        p.style.pointerEvents = "none";
        if (R) p.remove();
        else gsap.to(p, { y: -E() * 3, autoAlpha: 0, scale: 0.8, rotation: "+=8", duration: 0.4, ease: "power2.in", onComplete: () => p.remove() });
        boxUI();
      }
      function seal(cb) {
        if (sealed || busy) return;
        sealed = true; busy = true; note = ""; boxUI();
        const ps = jars.filter(Boolean);
        const done = () => { busy = false; boxUI(); cb && cb(); };
        if (R) { gsap.set(ps, { yPercent: 34, rotation: 0 }); gsap.set(lid, { autoAlpha: 1, yPercent: 0 }); done(); return; }
        gsap.set(lid, { autoAlpha: 0, yPercent: -135 });
        gsap.timeline({ onComplete: done })
          .to(ps, { yPercent: 34, rotation: 0, duration: 0.5, stagger: 0.06, ease: "power2.inOut" })
          .to(lid, { autoAlpha: 1, duration: 0.12 }, "-=.1")
          .to(lid, { yPercent: 0, duration: 0.5, ease: "power3.in" }, "<")
          .add(() => { impact(1.6); crumbs(lid, COLS, 12, 1.3); })
          .to({}, { duration: 0.25 });
      }
      function unseal() {
        if (!sealed || busy) return;
        sealed = false; busy = true; note = ""; boxUI();
        const ps = jars.filter(Boolean);
        const done = () => { busy = false; boxUI(); };
        const rot = (i, t) => REST[+t.dataset.i];
        if (R) { gsap.set(lid, { autoAlpha: 0, yPercent: -135 }); gsap.set(ps, { yPercent: 0, rotation: rot }); done(); return; }
        gsap.timeline({ onComplete: done })
          .to(lid, { yPercent: -135, autoAlpha: 0, duration: 0.55, ease: "power3.inOut" }, 0)
          .to(ps, { yPercent: 0, rotation: rot, duration: 0.6, stagger: 0.06, ease: "back.out(1.6)" }, 0.25);
      }
      function clearBox() {
        jars.forEach((p) => { if (p) { p._tl && p._tl.kill(); gsap.killTweensOf(p); p.remove(); } });
        jars.fill(null); keys.fill(null); sealed = false;
        gsap.killTweensOf(lid);
        gsap.set(lid, { autoAlpha: 0, yPercent: -135 });
        gsap.killTweensOf(inner);
        gsap.set(inner, { clearProps: "transform" });
      }
      function ship() {
        busy = true; note = ""; boxUI();
        addItem({ id: "box-" + [...keys].sort().join("-"), name: "Custom box · 4 jars", sub: keys.map((k) => by[k].name).join(" · "), price: BOX_PRICE });
        showNav();
        const finish = () => {
          clearBox();
          gsap.set(bx, { clearProps: "transform,opacity,visibility" });
          bump();
          note = "Added to your bag. Fancy another box?";
          busy = false;
          boxUI();
          if (!R) gsap.fromTo(bx, { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.7, ease: "power3.out", clearProps: "transform,opacity,visibility" });
        };
        if (R) { finish(); return; }
        const toCart = () => {
          const a = bx.getBoundingClientRect(), c = $("#cartBtn").getBoundingClientRect();
          return { x: c.left + c.width / 2 - (a.left + a.width / 2), y: c.top + c.height / 2 - (a.top + a.height / 2) };
        };
        gsap.timeline({ onComplete: finish })
          .to(inner, { y: -E() * 1.4, duration: 0.28, ease: "power2.out" })
          .to(inner, { y: 0, duration: 0.2, ease: "power2.in" })
          .to(bx, { x: () => toCart().x, y: () => toCart().y, scale: 0.08, rotation: -14, duration: 0.9, ease: "power3.in" }, "+=.05")
          .to(bx, { autoAlpha: 0, duration: 0.2 }, "-=.2");
      }

      // picker buttons: mini jar wiggle + press pop
      $$("#picks .pick").forEach((b) => {
        const pj = $(".pk-jar", b);
        if (fine && !R) {
          on(b, "mouseenter", () => gsap.to(pj, { y: -4, rotation: -8, duration: 0.5, ease: "back.out(2.2)", overwrite: "auto" }));
          on(b, "mouseleave", () => gsap.to(pj, { y: 0, rotation: 0, duration: 0.4, ease: "power3.out", overwrite: "auto" }));
        }
      });
      on($("#picks"), "click", (e) => {
        const b = e.target.closest(".pick");
        if (!b) return;
        if (!R) gsap.fromTo(b, { scale: 0.95 }, { scale: 1, duration: 0.6, ease: "elastic.out(1,.4)", overwrite: "auto" });
        add(b.dataset.k, b);
      });
      on($("#bxSlots"), "click", (e) => { const p = e.target.closest(".bx-p"); if (p) remove(+p.dataset.i); });
      on(lid, "click", unseal);
      on(boxBtn, "click", () => {
        if (busy || !full() || !landed()) return;
        sealed ? ship() : seal(ship);
      });
      // box 3D tilt following cursor
      if (fine && !R) {
        gsap.set(tilt, { transformPerspective: 1000 });
        const tY = gsap.quickTo(tilt, "rotationY", { duration: 0.9, ease: "power3" }), tX = gsap.quickTo(tilt, "rotationX", { duration: 0.9, ease: "power3" });
        on(stage, "mousemove", (e) => {
          const r = stage.getBoundingClientRect();
          tY(((e.clientX - r.left) / r.width - 0.5) * 16);
          tX(-((e.clientY - r.top) / r.height - 0.5) * 9);
        });
        on(stage, "mouseleave", () => { tY(0); tX(0); });
      }
      boxUI();

      /* ---------- story ---------- */
      $$(".scrub").forEach((p) => {
        p.innerHTML = p.textContent.trim().split(/\s+/).map((w) => `<span class="sw">${w}</span>`).join(" ");
        if (R) return;
        gsap.fromTo($$(".sw", p), { opacity: 0.14 }, { opacity: 1, stagger: 0.12, ease: "none", scrollTrigger: { trigger: p, start: "top 82%", end: "bottom 58%", scrub: true } });
      });
      if (!R) gsap.fromTo("#storyPuff", { rotation: -40, y: 80 }, { rotation: 200, y: -120, ease: "none", scrollTrigger: { trigger: "#story", start: "top bottom", end: "bottom top", scrub: true } });

      /* ---------- crunch cult (quotes) ---------- */
      const sec = $("#crunch"), qEl = $("#q");
      let qi = 0, qtl;
      function show(i, first) {
        qi = (i + Q.length) % Q.length;
        const q = Q[qi];
        qtl && qtl.kill();
        const put = () => {
          qEl.innerHTML = q.q.split(" ").map((w) => `<span class="qw"><span>${w}</span></span>`).join(" ");
          $("#qn").textContent = q.n;
          $("#qc").textContent = q.c;
          $("#qi").textContent = `0${qi + 1} / 0${Q.length}`;
          if (R) return;
          gsap.fromTo($$(".qw>span", qEl), { yPercent: 115 }, { yPercent: 0, duration: 0.9, stagger: 0.025, ease: "power4.out" });
          gsap.fromTo(["#qn", "#qc"], { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.6, delay: 0.3, stagger: 0.08 });
        };
        if (first || R) { gsap.set(sec, { backgroundColor: q.bg, color: q.fg }); put(); return; }
        qtl = gsap.timeline();
        qtl.to($$(".qw>span", qEl), { yPercent: -115, duration: 0.4, stagger: 0.008, ease: "power2.in" })
          .to(sec, { backgroundColor: q.bg, color: q.fg, duration: 0.7, ease: "power2.inOut" }, 0)
          .add(put, ">-0.05");
      }
      on($("#next"), "click", () => show(qi + 1));
      on($("#prev"), "click", () => show(qi - 1));
      let sx = null;
      on(sec, "pointerdown", (e) => (sx = e.clientX));
      on(sec, "pointerup", (e) => {
        if (sx === null) return;
        const d = e.clientX - sx;
        if (Math.abs(d) > 50) show(qi + (d < 0 ? 1 : -1));
        sx = null;
      });
      show(0, true);

      /* ---------- follow ---------- */
      const hChars = splitAll($("#handle"), true);
      $$("#handle .wd").forEach((w) => (w.style.overflow = "visible"));
      if (!R) {
        gsap.from(hChars, { yPercent: 60, autoAlpha: 0, duration: 1, stagger: 0.05, ease: "power4.out", scrollTrigger: { trigger: "#handle", start: "top 85%", once: true } });
        on($("#handle"), "mouseenter", () => gsap.to(hChars, { yPercent: -14, duration: 0.3, stagger: { each: 0.04, yoyo: true, repeat: 1 }, ease: "power2.out", overwrite: "auto", onComplete: () => gsap.set(hChars, { yPercent: 0 }) }));
      }

      document.fonts && document.fonts.ready.then(() => ScrollTrigger.refresh());
    });

    // cleanup (also makes React Strict Mode's double-run in dev safe)
    return () => {
      cleanups.forEach((fn) => fn());
      ctx.revert();
      const puffs = document.getElementById("puffs");
      if (puffs) puffs.innerHTML = "";
      document.querySelectorAll(".crumb,.fly").forEach((n) => n.remove());
    };
  }, []);

  return (
    <>
      <div className="progress" id="prog"></div>
      <div className="cur" id="cur" aria-hidden="true"></div>

      <nav className="nav" id="nav">
        <div className="wrap">
          <a href="#top">
            <img src="/images/flavoniq-logo.webp" className="logo" />
          </a>
          <div className="nav-links">
            <a href="#flavours">Flavours</a>
            <a href="#shop">Shop</a>
            <a href="#box">Build a box</a>
            <a href="#gifting">Gifting</a>
            <a href="#story">Story</a>
            <button className="cart" id="cartBtn" aria-label="Open bag">Bag <span id="cartN">0</span></button>
          </div>
        </div>
      </nav>

      <header className="hero" id="top">
        <div className="puffs" id="puffs"></div>
        <div className="wrap hero-in">
          <div>
            <p className="eyebrow" id="heroEy">Premium flavoured makhana</p>
            <h1 className="h1" id="heroH1" aria-label="Crave better. Munch bolder.">
              <span className="ln">CRAVE BETTER.</span>
              <span className="ln">MUNCH BOLDER.</span>
            </h1>
          </div>
          <div className="hero-foot">
            <div>
              <p className="sub" id="heroSub">Bihar&apos;s finest makhana, air-popped and seasoned in four bold flavours. All the crunch you crave — none of the fry.</p>
              <div className="cta" id="heroCta">
                <a href="#shop" className="btn btn-ink">Shop the range</a>
                <a href="#flavours" className="btn btn-line">Find your flavour</a>
              </div>
              <p className="micro" id="heroMicro">50g jars · ₹149 each</p>
            </div>
            <ul className="stats" id="stats">
              <li className="stat"><b><span id="s4">4</span></b><span className="l">Bold flavours</span></li>
              <li className="stat"><b><span id="s100">100</span>%</b><span className="l">Air-popped</span></li>
              <li className="stat"><b><span id="s0">0</span></b><span className="l">Frying. Ever.</span></li>
            </ul>
          </div>
        </div>
      </header>

      <div className="marq" aria-hidden="true">
        <div className="marq-in" id="marq"></div>
      </div>

      <section className="diff" id="difference">
        <div className="wrap">
          <div className="sec-head">
            <div>
              <p className="eyebrow">Why Flavoniq</p>
              <h2 className="h2 sp" aria-label="Snacking, upgraded.">
                <span className="ln">SNACKING,</span>
                <span className="ln">UPGRADED.</span>
              </h2>
            </div>
          </div>
          <div className="d-grid" id="diffRows"></div>
        </div>
      </section>

      <section className="flav" id="flavours">
        <div className="wrap">
          <div className="sec-head">
            <h2 className="h2 sp" aria-label="Find your flavour">
              <span className="ln">FIND YOUR</span>
              <span className="ln">FLAVOUR</span>
            </h2>
            <p className="lead" data-rv>Four distinct personalities. One dangerously easy habit.</p>
          </div>
          <div className="strips" id="strips"></div>
        </div>
      </section>

      <section className="shop" id="shop">
        <div className="wrap">
          <div className="sec-head">
            <div>
              <p className="eyebrow">Shop · 50g jars · ₹149</p>
              <h2 className="h2 sp" aria-label="Stock up on crunch">
                <span className="ln">STOCK UP</span>
                <span className="ln">ON CRUNCH</span>
              </h2>
            </div>
          </div>
          <ul className="rows" id="rows"></ul>
        </div>
      </section>

      <section className="boxsec" id="box">
        <div className="wrap box-grid">
          <div className="box-copy">
            <p className="eyebrow">Build your own</p>
            <h2 className="h2 sp" aria-label="Build your box">
              <span className="ln">BUILD</span>
              <span className="ln">YOUR BOX</span>
            </h2>
            <p className="lead" data-rv>Any 4 jars for ₹499 — that&apos;s ₹97 off. Mix flavours, double up on your favourite, make it yours.</p>
            <div className="picks" id="picks" data-rv></div>
            <p className="status" id="boxStatus" aria-live="polite"></p>
            <button className="btn btn-ink" id="boxBtn" disabled>Add box to bag — ₹499</button>
          </div>
          <div className="bx-stage" id="bxStage" data-rv>
            <div className="bx" id="bx">
              <div className="bx-shadow" id="bxShadow"></div>
              <div className="bx-tilt" id="bxTilt">
                <div className="bx-inner" id="bxInner">
                  <div className="bx-rim"></div>
                  <div className="bx-back"></div>
                  <div className="bx-slots" id="bxSlots">
                    <div className="bx-slot"></div>
                    <div className="bx-slot"></div>
                    <div className="bx-slot"></div>
                    <div className="bx-slot"></div>
                  </div>
                  <div className="bx-front">
                    <span className="bx-brand">flavoniq</span>
                    <span className="bx-up">↑ This side up</span>
                    <span className="bx-row">
                      <span className="bx-meta">4 × 50g · Air-popped</span>
                      <span className="bx-count" id="bxCount">0 / 4</span>
                    </span>
                  </div>
                  <button className="bx-lid" id="bxLid" type="button" aria-label="Reopen box to make changes">
                    <span className="lt"></span>
                    <span className="lf"><span className="lx">Premium makhana</span><span className="ly">Bihar · India</span></span>
                    <span className="lb-t"></span>
                    <span className="lb-f"><span className="lb-txt">flavoniq</span></span>
                  </button>
                </div>
              </div>
            </div>
            <p className="bx-hint">Tap a jar to remove it · Tap the sealed box to reopen it</p>
          </div>
        </div>
      </section>

      <section className="gift" id="gifting">
        <div className="wrap">
          <div className="sec-head">
            <div>
              <p className="eyebrow">Gifting</p>
              <h2 className="h2 sp" aria-label="Gift the crunch">
                <span className="ln">GIFT THE</span>
                <span className="ln">CRUNCH</span>
              </h2>
            </div>
            <p className="lead" data-rv>Skip the predictable. Give something people will actually finish.</p>
          </div>
          <div className="g-grid" id="gGrid"></div>
        </div>
      </section>

      <section className="story" id="story">
        <div className="wrap">
          <p className="eyebrow">Our story</p>
          <h2 className="h2 sp" aria-label="Born from boredom. Built for bold.">
            <span className="ln">BORN FROM BOREDOM.</span>
            <span className="ln">BUILT FOR BOLD.</span>
          </h2>
          <p className="scrub">We got tired of snacks that were all the same — same chips, same flavours, same regret. So we started with Bihar&apos;s finest makhana and gave it the flavour it deserved.</p>
          <p className="scrub">Every jar of Flavoniq is a small refusal to settle for bland. Premium ingredients, bold seasoning, zero compromise.</p>
          <a href="#" className="link-arrow" data-rv>Read our full story <span>→</span></a>
        </div>
        <div className="puff-i story-puff" id="storyPuff" aria-hidden="true"></div>
      </section>

      <section className="crunch" id="crunch" style={{ background: "#E4361C", color: "#fff" }}>
        <div className="wrap">
          <p className="eyebrow">The Crunch Cult</p>
          <div className="q-mark" aria-hidden="true">“</div>
          <p className="q" id="q" aria-live="polite"></p>
          <div className="q-by"><b id="qn"></b><span id="qc"></span></div>
          <div className="q-ctrl">
            <button id="prev" aria-label="Previous review">←</button>
            <button id="next" aria-label="Next review">→</button>
            <span id="qi">01 / 04</span>
          </div>
        </div>
      </section>

      <section className="follow">
        <div className="wrap">
          <p className="eyebrow">Follow the crunch</p>
          <a href="https://instagram.com/flavoniq" className="handle" id="handle" target="_blank" rel="noopener noreferrer" aria-label="@flavoniq">@flavoniq</a>
          <p className="lead" data-rv>Join 50K+ snack obsessives. New flavours, first looks, zero boring content.</p>
        </div>
      </section>

      <footer>
        <div className="wrap">
          <a href="#top" className="logo"><i></i>flavoniq</a>
          <ul>
            <li><a href="#shop">Shop</a></li>
            <li><a href="#box">Build a box</a></li>
            <li><a href="#gifting">Gifting</a></li>
            <li><a href="#story">Story</a></li>
          </ul>
          <small>© Flavoniq. Premium flavoured makhana.</small>
        </div>
      </footer>

      <div className="scrim" id="scrim"></div>
      <aside className="drawer" id="drawer" aria-hidden="true" aria-label="Your bag">
        <div className="d-head">
          <h3 className="h3">Your bag</h3>
          <button id="dClose">Close</button>
        </div>
        <ul id="dList"></ul>
        <div className="d-foot">
          <div className="d-total"><span>Total</span><span id="dTotal">₹0</span></div>
          <button className="btn btn-ink" id="checkout" disabled>Checkout</button>
        </div>
      </aside>

      <div className="peek" id="peek" aria-hidden="true"></div>
    </>
  );
}