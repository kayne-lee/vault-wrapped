"use strict";
(() => {
  // scripts/preview/shim.ts
  var P = HTMLElement.prototype;
  function make(tag, o = {}) {
    const opts = typeof o === "string" ? { cls: o } : o;
    const el = document.createElement(tag);
    if (opts.cls) el.className = opts.cls;
    if (opts.text != null) el.textContent = opts.text;
    for (const [k, v] of Object.entries(opts.attr ?? {})) el.setAttribute(k, v);
    this?.appendChild?.(el);
    return el;
  }
  P.createEl = make;
  P.createDiv = function(o) {
    return make.call(this, "div", o);
  };
  P.createSpan = function(o) {
    return make.call(this, "span", o);
  };
  P.setText = function(t) {
    this.textContent = t;
  };
  P.addClass = function(c) {
    this.classList.add(c);
  };
  P.toggleClass = function(c, on) {
    this.classList.toggle(c, on);
  };
  P.setAttr = function(k, v) {
    this.setAttribute(k, v);
  };
  P.removeClass = function(c) {
    this.classList.remove(c);
  };
  P.empty = function() {
    this.replaceChildren();
  };
  window.createSpan = () => document.createElement("span");

  // src/viewer/anim.ts
  var staticMode = false;
  function withStatic(fn) {
    staticMode = true;
    try {
      return fn();
    } finally {
      staticMode = false;
    }
  }
  var isStatic = () => staticMode;
  var reducedMotion = () => staticMode || (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false);
  function countUp(el, to, format, opts = {}) {
    const { ms = 1300, delay = 0, onDone } = opts;
    if (reducedMotion() || to === 0) {
      el.setText(format(to));
      onDone?.();
      return () => {
      };
    }
    el.setText(format(0));
    let raf = 0;
    let start = 0;
    const tick = (now) => {
      if (!start) start = now;
      const t = Math.min(1, (now - start) / ms);
      const eased = 1 - Math.pow(1 - t, 4);
      el.setText(format(to * eased));
      if (t < 1) raf = window.requestAnimationFrame(tick);
      else onDone?.();
    };
    const timer = window.setTimeout(() => raf = window.requestAnimationFrame(tick), delay);
    return () => {
      window.clearTimeout(timer);
      window.cancelAnimationFrame(raf);
    };
  }
  var rand = (a, b) => a + Math.random() * (b - a);
  function confetti(card, opts) {
    if (reducedMotion()) return;
    const { colors, mode: mode2 = "burst", x = 50, y = 50, count = mode2 === "rain" ? 70 : 42 } = opts;
    const layer = card.createDiv({ cls: `vw-confetti vw-confetti-${mode2}`, attr: { "aria-hidden": "true" } });
    let longest = 0;
    for (let i = 0; i < count; i++) {
      const p = layer.createSpan({ cls: `vw-confetto vw-shape-${i % 3}` });
      const s = p.style;
      s.setProperty("--c", colors[i % colors.length]);
      s.setProperty("--r", `${rand(-540, 540)}deg`);
      s.setProperty("--sz", `${rand(0.9, 1.8)}cqh`);
      const dur = mode2 === "rain" ? rand(2200, 3600) : rand(1100, 1700);
      const delay = mode2 === "rain" ? rand(0, 1800) : rand(0, 80);
      s.setProperty("--t", `${dur}ms`);
      s.setProperty("--delay", `${delay}ms`);
      longest = Math.max(longest, dur + delay);
      if (mode2 === "rain") {
        s.left = `${rand(0, 100)}%`;
        s.setProperty("--sway", `${rand(-12, 12)}cqw`);
      } else {
        const a = rand(0, Math.PI * 2);
        const d = rand(14, 42);
        s.left = `${x}%`;
        s.top = `${y}%`;
        s.setProperty("--dx", `${Math.cos(a) * d}cqw`);
        s.setProperty("--dy", `${Math.sin(a) * d - 12}cqh`);
      }
    }
    window.setTimeout(() => layer.remove(), longest + 200);
  }
  function burstFrom(target, colors, count = 26) {
    const card = target.closest(".vw-card");
    if (!card) return;
    const c = card.getBoundingClientRect();
    const t = target.getBoundingClientRect();
    if (!c.width || !c.height) return;
    confetti(card, {
      colors,
      count,
      x: (t.left + t.width / 2 - c.left) / c.width * 100,
      y: (t.top + t.height / 2 - c.top) / c.height * 100
    });
  }

  // src/viewer/copy.ts
  var fmt = (n) => Math.round(n).toLocaleString("en-US");
  var BOOKS = [
    ["The Little Prince", 17e3],
    ["Animal Farm", 3e4],
    ["The Great Gatsby", 47e3],
    ["Harry Potter and the Philosopher's Stone", 77e3],
    ["The Hobbit", 95e3],
    ["Pride and Prejudice", 122e3],
    ["Moby-Dick", 206e3],
    ["War and Peace", 587e3]
  ];
  function bookComparison(words) {
    if (words <= 0) return "Every great vault starts with a blank page.";
    const beaten = BOOKS.filter(([, w2]) => w2 <= words).pop();
    if (!beaten) {
      const [title2, w2] = BOOKS[0];
      return `That's ${Math.max(1, Math.round(words / w2 * 100))}% of ${title2}.`;
    }
    const [title, w] = beaten;
    const x = words / w;
    return x < 1.15 ? `That's about one ${title}.` : `That's ${x.toFixed(1)} copies of ${title}.`;
  }
  function hourLabel(h) {
    if (h === 0) return "Midnight";
    if (h === 12) return "Noon";
    return `${h % 12} ${h < 12 ? "AM" : "PM"}`;
  }
  function hourQuip(h) {
    if (h >= 5 && h < 9) return "Up before everyone else, apparently.";
    if (h >= 9 && h < 12) return "Morning brain does the heavy lifting.";
    if (h >= 12 && h < 18) return "Afternoons are for thinking out loud.";
    if (h >= 18 && h < 22) return "The evening shift. Dinner, then notes.";
    return "Your notes are mostly written by moonlight.";
  }
  function streakQuip(days) {
    if (days >= 100) return "That's not a habit, that's a lifestyle.";
    if (days >= 30) return "Then something happened. We don't ask.";
    if (days >= 7) return "A whole week and then some. Respect.";
    return "Short, but it counts.";
  }
  var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  function shortDate(key) {
    const [, m, d] = key.split("-").map(Number);
    return `${MONTHS[m - 1]} ${d}`;
  }
  var ARCHETYPES = {
    "midnight-thinker": { name: "The Midnight Thinker", glyph: "\u{1F319}", color: "#3B3FD8", ink: "#FFFFFF", tagline: "Your best ideas show up after dark." },
    archivist: { name: "The Archivist", glyph: "\u{1F5C4}\uFE0F", color: "#B8864B", ink: "#2B1A08", tagline: "Write it down once, write it down right." },
    gardener: { name: "The Gardener", glyph: "\u{1F331}", color: "#2E9E5B", ink: "#FFFFFF", tagline: "You keep coming back to water old ideas." },
    "link-weaver": { name: "The Link Weaver", glyph: "\u{1F578}\uFE0F", color: "#7A3CF0", ink: "#FFFFFF", tagline: "Everything connects to everything." },
    "daily-diarist": { name: "The Daily Diarist", glyph: "\u{1F4D4}", color: "#E85D3A", ink: "#FFFFFF", tagline: "The page is open every single day." },
    sprinter: { name: "The Sprinter", glyph: "\u26A1", color: "#F2B705", ink: "#2A2000", tagline: "Nothing for weeks, then a storm." },
    monk: { name: "The Monk", glyph: "\u{1F56F}\uFE0F", color: "#56677A", ink: "#FFFFFF", tagline: "A little, nearly every day." },
    collector: { name: "The Collector", glyph: "\u{1F4CE}", color: "#D9468F", ink: "#FFFFFF", tagline: "If it's interesting, it's saved." },
    architect: { name: "The Architect", glyph: "\u{1F4D0}", color: "#1F7AE0", ink: "#FFFFFF", tagline: "A place for everything." },
    explorer: { name: "The Explorer", glyph: "\u{1F9ED}", color: "#0FA39A", ink: "#04201E", tagline: "Curious about absolutely everything." },
    "chaos-goblin": { name: "The Chaos Goblin", glyph: "\u{1F479}", color: "#7DBA1F", ink: "#142000", tagline: "Untitled, unlinked, unbothered." },
    scholar: { name: "The Scholar", glyph: "\u{1F393}", color: "#A33A3A", ink: "#FFFFFF", tagline: "Long notes, headings, more notes." }
  };

  // src/viewer/cards.ts
  var CHAPTERS = {
    intro: { label: "Vault Wrapped", bg: "#241F4D", bg2: "#14112E", ink: "#F3F0FF", accent: "#FFD23F", doodles: ["\u2726", "\u25CF", "\u2736"] },
    big: { label: "The big picture", bg: "#6C3CF0", bg2: "#4320B8", ink: "#FFFFFF", accent: "#FFD23F", doodles: ["\u2726", "\u2736", "\u2726"] },
    habits: { label: "Your habits", bg: "#FF8A2A", bg2: "#F2541B", ink: "#231433", accent: "#FFF3C4", doodles: ["\u25CF", "\u25C6", "\u25CF"] },
    hits: { label: "Your top hits", bg: "#2BD1BE", bg2: "#0E9C9A", ink: "#062A2C", accent: "#FFD23F", doodles: ["\u266A", "\u2605", "\u266B"] },
    roast: { label: "The roast", bg: "#FF5C96", bg2: "#E0307A", ink: "#2A0A1A", accent: "#FFF3C4", doodles: ["?", "!", "\u2715"] },
    finale: { label: "Vault Wrapped", bg: "#FFD23F", bg2: "#FFAE1A", ink: "#1A1433", accent: "#FFFFFF", doodles: ["\u2726", "\u2605", "\u2736"] },
    outro: { label: "Vault Wrapped", bg: "#241F4D", bg2: "#14112E", ink: "#F3F0FF", accent: "#FFD23F", doodles: ["\u2726", "\u25CF", "\u2736"] }
  };
  var PARTY = ["#FFD23F", "#FF5C96", "#2BD1BE", "#6C3CF0", "#FF8A2A", "#FFFFFF"];
  var kicker = (el, text) => el.createDiv({ cls: "vw-kicker", text });
  var line = (el, text, cls = "vw-line") => el.createDiv({ cls, text });
  var appearAt = (d) => 180 + d * 110;
  function bigNumber(el, value, unit, opts = {}) {
    const format = opts.format ?? fmt;
    const index = el.children.length;
    const wrap = el.createDiv({ cls: "vw-big" });
    const num = wrap.createSpan({ cls: "vw-big-num", text: format(0) });
    num.style.setProperty("--len", String(Math.max(3, format(value).length)));
    if (opts.estimate) {
      const est = wrap.createSpan({ cls: "vw-estimate", text: "\u2248" });
      est.setAttr("aria-label", opts.estimate);
      est.setAttr("title", opts.estimate);
    }
    el.createDiv({ cls: "vw-big-unit", text: unit });
    return countUp(num, value, format, {
      delay: appearAt(index) + 150,
      onDone: () => {
        wrap.addClass("is-landed");
        if (opts.burst !== false) burstFrom(num, PARTY, 22);
      }
    });
  }
  var CARDS = [
    {
      id: "intro",
      chapter: "intro",
      render(el, { stats: stats2 }) {
        el.addClass("vw-card-intro");
        const stickers = el.createDiv({ cls: "vw-float vw-stickers", attr: { "aria-hidden": "true" } });
        for (const s of ["\u{1F4D3}", "\u2728", "\u{1F525}", "\u{1F9E0}", "\u{1F517}"]) stickers.createSpan({ cls: "vw-sticker", text: s });
        const year = el.createDiv({ cls: "vw-intro-year", attr: { "aria-label": String(stats2.year) } });
        [...String(stats2.year)].forEach((ch, i) => {
          const d = year.createSpan({ cls: "vw-digit", text: ch });
          d.style.setProperty("--i", String(i));
        });
        line(el, "Your year in notes. Let's see what your vault has been up to.", "vw-line vw-line-lead");
        line(el, "Tap or press \u2192 to start", "vw-hint vw-pulse");
      }
    },
    {
      id: "empty",
      chapter: "intro",
      skip: ({ stats: stats2 }) => stats2.totals.notesBorn > 0,
      render(el, { stats: stats2 }) {
        kicker(el, "Hmm");
        el.createDiv({ cls: "vw-title", text: `No new notes in ${stats2.year} yet.` });
        line(el, "Write a few notes and come back. Your Wrapped will be waiting.");
      }
    },
    {
      id: "big-number",
      chapter: "big",
      skip: ({ stats: stats2 }) => stats2.totals.wordsThisYear === 0,
      render(el, { stats: stats2 }) {
        kicker(el, "This year you wrote");
        const stop = bigNumber(el, stats2.totals.wordsThisYear, "words", {
          estimate: "Counted from notes created this year. Edits to older notes aren't included, so the real number is probably higher."
        });
        line(el, bookComparison(stats2.totals.wordsThisYear));
        const books = el.createDiv({ cls: "vw-float vw-books", attr: { "aria-hidden": "true" } });
        for (let i = 0; i < 5; i++) books.createSpan({ cls: "vw-book", text: "\u{1F4D5}" }).style.setProperty("--i", String(i));
        return { destroy: stop };
      }
    },
    {
      id: "notes-born",
      chapter: "big",
      skip: ({ stats: stats2 }) => stats2.totals.notesBorn === 0,
      render(el, { stats: stats2 }) {
        kicker(el, "New notes came into the world");
        const stop = bigNumber(el, stats2.totals.notesBorn, stats2.totals.notesBorn === 1 ? "new note" : "new notes");
        const perDay = stats2.totals.notesBornPerDay;
        line(el, perDay >= 1 ? `That's ${perDay.toFixed(1)} a day.` : `That's one every ${Math.round(1 / perDay)} days.`);
        const pages = el.createDiv({ cls: "vw-float vw-pages", attr: { "aria-hidden": "true" } });
        const n = Math.min(14, Math.max(4, Math.round(stats2.totals.notesBorn / 30)));
        for (let i = 0; i < n; i++) {
          const p = pages.createSpan({ cls: "vw-page", text: "\u{1F4C4}" });
          p.style.setProperty("--i", String(i));
          p.style.setProperty("--x", `${i * 37 % 100}%`);
        }
        return { destroy: stop };
      }
    },
    {
      id: "streak",
      chapter: "habits",
      skip: ({ stats: stats2 }) => stats2.streak.longest < 2,
      render(el, { stats: stats2 }) {
        const { longest, start, end } = stats2.streak;
        kicker(el, "Longest daily-note streak");
        const stop = bigNumber(el, longest, "days in a row");
        el.createDiv({ cls: "vw-float vw-flame", text: "\u{1F525}", attr: { "aria-hidden": "true" } });
        const tiles = el.createDiv({ cls: "vw-tiles", attr: { "aria-hidden": "true" } });
        const shown = Math.min(longest, 56);
        for (let i = 0; i < shown; i++) {
          const t = tiles.createSpan({ cls: i === shown - 1 ? "vw-tile is-last" : "vw-tile" });
          t.style.setProperty("--i", String(i));
        }
        if (start && end) line(el, `${shortDate(start)} to ${shortDate(end)}. ${streakQuip(longest)}`);
        return { destroy: stop };
      }
    },
    {
      id: "writing-hour",
      chapter: "habits",
      skip: ({ stats: stats2 }) => stats2.peakHour === null,
      render(el, { stats: stats2 }) {
        const h = stats2.peakHour ?? 0;
        kicker(el, "Your peak writing hour");
        const label = hourLabel(h);
        const big = el.createDiv({ cls: "vw-big vw-stamp" }).createSpan({ cls: "vw-big-num", text: label });
        big.style.setProperty("--len", String(Math.max(3, label.length)));
        const chart = el.createDiv({ cls: "vw-hours", attr: { "aria-hidden": "true" } });
        const max = Math.max(...stats2.byHour, 1);
        stats2.byHour.forEach((n, i) => {
          const bar = chart.createDiv({ cls: i === h ? "vw-hour is-peak" : "vw-hour" });
          bar.style.setProperty("--h", String(Math.max(0.04, n / max)));
          bar.style.setProperty("--i", String(i));
          if (i === h) {
            const edge = i <= 1 ? " is-start" : i >= 22 ? " is-end" : "";
            bar.createSpan({ cls: `vw-hour-glyph${edge}`, text: h >= 6 && h < 18 ? "\u2600\uFE0F" : "\u{1F319}" });
          }
        });
        const axis = el.createDiv({ cls: "vw-hours-axis" });
        for (const t of ["12a", "6a", "12p", "6p", ""]) axis.createSpan({ text: t });
        line(el, hourQuip(h));
      }
    },
    {
      id: "top-note",
      chapter: "hits",
      skip: ({ stats: stats2 }) => stats2.topNotes.length === 0,
      render(el, { stats: stats2 }) {
        const [first, ...rest] = stats2.topNotes;
        kicker(el, "Your #1 note of the year");
        const title = el.createDiv({ cls: "vw-title vw-stamp vw-crowned" });
        title.createSpan({ cls: "vw-crown", text: "\u{1F451}", attr: { "aria-hidden": "true" } });
        title.createSpan({ text: first.name });
        line(el, `Linked ${fmt(first.count)} ${first.count === 1 ? "time" : "times"}. Your vault's main character.`);
        if (rest.length) {
          const list = el.createEl("ol", { cls: "vw-rank", attr: { start: "2" } });
          rest.forEach((r, i) => {
            const li = list.createEl("li");
            li.style.setProperty("--j", String(i));
            li.createSpan({ cls: "vw-rank-name", text: r.name });
            li.createSpan({ cls: "vw-rank-count", text: `${fmt(r.count)} links` });
          });
        }
        const t = window.setTimeout(() => burstFrom(title, PARTY, 18), 700);
        return { destroy: () => window.clearTimeout(t) };
      }
    },
    {
      id: "top-tags",
      chapter: "hits",
      skip: ({ stats: stats2 }) => stats2.topTags.length === 0,
      render(el, { stats: stats2 }) {
        kicker(el, stats2.topTags.length === 1 ? "Your top genre" : "Your top genres");
        const chips = el.createDiv({ cls: "vw-chips" });
        stats2.topTags.slice(0, 3).forEach((t, i) => {
          const chip = chips.createDiv({ cls: "vw-chip", text: `#${t.name}` });
          chip.style.setProperty("--i", String(i));
        });
        const top = stats2.topTags[0];
        line(el, `#${top.name} showed up in ${fmt(top.count)} ${top.count === 1 ? "note" : "notes"}.`);
      }
    },
    {
      id: "untitled-club",
      chapter: "roast",
      skip: ({ stats: stats2, settings: settings2 }) => !settings2.roasts || stats2.roast.untitled < 3,
      render(el, { stats: stats2 }) {
        const ghosts = el.createDiv({ cls: "vw-float vw-ghosts", attr: { "aria-hidden": "true" } });
        ["Untitled", "Untitled 2", "Untitled 7", "Untitled 3", "Untitled 12"].forEach((g, i) => {
          ghosts.createSpan({ cls: "vw-ghost", text: g }).style.setProperty("--i", String(i));
        });
        kicker(el, "Welcome to the Untitled Club");
        const stop = bigNumber(el, stats2.roast.untitled, "notes called \u201CUntitled\u201D", { burst: false });
        line(el, "They have names in their hearts.");
        return { destroy: stop };
      }
    },
    {
      id: "personality",
      chapter: "personality",
      palette: ({ stats: stats2 }) => {
        const a = ARCHETYPES[stats2.personality.primary.id];
        return { label: "The reveal", bg: a.color, bg2: a.color, ink: a.ink, accent: "#FFFFFF", doodles: ["\u2726", a.glyph, "\u2736"] };
      },
      render(el, { stats: stats2 }) {
        const { primary, secondary } = stats2.personality;
        const a = ARCHETYPES[primary.id];
        const b = ARCHETYPES[secondary.id];
        el.addClass("vw-card-personality");
        kicker(el, "Your note personality is\u2026");
        const flip = el.createDiv({ cls: "vw-flip", attr: { "aria-label": "Your note personality, hidden. Tap or press Enter to reveal." } });
        const inner = flip.createDiv({ cls: "vw-flip-inner" });
        const back = inner.createDiv({ cls: "vw-flip-face vw-flip-back" });
        back.createDiv({ cls: "vw-flip-q", text: "?" });
        back.createDiv({ cls: "vw-flip-hint", text: "Tap to reveal" });
        const front = inner.createDiv({ cls: "vw-flip-face vw-flip-front" });
        front.createDiv({ cls: "vw-glyph", text: a.glyph });
        front.createDiv({ cls: "vw-archetype", text: a.name });
        const after = el.createDiv({ cls: "vw-after" });
        line(after, a.tagline, "vw-tagline");
        line(after, `With a hint of ${b.name} ${b.glyph}`, "vw-line vw-hint-of");
        line(after, `Picked ${primary.reason}.`, "vw-why");
        if (isStatic()) {
          el.closest(".vw-card")?.addClass("is-revealed");
          return;
        }
        let state = "hidden";
        const timers = [];
        const reveal = () => {
          if (state !== "hidden") return state === "revealing";
          state = "revealing";
          const card = el.closest(".vw-card") ?? el;
          card.addClass("is-revealing");
          timers.push(
            window.setTimeout(() => {
              card.addClass("is-revealed");
              flip.setAttr("aria-label", `Your note personality: ${a.name}`);
            }, 420),
            window.setTimeout(() => {
              state = "revealed";
              burstFrom(flip, [a.color, "#FFFFFF", "#FFD23F", "#1A1433"], 60);
            }, 820)
          );
          return true;
        };
        return { onTap: reveal, destroy: () => timers.forEach((t) => window.clearTimeout(t)) };
      }
    },
    {
      id: "summary",
      chapter: "finale",
      skip: ({ stats: stats2 }) => stats2.totals.notesBorn === 0,
      render(el, { stats: stats2 }) {
        const a = ARCHETYPES[stats2.personality.primary.id];
        el.addClass("vw-card-summary");
        el.createDiv({ cls: "vw-summary-title", text: `My ${stats2.year} in notes` });
        const grid2 = el.createDiv({ cls: "vw-summary-grid" });
        const tile = (label, value, cls = "") => {
          const t = grid2.createDiv({ cls: `vw-tile-card ${cls}` });
          t.createDiv({ cls: "vw-tile-label", text: label });
          t.createDiv({ cls: "vw-tile-value", text: value });
          return t;
        };
        tile("Words written", fmt(stats2.totals.wordsThisYear), "is-grape");
        if (stats2.streak.longest >= 2) tile("Longest streak \u{1F525}", `${stats2.streak.longest} days`, "is-tangerine");
        else tile("New notes", fmt(stats2.totals.notesBorn), "is-tangerine");
        tile("Peak hour", stats2.peakHour === null ? "?" : hourLabel(stats2.peakHour), "is-lagoon");
        tile("Top tag", stats2.topTags[0] ? `#${stats2.topTags[0].name}` : "None yet", "is-bubblegum");
        tile("Top note", stats2.topNotes[0]?.name ?? "None yet", "is-paper is-wide");
        const p = tile("Note personality", `${a.glyph} ${a.name}`, "is-archetype is-wide");
        p.style.setProperty("--vw-arch", a.color);
        p.style.setProperty("--vw-arch-ink", a.ink);
        Array.from(grid2.children).forEach((t, i) => {
          const el2 = t;
          el2.style.setProperty("--i", String(i));
          el2.style.setProperty("--tilt", `${(i * 3 % 5 - 2) * 0.8}deg`);
        });
      }
    },
    {
      id: "outro",
      chapter: "outro",
      render(el, { stats: stats2 }) {
        el.addClass("vw-card-intro");
        kicker(el, "That's a wrap");
        el.createDiv({ cls: "vw-title vw-stamp", text: `See you in ${stats2.year + 1}.` });
        line(el, "More cards, badges and image export are on the way.");
        const t = window.setTimeout(() => {
          const card = el.closest(".vw-card");
          if (card) confetti(card, { colors: PARTY, mode: "rain" });
        }, 300);
        return { destroy: () => window.clearTimeout(t) };
      }
    }
  ];
  function visibleCards(ctx2) {
    return CARDS.filter((c) => !c.skip?.(ctx2));
  }

  // node_modules/html-to-image/es/util.js
  function resolveUrl(url, baseUrl) {
    if (url.match(/^[a-z]+:\/\//i)) {
      return url;
    }
    if (url.match(/^\/\//)) {
      return window.location.protocol + url;
    }
    if (url.match(/^[a-z]+:/i)) {
      return url;
    }
    const doc = document.implementation.createHTMLDocument();
    const base = doc.createElement("base");
    const a = doc.createElement("a");
    doc.head.appendChild(base);
    doc.body.appendChild(a);
    if (baseUrl) {
      base.href = baseUrl;
    }
    a.href = url;
    return a.href;
  }
  var uuid = /* @__PURE__ */ (() => {
    let counter = 0;
    const random = () => (
      // eslint-disable-next-line no-bitwise
      `0000${(Math.random() * 36 ** 4 << 0).toString(36)}`.slice(-4)
    );
    return () => {
      counter += 1;
      return `u${random()}${counter}`;
    };
  })();
  function toArray(arrayLike) {
    const arr = [];
    for (let i = 0, l = arrayLike.length; i < l; i++) {
      arr.push(arrayLike[i]);
    }
    return arr;
  }
  var styleProps = null;
  function getStyleProperties(options = {}) {
    if (styleProps) {
      return styleProps;
    }
    if (options.includeStyleProperties) {
      styleProps = options.includeStyleProperties;
      return styleProps;
    }
    styleProps = toArray(window.getComputedStyle(document.documentElement));
    return styleProps;
  }
  function px(node, styleProperty) {
    const win = node.ownerDocument.defaultView || window;
    const val = win.getComputedStyle(node).getPropertyValue(styleProperty);
    return val ? parseFloat(val.replace("px", "")) : 0;
  }
  function getNodeWidth(node) {
    const leftBorder = px(node, "border-left-width");
    const rightBorder = px(node, "border-right-width");
    return node.clientWidth + leftBorder + rightBorder;
  }
  function getNodeHeight(node) {
    const topBorder = px(node, "border-top-width");
    const bottomBorder = px(node, "border-bottom-width");
    return node.clientHeight + topBorder + bottomBorder;
  }
  function getImageSize(targetNode, options = {}) {
    const width = options.width || getNodeWidth(targetNode);
    const height = options.height || getNodeHeight(targetNode);
    return { width, height };
  }
  function getPixelRatio() {
    let ratio;
    let FINAL_PROCESS;
    try {
      FINAL_PROCESS = process;
    } catch (e) {
    }
    const val = FINAL_PROCESS && FINAL_PROCESS.env ? FINAL_PROCESS.env.devicePixelRatio : null;
    if (val) {
      ratio = parseInt(val, 10);
      if (Number.isNaN(ratio)) {
        ratio = 1;
      }
    }
    return ratio || window.devicePixelRatio || 1;
  }
  var canvasDimensionLimit = 16384;
  function checkCanvasDimensions(canvas) {
    if (canvas.width > canvasDimensionLimit || canvas.height > canvasDimensionLimit) {
      if (canvas.width > canvasDimensionLimit && canvas.height > canvasDimensionLimit) {
        if (canvas.width > canvas.height) {
          canvas.height *= canvasDimensionLimit / canvas.width;
          canvas.width = canvasDimensionLimit;
        } else {
          canvas.width *= canvasDimensionLimit / canvas.height;
          canvas.height = canvasDimensionLimit;
        }
      } else if (canvas.width > canvasDimensionLimit) {
        canvas.height *= canvasDimensionLimit / canvas.width;
        canvas.width = canvasDimensionLimit;
      } else {
        canvas.width *= canvasDimensionLimit / canvas.height;
        canvas.height = canvasDimensionLimit;
      }
    }
  }
  function canvasToBlob(canvas, options = {}) {
    if (canvas.toBlob) {
      return new Promise((resolve) => {
        canvas.toBlob(resolve, options.type ? options.type : "image/png", options.quality ? options.quality : 1);
      });
    }
    return new Promise((resolve) => {
      const binaryString = window.atob(canvas.toDataURL(options.type ? options.type : void 0, options.quality ? options.quality : void 0).split(",")[1]);
      const len = binaryString.length;
      const binaryArray = new Uint8Array(len);
      for (let i = 0; i < len; i += 1) {
        binaryArray[i] = binaryString.charCodeAt(i);
      }
      resolve(new Blob([binaryArray], {
        type: options.type ? options.type : "image/png"
      }));
    });
  }
  function createImage(url) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        img.decode().then(() => {
          requestAnimationFrame(() => resolve(img));
        });
      };
      img.onerror = reject;
      img.crossOrigin = "anonymous";
      img.decoding = "async";
      img.src = url;
    });
  }
  async function svgToDataURL(svg) {
    return Promise.resolve().then(() => new XMLSerializer().serializeToString(svg)).then(encodeURIComponent).then((html) => `data:image/svg+xml;charset=utf-8,${html}`);
  }
  async function nodeToDataURL(node, width, height) {
    const xmlns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(xmlns, "svg");
    const foreignObject = document.createElementNS(xmlns, "foreignObject");
    svg.setAttribute("width", `${width}`);
    svg.setAttribute("height", `${height}`);
    svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
    foreignObject.setAttribute("width", "100%");
    foreignObject.setAttribute("height", "100%");
    foreignObject.setAttribute("x", "0");
    foreignObject.setAttribute("y", "0");
    foreignObject.setAttribute("externalResourcesRequired", "true");
    svg.appendChild(foreignObject);
    foreignObject.appendChild(node);
    return svgToDataURL(svg);
  }
  var isInstanceOfElement = (node, instance) => {
    if (node instanceof instance)
      return true;
    const nodePrototype = Object.getPrototypeOf(node);
    if (nodePrototype === null)
      return false;
    return nodePrototype.constructor.name === instance.name || isInstanceOfElement(nodePrototype, instance);
  };

  // node_modules/html-to-image/es/clone-pseudos.js
  function formatCSSText(style) {
    const content = style.getPropertyValue("content");
    return `${style.cssText} content: '${content.replace(/'|"/g, "")}';`;
  }
  function formatCSSProperties(style, options) {
    return getStyleProperties(options).map((name) => {
      const value = style.getPropertyValue(name);
      const priority = style.getPropertyPriority(name);
      return `${name}: ${value}${priority ? " !important" : ""};`;
    }).join(" ");
  }
  function getPseudoElementStyle(className, pseudo, style, options) {
    const selector = `.${className}:${pseudo}`;
    const cssText = style.cssText ? formatCSSText(style) : formatCSSProperties(style, options);
    return document.createTextNode(`${selector}{${cssText}}`);
  }
  function clonePseudoElement(nativeNode, clonedNode, pseudo, options) {
    const style = window.getComputedStyle(nativeNode, pseudo);
    const content = style.getPropertyValue("content");
    if (content === "" || content === "none") {
      return;
    }
    const className = uuid();
    try {
      clonedNode.className = `${clonedNode.className} ${className}`;
    } catch (err) {
      return;
    }
    const styleElement = document.createElement("style");
    styleElement.appendChild(getPseudoElementStyle(className, pseudo, style, options));
    clonedNode.appendChild(styleElement);
  }
  function clonePseudoElements(nativeNode, clonedNode, options) {
    clonePseudoElement(nativeNode, clonedNode, ":before", options);
    clonePseudoElement(nativeNode, clonedNode, ":after", options);
  }

  // node_modules/html-to-image/es/mimes.js
  var WOFF = "application/font-woff";
  var JPEG = "image/jpeg";
  var mimes = {
    woff: WOFF,
    woff2: WOFF,
    ttf: "application/font-truetype",
    eot: "application/vnd.ms-fontobject",
    png: "image/png",
    jpg: JPEG,
    jpeg: JPEG,
    gif: "image/gif",
    tiff: "image/tiff",
    svg: "image/svg+xml",
    webp: "image/webp"
  };
  function getExtension(url) {
    const match = /\.([^./]*?)$/g.exec(url);
    return match ? match[1] : "";
  }
  function getMimeType(url) {
    const extension = getExtension(url).toLowerCase();
    return mimes[extension] || "";
  }

  // node_modules/html-to-image/es/dataurl.js
  function getContentFromDataUrl(dataURL) {
    return dataURL.split(/,/)[1];
  }
  function isDataUrl(url) {
    return url.search(/^(data:)/) !== -1;
  }
  function makeDataUrl(content, mimeType) {
    return `data:${mimeType};base64,${content}`;
  }
  async function fetchAsDataURL(url, init, process2) {
    const res = await fetch(url, init);
    if (res.status === 404) {
      throw new Error(`Resource "${res.url}" not found`);
    }
    const blob = await res.blob();
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = reject;
      reader.onloadend = () => {
        try {
          resolve(process2({ res, result: reader.result }));
        } catch (error) {
          reject(error);
        }
      };
      reader.readAsDataURL(blob);
    });
  }
  var cache = {};
  function getCacheKey(url, contentType, includeQueryParams) {
    let key = url.replace(/\?.*/, "");
    if (includeQueryParams) {
      key = url;
    }
    if (/ttf|otf|eot|woff2?/i.test(key)) {
      key = key.replace(/.*\//, "");
    }
    return contentType ? `[${contentType}]${key}` : key;
  }
  async function resourceToDataURL(resourceUrl, contentType, options) {
    const cacheKey = getCacheKey(resourceUrl, contentType, options.includeQueryParams);
    if (cache[cacheKey] != null) {
      return cache[cacheKey];
    }
    if (options.cacheBust) {
      resourceUrl += (/\?/.test(resourceUrl) ? "&" : "?") + (/* @__PURE__ */ new Date()).getTime();
    }
    let dataURL;
    try {
      const content = await fetchAsDataURL(resourceUrl, options.fetchRequestInit, ({ res, result }) => {
        if (!contentType) {
          contentType = res.headers.get("Content-Type") || "";
        }
        return getContentFromDataUrl(result);
      });
      dataURL = makeDataUrl(content, contentType);
    } catch (error) {
      dataURL = options.imagePlaceholder || "";
      let msg = `Failed to fetch resource: ${resourceUrl}`;
      if (error) {
        msg = typeof error === "string" ? error : error.message;
      }
      if (msg) {
        console.warn(msg);
      }
    }
    cache[cacheKey] = dataURL;
    return dataURL;
  }

  // node_modules/html-to-image/es/clone-node.js
  async function cloneCanvasElement(canvas) {
    const dataURL = canvas.toDataURL();
    if (dataURL === "data:,") {
      return canvas.cloneNode(false);
    }
    return createImage(dataURL);
  }
  async function cloneVideoElement(video, options) {
    if (video.currentSrc) {
      const canvas = document.createElement("canvas");
      const ctx2 = canvas.getContext("2d");
      canvas.width = video.clientWidth;
      canvas.height = video.clientHeight;
      ctx2 === null || ctx2 === void 0 ? void 0 : ctx2.drawImage(video, 0, 0, canvas.width, canvas.height);
      const dataURL2 = canvas.toDataURL();
      return createImage(dataURL2);
    }
    const poster = video.poster;
    const contentType = getMimeType(poster);
    const dataURL = await resourceToDataURL(poster, contentType, options);
    return createImage(dataURL);
  }
  async function cloneIFrameElement(iframe, options) {
    var _a;
    try {
      if ((_a = iframe === null || iframe === void 0 ? void 0 : iframe.contentDocument) === null || _a === void 0 ? void 0 : _a.body) {
        return await cloneNode(iframe.contentDocument.body, options, true);
      }
    } catch (_b) {
    }
    return iframe.cloneNode(false);
  }
  async function cloneSingleNode(node, options) {
    if (isInstanceOfElement(node, HTMLCanvasElement)) {
      return cloneCanvasElement(node);
    }
    if (isInstanceOfElement(node, HTMLVideoElement)) {
      return cloneVideoElement(node, options);
    }
    if (isInstanceOfElement(node, HTMLIFrameElement)) {
      return cloneIFrameElement(node, options);
    }
    return node.cloneNode(isSVGElement(node));
  }
  var isSlotElement = (node) => node.tagName != null && node.tagName.toUpperCase() === "SLOT";
  var isSVGElement = (node) => node.tagName != null && node.tagName.toUpperCase() === "SVG";
  async function cloneChildren(nativeNode, clonedNode, options) {
    var _a, _b;
    if (isSVGElement(clonedNode)) {
      return clonedNode;
    }
    let children = [];
    if (isSlotElement(nativeNode) && nativeNode.assignedNodes) {
      children = toArray(nativeNode.assignedNodes());
    } else if (isInstanceOfElement(nativeNode, HTMLIFrameElement) && ((_a = nativeNode.contentDocument) === null || _a === void 0 ? void 0 : _a.body)) {
      children = toArray(nativeNode.contentDocument.body.childNodes);
    } else {
      children = toArray(((_b = nativeNode.shadowRoot) !== null && _b !== void 0 ? _b : nativeNode).childNodes);
    }
    if (children.length === 0 || isInstanceOfElement(nativeNode, HTMLVideoElement)) {
      return clonedNode;
    }
    await children.reduce((deferred, child) => deferred.then(() => cloneNode(child, options)).then((clonedChild) => {
      if (clonedChild) {
        clonedNode.appendChild(clonedChild);
      }
    }), Promise.resolve());
    return clonedNode;
  }
  function cloneCSSStyle(nativeNode, clonedNode, options) {
    const targetStyle = clonedNode.style;
    if (!targetStyle) {
      return;
    }
    const sourceStyle = window.getComputedStyle(nativeNode);
    if (sourceStyle.cssText) {
      targetStyle.cssText = sourceStyle.cssText;
      targetStyle.transformOrigin = sourceStyle.transformOrigin;
    } else {
      getStyleProperties(options).forEach((name) => {
        let value = sourceStyle.getPropertyValue(name);
        if (name === "font-size" && value.endsWith("px")) {
          const reducedFont = Math.floor(parseFloat(value.substring(0, value.length - 2))) - 0.1;
          value = `${reducedFont}px`;
        }
        if (isInstanceOfElement(nativeNode, HTMLIFrameElement) && name === "display" && value === "inline") {
          value = "block";
        }
        if (name === "d" && clonedNode.getAttribute("d")) {
          value = `path(${clonedNode.getAttribute("d")})`;
        }
        targetStyle.setProperty(name, value, sourceStyle.getPropertyPriority(name));
      });
    }
  }
  function cloneInputValue(nativeNode, clonedNode) {
    if (isInstanceOfElement(nativeNode, HTMLTextAreaElement)) {
      clonedNode.innerHTML = nativeNode.value;
    }
    if (isInstanceOfElement(nativeNode, HTMLInputElement)) {
      clonedNode.setAttribute("value", nativeNode.value);
    }
  }
  function cloneSelectValue(nativeNode, clonedNode) {
    if (isInstanceOfElement(nativeNode, HTMLSelectElement)) {
      const clonedSelect = clonedNode;
      const selectedOption = Array.from(clonedSelect.children).find((child) => nativeNode.value === child.getAttribute("value"));
      if (selectedOption) {
        selectedOption.setAttribute("selected", "");
      }
    }
  }
  function decorate(nativeNode, clonedNode, options) {
    if (isInstanceOfElement(clonedNode, Element)) {
      cloneCSSStyle(nativeNode, clonedNode, options);
      clonePseudoElements(nativeNode, clonedNode, options);
      cloneInputValue(nativeNode, clonedNode);
      cloneSelectValue(nativeNode, clonedNode);
    }
    return clonedNode;
  }
  async function ensureSVGSymbols(clone, options) {
    const uses = clone.querySelectorAll ? clone.querySelectorAll("use") : [];
    if (uses.length === 0) {
      return clone;
    }
    const processedDefs = {};
    for (let i = 0; i < uses.length; i++) {
      const use = uses[i];
      const id = use.getAttribute("xlink:href");
      if (id) {
        const exist = clone.querySelector(id);
        const definition = document.querySelector(id);
        if (!exist && definition && !processedDefs[id]) {
          processedDefs[id] = await cloneNode(definition, options, true);
        }
      }
    }
    const nodes = Object.values(processedDefs);
    if (nodes.length) {
      const ns = "http://www.w3.org/1999/xhtml";
      const svg = document.createElementNS(ns, "svg");
      svg.setAttribute("xmlns", ns);
      svg.style.position = "absolute";
      svg.style.width = "0";
      svg.style.height = "0";
      svg.style.overflow = "hidden";
      svg.style.display = "none";
      const defs = document.createElementNS(ns, "defs");
      svg.appendChild(defs);
      for (let i = 0; i < nodes.length; i++) {
        defs.appendChild(nodes[i]);
      }
      clone.appendChild(svg);
    }
    return clone;
  }
  async function cloneNode(node, options, isRoot) {
    if (!isRoot && options.filter && !options.filter(node)) {
      return null;
    }
    return Promise.resolve(node).then((clonedNode) => cloneSingleNode(clonedNode, options)).then((clonedNode) => cloneChildren(node, clonedNode, options)).then((clonedNode) => decorate(node, clonedNode, options)).then((clonedNode) => ensureSVGSymbols(clonedNode, options));
  }

  // node_modules/html-to-image/es/embed-resources.js
  var URL_REGEX = /url\((['"]?)([^'"]+?)\1\)/g;
  var URL_WITH_FORMAT_REGEX = /url\([^)]+\)\s*format\((["']?)([^"']+)\1\)/g;
  var FONT_SRC_REGEX = /src:\s*(?:url\([^)]+\)\s*format\([^)]+\)[,;]\s*)+/g;
  function toRegex(url) {
    const escaped = url.replace(/([.*+?^${}()|\[\]\/\\])/g, "\\$1");
    return new RegExp(`(url\\(['"]?)(${escaped})(['"]?\\))`, "g");
  }
  function parseURLs(cssText) {
    const urls = [];
    cssText.replace(URL_REGEX, (raw, quotation, url) => {
      urls.push(url);
      return raw;
    });
    return urls.filter((url) => !isDataUrl(url));
  }
  async function embed(cssText, resourceURL, baseURL, options, getContentFromUrl) {
    try {
      const resolvedURL = baseURL ? resolveUrl(resourceURL, baseURL) : resourceURL;
      const contentType = getMimeType(resourceURL);
      let dataURL;
      if (getContentFromUrl) {
        const content = await getContentFromUrl(resolvedURL);
        dataURL = makeDataUrl(content, contentType);
      } else {
        dataURL = await resourceToDataURL(resolvedURL, contentType, options);
      }
      return cssText.replace(toRegex(resourceURL), `$1${dataURL}$3`);
    } catch (error) {
    }
    return cssText;
  }
  function filterPreferredFontFormat(str, { preferredFontFormat }) {
    return !preferredFontFormat ? str : str.replace(FONT_SRC_REGEX, (match) => {
      while (true) {
        const [src, , format] = URL_WITH_FORMAT_REGEX.exec(match) || [];
        if (!format) {
          return "";
        }
        if (format === preferredFontFormat) {
          return `src: ${src};`;
        }
      }
    });
  }
  function shouldEmbed(url) {
    return url.search(URL_REGEX) !== -1;
  }
  async function embedResources(cssText, baseUrl, options) {
    if (!shouldEmbed(cssText)) {
      return cssText;
    }
    const filteredCSSText = filterPreferredFontFormat(cssText, options);
    const urls = parseURLs(filteredCSSText);
    return urls.reduce((deferred, url) => deferred.then((css) => embed(css, url, baseUrl, options)), Promise.resolve(filteredCSSText));
  }

  // node_modules/html-to-image/es/embed-images.js
  async function embedProp(propName, node, options) {
    var _a;
    const propValue = (_a = node.style) === null || _a === void 0 ? void 0 : _a.getPropertyValue(propName);
    if (propValue) {
      const cssString = await embedResources(propValue, null, options);
      node.style.setProperty(propName, cssString, node.style.getPropertyPriority(propName));
      return true;
    }
    return false;
  }
  async function embedBackground(clonedNode, options) {
    ;
    await embedProp("background", clonedNode, options) || await embedProp("background-image", clonedNode, options);
    await embedProp("mask", clonedNode, options) || await embedProp("-webkit-mask", clonedNode, options) || await embedProp("mask-image", clonedNode, options) || await embedProp("-webkit-mask-image", clonedNode, options);
  }
  async function embedImageNode(clonedNode, options) {
    const isImageElement = isInstanceOfElement(clonedNode, HTMLImageElement);
    if (!(isImageElement && !isDataUrl(clonedNode.src)) && !(isInstanceOfElement(clonedNode, SVGImageElement) && !isDataUrl(clonedNode.href.baseVal))) {
      return;
    }
    const url = isImageElement ? clonedNode.src : clonedNode.href.baseVal;
    const dataURL = await resourceToDataURL(url, getMimeType(url), options);
    await new Promise((resolve, reject) => {
      clonedNode.onload = resolve;
      clonedNode.onerror = options.onImageErrorHandler ? (...attributes) => {
        try {
          resolve(options.onImageErrorHandler(...attributes));
        } catch (error) {
          reject(error);
        }
      } : reject;
      const image = clonedNode;
      if (image.decode) {
        image.decode = resolve;
      }
      if (image.loading === "lazy") {
        image.loading = "eager";
      }
      if (isImageElement) {
        clonedNode.srcset = "";
        clonedNode.src = dataURL;
      } else {
        clonedNode.href.baseVal = dataURL;
      }
    });
  }
  async function embedChildren(clonedNode, options) {
    const children = toArray(clonedNode.childNodes);
    const deferreds = children.map((child) => embedImages(child, options));
    await Promise.all(deferreds).then(() => clonedNode);
  }
  async function embedImages(clonedNode, options) {
    if (isInstanceOfElement(clonedNode, Element)) {
      await embedBackground(clonedNode, options);
      await embedImageNode(clonedNode, options);
      await embedChildren(clonedNode, options);
    }
  }

  // node_modules/html-to-image/es/apply-style.js
  function applyStyle(node, options) {
    const { style } = node;
    if (options.backgroundColor) {
      style.backgroundColor = options.backgroundColor;
    }
    if (options.width) {
      style.width = `${options.width}px`;
    }
    if (options.height) {
      style.height = `${options.height}px`;
    }
    const manual = options.style;
    if (manual != null) {
      Object.keys(manual).forEach((key) => {
        style[key] = manual[key];
      });
    }
    return node;
  }

  // node_modules/html-to-image/es/embed-webfonts.js
  var cssFetchCache = {};
  async function fetchCSS(url) {
    let cache2 = cssFetchCache[url];
    if (cache2 != null) {
      return cache2;
    }
    const res = await fetch(url);
    const cssText = await res.text();
    cache2 = { url, cssText };
    cssFetchCache[url] = cache2;
    return cache2;
  }
  async function embedFonts(data, options) {
    let cssText = data.cssText;
    const regexUrl = /url\(["']?([^"')]+)["']?\)/g;
    const fontLocs = cssText.match(/url\([^)]+\)/g) || [];
    const loadFonts = fontLocs.map(async (loc) => {
      let url = loc.replace(regexUrl, "$1");
      if (!url.startsWith("https://")) {
        url = new URL(url, data.url).href;
      }
      return fetchAsDataURL(url, options.fetchRequestInit, ({ result }) => {
        cssText = cssText.replace(loc, `url(${result})`);
        return [loc, result];
      });
    });
    return Promise.all(loadFonts).then(() => cssText);
  }
  function parseCSS(source) {
    if (source == null) {
      return [];
    }
    const result = [];
    const commentsRegex = /(\/\*[\s\S]*?\*\/)/gi;
    let cssText = source.replace(commentsRegex, "");
    const keyframesRegex = new RegExp("((@.*?keyframes [\\s\\S]*?){([\\s\\S]*?}\\s*?)})", "gi");
    while (true) {
      const matches = keyframesRegex.exec(cssText);
      if (matches === null) {
        break;
      }
      result.push(matches[0]);
    }
    cssText = cssText.replace(keyframesRegex, "");
    const importRegex = /@import[\s\S]*?url\([^)]*\)[\s\S]*?;/gi;
    const combinedCSSRegex = "((\\s*?(?:\\/\\*[\\s\\S]*?\\*\\/)?\\s*?@media[\\s\\S]*?){([\\s\\S]*?)}\\s*?})|(([\\s\\S]*?){([\\s\\S]*?)})";
    const unifiedRegex = new RegExp(combinedCSSRegex, "gi");
    while (true) {
      let matches = importRegex.exec(cssText);
      if (matches === null) {
        matches = unifiedRegex.exec(cssText);
        if (matches === null) {
          break;
        } else {
          importRegex.lastIndex = unifiedRegex.lastIndex;
        }
      } else {
        unifiedRegex.lastIndex = importRegex.lastIndex;
      }
      result.push(matches[0]);
    }
    return result;
  }
  async function getCSSRules(styleSheets, options) {
    const ret = [];
    const deferreds = [];
    styleSheets.forEach((sheet) => {
      if ("cssRules" in sheet) {
        try {
          toArray(sheet.cssRules || []).forEach((item, index) => {
            if (item.type === CSSRule.IMPORT_RULE) {
              let importIndex = index + 1;
              const url = item.href;
              const deferred = fetchCSS(url).then((metadata) => embedFonts(metadata, options)).then((cssText) => parseCSS(cssText).forEach((rule) => {
                try {
                  sheet.insertRule(rule, rule.startsWith("@import") ? importIndex += 1 : sheet.cssRules.length);
                } catch (error) {
                  console.error("Error inserting rule from remote css", {
                    rule,
                    error
                  });
                }
              })).catch((e) => {
                console.error("Error loading remote css", e.toString());
              });
              deferreds.push(deferred);
            }
          });
        } catch (e) {
          const inline = styleSheets.find((a) => a.href == null) || document.styleSheets[0];
          if (sheet.href != null) {
            deferreds.push(fetchCSS(sheet.href).then((metadata) => embedFonts(metadata, options)).then((cssText) => parseCSS(cssText).forEach((rule) => {
              inline.insertRule(rule, inline.cssRules.length);
            })).catch((err) => {
              console.error("Error loading remote stylesheet", err);
            }));
          }
          console.error("Error inlining remote css file", e);
        }
      }
    });
    return Promise.all(deferreds).then(() => {
      styleSheets.forEach((sheet) => {
        if ("cssRules" in sheet) {
          try {
            toArray(sheet.cssRules || []).forEach((item) => {
              ret.push(item);
            });
          } catch (e) {
            console.error(`Error while reading CSS rules from ${sheet.href}`, e);
          }
        }
      });
      return ret;
    });
  }
  function getWebFontRules(cssRules) {
    return cssRules.filter((rule) => rule.type === CSSRule.FONT_FACE_RULE).filter((rule) => shouldEmbed(rule.style.getPropertyValue("src")));
  }
  async function parseWebFontRules(node, options) {
    if (node.ownerDocument == null) {
      throw new Error("Provided element is not within a Document");
    }
    const styleSheets = toArray(node.ownerDocument.styleSheets);
    const cssRules = await getCSSRules(styleSheets, options);
    return getWebFontRules(cssRules);
  }
  function normalizeFontFamily(font) {
    return font.trim().replace(/["']/g, "");
  }
  function getUsedFonts(node) {
    const fonts = /* @__PURE__ */ new Set();
    function traverse(node2) {
      const fontFamily = node2.style.fontFamily || getComputedStyle(node2).fontFamily;
      fontFamily.split(",").forEach((font) => {
        fonts.add(normalizeFontFamily(font));
      });
      Array.from(node2.children).forEach((child) => {
        if (child instanceof HTMLElement) {
          traverse(child);
        }
      });
    }
    traverse(node);
    return fonts;
  }
  async function getWebFontCSS(node, options) {
    const rules = await parseWebFontRules(node, options);
    const usedFonts = getUsedFonts(node);
    const cssTexts = await Promise.all(rules.filter((rule) => usedFonts.has(normalizeFontFamily(rule.style.fontFamily))).map((rule) => {
      const baseUrl = rule.parentStyleSheet ? rule.parentStyleSheet.href : null;
      return embedResources(rule.cssText, baseUrl, options);
    }));
    return cssTexts.join("\n");
  }
  async function embedWebFonts(clonedNode, options) {
    const cssText = options.fontEmbedCSS != null ? options.fontEmbedCSS : options.skipFonts ? null : await getWebFontCSS(clonedNode, options);
    if (cssText) {
      const styleNode = document.createElement("style");
      const sytleContent = document.createTextNode(cssText);
      styleNode.appendChild(sytleContent);
      if (clonedNode.firstChild) {
        clonedNode.insertBefore(styleNode, clonedNode.firstChild);
      } else {
        clonedNode.appendChild(styleNode);
      }
    }
  }

  // node_modules/html-to-image/es/index.js
  async function toSvg(node, options = {}) {
    const { width, height } = getImageSize(node, options);
    const clonedNode = await cloneNode(node, options, true);
    await embedWebFonts(clonedNode, options);
    await embedImages(clonedNode, options);
    applyStyle(clonedNode, options);
    const datauri = await nodeToDataURL(clonedNode, width, height);
    return datauri;
  }
  async function toCanvas(node, options = {}) {
    const { width, height } = getImageSize(node, options);
    const svg = await toSvg(node, options);
    const img = await createImage(svg);
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");
    const ratio = options.pixelRatio || getPixelRatio();
    const canvasWidth = options.canvasWidth || width;
    const canvasHeight = options.canvasHeight || height;
    canvas.width = canvasWidth * ratio;
    canvas.height = canvasHeight * ratio;
    if (!options.skipAutoScale) {
      checkCanvasDimensions(canvas);
    }
    canvas.style.width = `${canvasWidth}`;
    canvas.style.height = `${canvasHeight}`;
    if (options.backgroundColor) {
      context.fillStyle = options.backgroundColor;
      context.fillRect(0, 0, canvas.width, canvas.height);
    }
    context.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas;
  }
  async function toBlob(node, options = {}) {
    const canvas = await toCanvas(node, options);
    const blob = await canvasToBlob(canvas);
    return blob;
  }

  // src/viewer/player.ts
  function paletteFor(def, ctx2) {
    return def.palette?.(ctx2) ?? CHAPTERS[def.chapter];
  }
  function paint(el, p) {
    el.style.setProperty("--vw-bg", p.bg);
    el.style.setProperty("--vw-bg2", p.bg2);
    el.style.setProperty("--vw-ink", p.ink);
    el.style.setProperty("--vw-accent", p.accent);
  }
  function mountCard(stage, def, ctx2) {
    const palette = paletteFor(def, ctx2);
    const card = stage.createDiv({ cls: `vw-card vw-card-${def.id}` });
    paint(card, palette);
    const deco = card.createDiv({ cls: "vw-deco", attr: { "aria-hidden": "true" } });
    deco.createDiv({ cls: "vw-blob vw-blob-a" });
    deco.createDiv({ cls: "vw-blob vw-blob-b" });
    for (const [i, glyph] of (palette.doodles ?? []).entries()) {
      deco.createSpan({ cls: `vw-doodle vw-doodle-${i}`, text: glyph });
    }
    if (def.chapter !== "intro" && def.chapter !== "outro") card.createDiv({ cls: "vw-chapter vw-in", text: palette.label });
    const body = card.createDiv({ cls: "vw-body" });
    const mounted = def.render(body, ctx2);
    Array.from(body.children).forEach((child, n) => {
      if (!(child instanceof HTMLElement) || child.classList.contains("vw-float") || child.classList.contains("vw-after")) return;
      child.addClass("vw-in");
      child.style.setProperty("--d", String(n));
    });
    card.createDiv({ cls: "vw-footer", text: "Vault Wrapped for Obsidian" });
    return { card, mounted };
  }
  var StoryPlayer = class {
    constructor(stage, ctx2, onEnd, onChange) {
      this.stage = stage;
      this.ctx = ctx2;
      this.onEnd = onEnd;
      this.onChange = onChange;
      this.index = -1;
      this.current = null;
      this.onClick = (e) => this.handleClick(e);
      this.cards = visibleCards(ctx2);
      this.bars = stage.createDiv({ cls: "vw-bars" });
      this.cards.forEach(() => this.bars.createDiv({ cls: "vw-bar" }).createDiv({ cls: "vw-bar-fill" }));
      stage.addEventListener("click", this.onClick);
      this.show(0, 1);
    }
    get currentCard() {
      return this.cards[this.index];
    }
    get currentIndex() {
      return this.index;
    }
    get allCards() {
      return this.cards;
    }
    destroy() {
      this.stage.removeEventListener("click", this.onClick);
      this.current?.mounted?.destroy?.();
    }
    next(origin) {
      if (this.current?.mounted?.onTap?.()) return;
      if (this.index < this.cards.length - 1) this.show(this.index + 1, 1, origin);
      else this.onEnd();
    }
    prev(origin) {
      if (this.index > 0) this.show(this.index - 1, -1, origin);
    }
    handleClick(e) {
      if (e.target.closest(".vw-bars")) return;
      const r = this.stage.getBoundingClientRect();
      const origin = { x: (e.clientX - r.left) / r.width * 100, y: (e.clientY - r.top) / r.height * 100 };
      if (origin.x < 30) this.prev(origin);
      else this.next(origin);
    }
    show(i, dir, origin = { x: dir > 0 ? 85 : 15, y: 60 }) {
      const prevDef = this.cards[this.index];
      const old = this.current;
      old?.mounted?.destroy?.();
      this.index = i;
      const def = this.cards[i];
      Array.from(this.bars.children).forEach((bar, j) => {
        bar.toggleClass("is-done", j < i);
        bar.toggleClass("is-current", j === i);
      });
      this.current = mountCard(this.stage, def, this.ctx);
      this.onChange?.(def, i);
      const { card } = this.current;
      this.stage.style.setProperty("--vw-ink", paletteFor(def, this.ctx).ink);
      if (!old) {
        card.addClass("vw-enter-first");
        return;
      }
      const newChapter = prevDef?.chapter !== def.chapter;
      if (newChapter) {
        card.style.setProperty("--ox", `${origin.x}%`);
        card.style.setProperty("--oy", `${origin.y}%`);
        card.addClass("vw-enter-wipe");
        old.card.addClass("vw-leave-under");
      } else {
        card.addClass(dir > 0 ? "vw-enter-next" : "vw-enter-prev");
        old.card.addClass(dir > 0 ? "vw-leave-next" : "vw-leave-prev");
      }
      old.card.addClass("is-leaving");
      window.setTimeout(() => old.card.remove(), newChapter ? 750 : 450);
    }
  };

  // src/viewer/export.ts
  var FORMAT_SIZE = {
    story: [1080, 1920],
    feed: [1080, 1350]
  };
  var nextFrame = () => new Promise((r) => window.requestAnimationFrame(() => r()));
  function genericNoteLabel(path) {
    const folder = path.includes("/") ? path.slice(0, path.lastIndexOf("/")) : "";
    return folder ? `A note in ${folder}/` : "A note in your vault";
  }
  function withHiddenTitles(ctx2) {
    const { stats: stats2 } = ctx2;
    const hide = (r) => ({ ...r, name: genericNoteLabel(r.key) });
    return {
      ...ctx2,
      stats: {
        ...stats2,
        topNotes: stats2.topNotes.map(hide),
        roast: {
          ...stats2.roast,
          longest: stats2.roast.longest && hide(stats2.roast.longest),
          shortest: stats2.roast.shortest && hide(stats2.roast.shortest)
        }
      }
    };
  }
  async function renderCardImage(def, ctx2, format) {
    const [width, height] = FORMAT_SIZE[format];
    const host = document.body.createDiv({ cls: "vw-export-host" });
    const stage = host.createDiv({ cls: `vw-stage vw-export vw-format-${format}` });
    stage.style.width = `${width}px`;
    stage.style.height = `${height}px`;
    try {
      withStatic(() => mountCard(stage, def, ctx2));
      await document.fonts?.ready;
      await nextFrame();
      await nextFrame();
      const blob = await toBlob(stage, { width, height, pixelRatio: 1, skipFonts: true });
      if (!blob) throw new Error("The image came out empty");
      return blob;
    } finally {
      host.remove();
    }
  }

  // scripts/preview/main.ts
  var params = new URLSearchParams(location.search);
  var archetype = params.get("archetype") ?? "midnight-thinker";
  var peakHour = Number(params.get("hour") ?? 23);
  var stats = {
    year: 2026,
    generatedAt: Date.now(),
    totals: { notes: 2140, notesBorn: 612, notesBornPerDay: 1.7, wordsThisYear: 184203, vaultBytes: 38e6, attachments: 1204, pastedImages: 980 },
    streak: { longest: 47, start: "2026-02-03", end: "2026-03-21", dailyNotesThisYear: 201 },
    byHour: [8, 4, 2, 1, 0, 0, 1, 3, 9, 14, 18, 15, 10, 12, 16, 14, 13, 11, 15, 22, 28, 35, 44, 51].map((n, i) => i === peakHour ? 60 : n),
    byWeekday: [90, 80, 85, 88, 92, 70, 107],
    byMonth: [40, 52, 61, 48, 44, 39, 30, 35, 50, 77, 70, 66],
    peakHour,
    peakWeekday: 0,
    peakMonth: 9,
    activeDays: 240,
    bigDay: { date: "2026-03-03", words: 4212 },
    topNotes: [
      { key: "Project Ideas.md", name: "Project Ideas", count: 86 },
      { key: "Reading list.md", name: "Reading list", count: 41 },
      { key: "Rust.md", name: "Learn Rust", count: 33 },
      { key: "Weekly review.md", name: "Weekly review", count: 29 },
      { key: "Garden.md", name: "Garden plans", count: 17 }
    ],
    topTags: [
      { key: "work", name: "work", count: 212 },
      { key: "books", name: "books", count: 98 },
      { key: "daily", name: "daily", count: 77 }
    ],
    topFolders: [],
    topEmoji: [],
    roast: { untitled: 14, orphans: 203, openTasks: 389, doneTasks: 1200, deadLinks: 57, longest: null, shortest: null, lateNight: 48 },
    personality: {
      primary: { id: archetype, score: 0.9, reason: "because 41% of your notes were written after 10 PM" },
      secondary: { id: "link-weaver", score: 0.6, reason: "" },
      all: []
    }
  };
  var settings = { excludedFolders: [], hideTitlesInExports: true, roasts: true, format: "story", ribbonAllYear: false };
  var ctx = { stats, settings };
  var mode = params.get("mode") ?? "story";
  var grid = document.getElementById("grid");
  if (mode === "story") {
    grid.classList.add("is-story");
    const stage = document.createElement("div");
    stage.className = "vw-stage";
    grid.appendChild(stage);
    let player;
    const start = () => {
      player?.destroy();
      stage.replaceChildren();
      player = new StoryPlayer(stage, ctx, start);
    };
    start();
    const tools = document.createElement("div");
    tools.className = "tools";
    grid.appendChild(tools);
    const fmt2 = params.get("format") ?? "story";
    const btn = document.createElement("button");
    btn.textContent = "Export this card";
    const img = document.createElement("img");
    img.className = "export-out";
    btn.onclick = async () => {
      const exportCtx = params.has("titles") ? ctx : withHiddenTitles(ctx);
      const blob = await renderCardImage(player.currentCard, exportCtx, fmt2);
      img.src = URL.createObjectURL(blob);
      img.dataset.size = `${blob.size}`;
    };
    tools.append(btn, img);
    window.player = () => player;
    window.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight" || e.key === " " || e.key === "Enter") player.next();
      else if (e.key === "ArrowLeft") player.prev();
      else return;
      e.preventDefault();
    });
  } else {
    const variants = [...CARDS.filter((c) => c.id !== "empty"), CARDS.find((c) => c.id === "personality")];
    variants.forEach((def, n) => {
      const revealed = def.id === "personality" && n === variants.length - 1;
      const stage = document.createElement("div");
      stage.className = "vw-stage";
      grid.appendChild(stage);
      const play = () => {
        stage.replaceChildren();
        const { mounted } = mountCard(stage, def, ctx);
        if (revealed) mounted?.onTap?.();
      };
      stage.addEventListener("click", play);
      play();
    });
  }
  var picker = document.getElementById("archetype");
  for (const [id, a] of Object.entries(ARCHETYPES)) picker.add(new Option(a.name, id, false, id === archetype));
  picker.onchange = () => {
    params.set("archetype", picker.value);
    location.search = params.toString();
  };
})();
