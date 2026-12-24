"use client";

import { useEffect, useMemo, useState } from "react";
import {
  supabase,
  isSupabaseConfigured,
  fetchRemoteRequests,
  fetchRemoteTestimonies,
} from "../lib/supabase";

/* ── Seed content (illustrative concept entries, as in the prototype) ── */
const SEED_REQUESTS = [
  { id: "seed1", title: "Praying for my family", category: "Family", country: "🇪🇹 Ethiopia", author: "Anonymous", body: "Please pray for my family. We are going through a difficult season, and I am asking God for peace, provision, and direction.", praying: 12, minutesAgo: 15, sample: true },
  { id: "seed2", title: "Prayer for employment", category: "Work & Provision", country: "🇺🇸 USA", author: "Michael", body: "Please pray that God opens the right door for a new job — one where I can provide for my family and serve Him faithfully.", praying: 28, minutesAgo: 64, sample: true },
  { id: "seed3", title: "Healing for my mother", category: "Healing", country: "🇰🇪 Kenya", author: "Ruth", body: "My mother is recovering in hospital. Please pray for her healing, strength, and for our family as we care for her.", praying: 41, minutesAgo: 180, sample: true },
  { id: "seed4", title: "Peace for our nation", category: "Nations & Peace", country: "🇪🇹 Ethiopia", author: "Dawit", body: "Please pray for peace in our country, wisdom for leaders, and protection for innocent families in affected regions.", praying: 53, minutesAgo: 300, sample: true },
  { id: "seed5", title: "Prayer for my studies", category: "Youth & Studies", country: "🇳🇬 Nigeria", author: "Grace", body: "I am preparing for important exams while working to support myself. Please pray for focus, favour, and provision for school fees.", praying: 19, minutesAgo: 720, sample: true },
  { id: "seed6", title: "Strength in a lonely season", category: "Peace & Anxiety", country: "🇩🇪 Germany", author: "Hannah", body: "I have felt very alone since moving abroad. Please pray that God surrounds me with community and reminds me He is near.", praying: 23, minutesAgo: 1500, sample: true },
];

const SEED_TESTIMONIES = [
  { id: "tseed1", title: "God provided!", author: "Sarah", when: "2 days ago", body: "I shared my financial struggles here last month. I am grateful to God for the provision I received. Thank you to everyone who prayed for me.", celebrating: 34, sample: true },
  { id: "tseed2", title: "He prayed me through the night", author: "Anonymous", when: "5 days ago", body: "When anxiety kept me awake for weeks, strangers across the world prayed for me. Last night I slept in peace for the first time in months. God heard.", celebrating: 47, sample: true },
  { id: "tseed3", title: "A door opened", author: "Michael", when: "1 week ago", body: "After so many of you prayed for employment, I received an offer this week — in the very field I had hoped for. Thank you for standing with me.", celebrating: 29, sample: true },
];

const CATEGORIES = ["All", "Family", "Work & Provision", "Healing", "Peace & Anxiety", "Youth & Studies", "Nations & Peace", "Thanksgiving", "Other"];
const SECTIONS = ["wall", "testimonies", "mine"];
const STORE_KEY = "prayerTogether.v1";

/* English / Amharic for the main interface (English + Amharic to start). */
const I18N = {
  en: {
    tagline: "Global prayer community", navWall: "Prayer Wall", navTestimonies: "Testimonies",
    navMine: "My Prayers", navShare: "Request a prayer",
    eyebrow: "A global Christian prayer community", heroLine1: "You are not alone.", heroLine2: "We are praying with you.",
    ctaSubmit: "🙏 Request a prayer", ctaTestimony: "Share a testimony",
    statPrayers: "prayers", statRequests: "requests", statTestimonies: "testimonies",
    wallTitle: "Pray for others",
    submitSub: "No account needed. Anonymous or named. Public or private.",
    submitTitle: "Request a prayer",
    submitBtn: "🙏 Post my prayer",
    testTitle: "Answered prayers & testimonies",
    testSub: "God answered? Tell us.",
    shareTestTitle: "Share a testimony", shareTestSub: "Tell us what happened.",
    testBtn: "❤️ Share my testimony", mineTitle: "My Prayers",
    mineSub: "Your prayers, in one place.",
    iPrayedFor: "I prayed for",
    share: "Share", clearFilters: "Clear filters", resultUnit: "prayers",
    loadError: "Couldn’t load shared prayers — showing sample prayers.",
  },
  am: {
    tagline: "የዓለም አቀፍ የጸሎት ማህበረሰብ", navWall: "የጸሎት ግድግዳ", navTestimonies: "ምስክርነቶች",
    navMine: "የእኔ ጸሎቶች", navShare: "ጸሎት ጠይቅ",
    eyebrow: "የዓለም አቀፍ የክርስቲያን ጸሎት ማህበረሰብ", heroLine1: "ብቻዎትን አይደሉም።", heroLine2: "እኛ ከእርስዎ ጋር እንጸልያለን።",
    ctaSubmit: "🙏 ጸሎት ጠይቅ", ctaTestimony: "ምስክርነት አጋራ",
    statPrayers: "ጸሎቶች", statRequests: "ጥያቄዎች", statTestimonies: "ምስክርነቶች",
    wallTitle: "ለሌሎች ጸልዩ",
    submitSub: "አካውንት አያስፈልግም። በስም ወይም ያለ ስም።",
    submitTitle: "ጸሎት ጠይቁ",
    submitBtn: "🙏 ጸሎቴን አጋራ",
    testTitle: "የተመለሱ ጸሎቶች እና ምስክርነቶች",
    testSub: "እግዚአብሔር መልሷል? ንገሩን።",
    shareTestTitle: "ምስክርነት አጋራ", shareTestSub: "ምን እንደተፈጠረ ንገሩን።",
    testBtn: "❤️ ምስክርነቴን አጋራ", mineTitle: "የእኔ ጸሎቶች",
    mineSub: "ጸሎቶችዎ በአንድ ቦታ።",
    iPrayedFor: "የጸለዩላቸው ጥያቄዎች",
    share: "አጋራ", clearFilters: "ማጣሪያዎችን አጽዳ", resultUnit: "ጸሎቶች",
    loadError: "የተጋሩ ጸሎቶችን መጫን አልተቻለም።",
  },
};

function timeAgo(minutesAgo, ts) {
  const m = ts ? Math.max(1, Math.round((Date.now() - ts) / 60000)) : minutesAgo || 1;
  if (m < 60) return `${m} min ago`;
  if (m < 1440) { const h = Math.round(m / 60); return `${h} hour${h === 1 ? "" : "s"} ago`; }
  const d = Math.round(m / 1440); return `${d} day${d === 1 ? "" : "s"} ago`;
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (e) {
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(ta);
      return ok;
    } catch (e2) {
      return false;
    }
  }
}

function readLocal() {
  try {
    return JSON.parse(localStorage.getItem(STORE_KEY) || "null");
  } catch (e) {
    return null;
  }
}

export default function Home() {
  const [hydrated, setHydrated] = useState(false);
  const [prayed, setPrayed] = useState([]);
  const [celebrated, setCelebrated] = useState([]);
  const [myPosts, setMyPosts] = useState([]);
  const [myTestimonies, setMyTestimonies] = useState([]);
  const [lang, setLang] = useState("en");
  const [remoteReqs, setRemoteReqs] = useState([]);
  const [remoteTests, setRemoteTests] = useState([]);
  const [loadError, setLoadError] = useState(false);

  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("recent");
  const [activeSection, setActiveSection] = useState("wall");

  const [toastMsg, setToastMsg] = useState("");
  const [reqError, setReqError] = useState("");
  const [testError, setTestError] = useState("");
  const [reqAppear, setReqAppear] = useState("anonymous");
  const [testAppear, setTestAppear] = useState("anonymous");
  const [reqVisibility, setReqVisibility] = useState("public");
  const [testLink, setTestLink] = useState("");
  const [reqCharCount, setReqCharCount] = useState(0);
  const [testCharCount, setTestCharCount] = useState(0);
  const [confirmDelete, setConfirmDelete] = useState(null);

  const t = (k) => I18N[lang][k] || I18N.en[k] || k;

  useEffect(() => {
    const s = readLocal();
    if (s) {
      setPrayed(s.prayed || []); setCelebrated(s.celebrated || []);
      setMyPosts(s.myPosts || []); setMyTestimonies(s.myTestimonies || []);
      setLang(s.lang === "am" ? "am" : "en");
    }
    try {
      if (!localStorage.getItem("pt_device")) {
        localStorage.setItem("pt_device", (crypto.randomUUID ? crypto.randomUUID() : "dev-" + Date.now()));
      }
    } catch (e) { /* localStorage unavailable — seed mode */ }
    setHydrated(true);

    if (isSupabaseConfigured) {
      Promise.all([fetchRemoteRequests(), fetchRemoteTestimonies()])
        .then(([reqs, tests]) => { setRemoteReqs(reqs); setRemoteTests(tests); })
        .catch(() => setLoadError(true));
    }

    /* Keep other open tabs in sync. */
    const onStorage = (e) => {
      if (e.key !== STORE_KEY) return;
      const next = readLocal();
      if (!next) return;
      setPrayed(next.prayed || []); setCelebrated(next.celebrated || []);
      setMyPosts(next.myPosts || []); setMyTestimonies(next.myTestimonies || []);
      setLang(next.lang === "am" ? "am" : "en");
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify({
        prayed, celebrated, myPosts, myTestimonies, lang,
      }));
    } catch (e) { /* ignore */ }
  }, [hydrated, prayed, celebrated, myPosts, myTestimonies, lang]);

  useEffect(() => {
    document.documentElement.lang = lang === "am" ? "am" : "en";
  }, [lang]);

  useEffect(() => {
    if (!toastMsg) return;
    const id = setTimeout(() => setToastMsg(""), 4200);
    return () => clearTimeout(id);
  }, [toastMsg]);

  /* Highlight the nav link of the section currently in view. */
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const obs = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]) setActiveSection(visible[0].target.id);
      },
      { rootMargin: "-30% 0px -55% 0px", threshold: [0.05, 0.25, 0.5] }
    );
    SECTIONS.forEach((id) => {
      const el = document.getElementById(id);
      if (el) obs.observe(el);
    });
    return () => obs.disconnect();
  }, []);

  const allRequests = useMemo(
    () => [...myPosts.filter((p) => p.visibility === "public"), ...remoteReqs, ...SEED_REQUESTS],
    [myPosts, remoteReqs]
  );
  const allTestimonies = useMemo(
    () => [...myTestimonies, ...remoteTests, ...SEED_TESTIMONIES],
    [myTestimonies, remoteTests]
  );
  const prayingCount = (r) => (r.praying || 0) + (prayed.includes(r.id) ? 1 : 0);
  const celebrateCount = (x) => (x.celebrating || 0) + (celebrated.includes(x.id) ? 1 : 0);

  const visibleRequests = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = allRequests.filter(
      (r) => (category === "All" || r.category === category) &&
        (!q || `${r.title} ${r.body} ${r.author}`.toLowerCase().includes(q))
    );
    if (sort === "prayed") list.sort((a, b) => prayingCount(b) - prayingCount(a));
    else list.sort((a, b) => (b.ts || 0) - (a.ts || 0) || (a.minutesAgo ?? 9999) - (b.minutesAgo ?? 9999));
    return list;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allRequests, category, search, sort, prayed]);

  const totalPrayers = allRequests.reduce((a, r) => a + prayingCount(r), 0) + 4210;
  const prayedForList = allRequests.filter((r) => prayed.includes(r.id));
  const filtersActive = category !== "All" || search.trim() !== "";

  function clearFilters() {
    setCategory("All"); setSearch(""); setSort("recent");
  }

  function togglePray(id) {
    const wasPrayed = prayed.includes(id);
    setPrayed(wasPrayed ? prayed.filter((x) => x !== id) : [...prayed, id]);
    if (!wasPrayed) {
      setToastMsg("Thank you 🙏");
      if (supabase && remoteReqs.some((r) => r.id === id)) {
        const device = localStorage.getItem("pt_device") || "web";
        supabase.from("prayers").insert({ request_id: id, device_id: device }).then(() => {}, () => {});
      }
    }
  }

  function toggleCelebrate(id) {
    const was = celebrated.includes(id);
    setCelebrated(was ? celebrated.filter((x) => x !== id) : [...celebrated, id]);
    if (!was) setToastMsg("Praise God ❤️");
  }

  async function shareTestimony(tb) {
    const text = `${tb.title}\n\n${tb.body}\n\n— ${tb.author}, Prayer Together`;
    const url = `${window.location.origin}${window.location.pathname}#testimonies`;
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ title: tb.title, text, url });
        return;
      } catch (err) {
        if (err && err.name === "AbortError") return;
      }
    }
    const ok = await copyText(`${text}\n${url}`);
    setToastMsg(ok ? "Copied — share this testimony 📋" : "Couldn’t copy automatically — select the text to share.");
  }

  function submitRequest(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    const title = (fd.get("title") || "").toString().trim();
    const body = (fd.get("body") || "").toString().trim();
    const named = fd.get("appear") === "named";
    const name = (fd.get("name") || "").toString().trim();
    const visibility = (fd.get("visibility") || "public").toString();
    const problems = [];
    if (title.length < 4) problems.push("Please give your request a short title.");
    if (body.length < 15) problems.push("Please share a little more about how we can pray (at least 15 characters).");
    if (named && !name) problems.push("You chose to post with your name — please add your first name, or switch to Anonymous.");
    if (!fd.get("agree")) problems.push("Please tick the box confirming you won’t share anyone else’s private information.");
    if (problems.length) { setReqError(problems.join(" ")); return; }
    setReqError("");

    const post = {
      id: "mine" + Date.now(), title, body,
      category: (fd.get("category") || "Family").toString(),
      country: (fd.get("country") || "").toString(),
      author: named ? name : "Anonymous",
      visibility, praying: 0, ts: Date.now(), answered: false, updates: [],
    };
    setMyPosts([post, ...myPosts]);
    if (supabase && visibility === "public") {
      supabase.from("prayer_requests").insert({
        title, body, category: post.category, country: post.country || null,
        author_name: named ? name : null, visibility,
        owner_token: localStorage.getItem("pt_device") || "web",
      }).then(() => {}, () => {});
    }
    form.reset();
    setReqAppear("anonymous"); setReqVisibility("public"); setReqCharCount(0);
    setToastMsg(visibility === "private"
      ? "Saved privately in My Prayers 🔒"
      : "Posted to the Prayer Wall 🙏");
    setTimeout(() => {
      document.querySelector(visibility === "private" ? "#mine" : "#wall")?.scrollIntoView({ behavior: "smooth" });
    }, 60);
  }

  function submitTestimony(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    const title = (fd.get("title") || "").toString().trim();
    const body = (fd.get("body") || "").toString().trim();
    const named = fd.get("appear") === "named";
    const name = (fd.get("name") || "").toString().trim();
    const problems = [];
    if (title.length < 3) problems.push("Please give your testimony a title (e.g. “God provided!”).");
    if (body.length < 15) problems.push("Please tell us a little more about what God did (at least 15 characters).");
    if (named && !name) problems.push("You chose to post with your name — please add your first name, or switch to Anonymous.");
    if (problems.length) { setTestError(problems.join(" ")); return; }
    setTestError("");

    const linkedId = testLink || null;
    const testimony = {
      id: "t" + Date.now(), title, body,
      author: named ? name : "Anonymous",
      celebrating: 0, ts: Date.now(), linkedId,
    };
    setMyTestimonies([testimony, ...myTestimonies]);
    if (linkedId) setMyPosts(myPosts.map((p) => (p.id === linkedId ? { ...p, answered: true } : p)));
    if (supabase) {
      supabase.from("testimonies").insert({
        title, body, author_name: named ? name : null,
        device_id: localStorage.getItem("pt_device") || "web",
      }).then(() => {}, () => {});
    }
    form.reset();
    setTestAppear("anonymous"); setTestCharCount(0); setTestLink("");
    setToastMsg("Thank you for sharing ❤️");
    setTimeout(() => document.querySelector("#testimonies")?.scrollIntoView({ behavior: "smooth" }), 60);
  }

  function addUpdate(e, id) {
    e.preventDefault();
    const text = e.currentTarget.update.value.trim();
    if (text.length < 3) { setToastMsg("Write a short update first."); return; }
    setMyPosts(myPosts.map((p) => (p.id === id ? { ...p, updates: [...(p.updates || []), { text, ts: Date.now() }] } : p)));
    e.currentTarget.reset();
    setToastMsg("Update added 🙏");
  }

  function markAnswered(id) {
    setMyPosts(myPosts.map((p) => (p.id === id ? { ...p, answered: true } : p)));
    setToastMsg("Praise God! Now share your testimony ❤️");
  }

  function deletePost(id) {
    if (confirmDelete !== id) { setConfirmDelete(id); return; }
    setMyPosts(myPosts.filter((p) => p.id !== id));
    setConfirmDelete(null);
    setToastMsg("Your request has been deleted. 🔒");
  }

  return (
    <>
      <a className="skip-link" href="#wall">Skip to prayer wall</a>

      <header>
        <div className="wrap nav">
          <a className="logo" href="#top">
            <span className="logo-mark" aria-hidden="true">🙏</span>
            <span>Prayer Together<small>{t("tagline")}</small></span>
          </a>
          <nav aria-label="Main">
            <a href="#wall" className={activeSection === "wall" ? "active" : ""} aria-current={activeSection === "wall" ? "location" : undefined}>{t("navWall")}</a>
            <a href="#testimonies" className={activeSection === "testimonies" ? "active" : ""} aria-current={activeSection === "testimonies" ? "location" : undefined}>{t("navTestimonies")}</a>
            <a href="#mine" className={activeSection === "mine" ? "active" : ""} aria-current={activeSection === "mine" ? "location" : undefined}>{t("navMine")}</a>
          </nav>
          <div className="lang" role="group" aria-label="Language">
            <button type="button" className={lang === "en" ? "active" : ""} onClick={() => setLang("en")}>EN</button>
            <button type="button" className={lang === "am" ? "active" : ""} onClick={() => setLang("am")}>አማርኛ</button>
          </div>
          <a className="btn btn-primary btn-small" href="#submit">{t("navShare")}</a>
        </div>
      </header>

      <main id="top">
        <div className="wrap hero">
          <div className="hero-grid">
            <div>
              <p className="eyebrow">{t("eyebrow")}</p>
              <h1>{t("heroLine1")}<br /><em>{t("heroLine2")}</em></h1>
              <div className="hero-actions">
                <a className="btn btn-primary" href="#submit">{t("ctaSubmit")}</a>
                <a className="btn btn-outline" href="#testimony">{t("ctaTestimony")}</a>
              </div>
              <div className="verses">
                <div className="verse">
                  <p>&ldquo;Bear one another&rsquo;s burdens, and so fulfill the law of Christ.&rdquo;</p>
                  <cite>Galatians 6:2</cite>
                </div>
                <div className="verse">
                  <p>&ldquo;Confess your faults one to another, and pray one for another.&rdquo;</p>
                  <cite>James 5:16</cite>
                </div>
              </div>
              <div className="stats" aria-label="Community statistics">
                <div><b>{totalPrayers.toLocaleString()}</b><span>{t("statPrayers")}</span></div>
                <div><b>{allRequests.length + 1240}</b><span>{t("statRequests")}</span></div>
                <div><b>{allTestimonies.length + 386}</b><span>{t("statTestimonies")}</span></div>
              </div>
            </div>
          </div>
        </div>

        <div className="trust-bar">
          <div className="wrap">
            <span>🕊️ <b>Anonymous is welcome</b></span>
            <span>🔒 <b>Private stays private</b></span>
            <span>🙏 <b>Prayer is always free</b></span>
            <span>💬 <b>No comments needed</b> — just &ldquo;I prayed&rdquo;</span>
          </div>
        </div>

        <div className="wrap">
          {loadError && (
            <p className="notice" role="status">⚠️ {t("loadError")} <button type="button" className="link-btn" onClick={() => setLoadError(false)}>Dismiss</button></p>
          )}

          {/* ── Prayer Wall ── */}
          <section className="block" id="wall" aria-labelledby="wallTitle">
            <div className="section-head">
              <div>
                <h2 id="wallTitle">{t("wallTitle")}</h2>
                <p>Tap &ldquo;I prayed for you&rdquo; to encourage someone.</p>
              </div>
              <div className="spacer"></div>
              <a className="btn btn-primary" href="#submit">Request a prayer</a>
            </div>

            <div className="filters">
              <div className="pills" role="group" aria-label="Filter by category">
                {CATEGORIES.map((c) => (
                  <button key={c} type="button" className={`pill${c === category ? " active" : ""}`} aria-pressed={c === category} onClick={() => setCategory(c)}>{c}</button>
                ))}
              </div>
              <label className="hidden" htmlFor="searchInput">Search requests</label>
              <input className="search" id="searchInput" type="search" placeholder="Search requests…" value={search} onChange={(e) => setSearch(e.target.value)} />
              <label className="hidden" htmlFor="sortSelect">Sort requests</label>
              <select className="sort" id="sortSelect" value={sort} onChange={(e) => setSort(e.target.value)}>
                <option value="recent">Most recent</option>
                <option value="prayed">Most prayed for</option>
              </select>
            </div>

            <p className="result-line" aria-live="polite">
              {visibleRequests.length} {t("resultUnit")}
              {filtersActive && (
                <> · <button type="button" className="link-btn" onClick={clearFilters}>{t("clearFilters")}</button></>
              )}
            </p>

            <div className="grid">
              {visibleRequests.map((r) => {
                const done = prayed.includes(r.id);
                return (
                  <article className="card" key={r.id}>
                    <div className="meta">
                      <span className="chip">{r.category}</span>
                      {r.country ? <span>{r.country}</span> : null}
                      <span>· {timeAgo(r.minutesAgo, r.ts)}</span>
                      {r.sample ? <span title="Illustrative sample">· sample</span> : null}
                      {r.answered ? <span className="chip answered">Answered ✓</span> : null}
                    </div>
                    <h3>🙏 {r.title}</h3>
                    <p className="body">{r.body}</p>
                    <div className="byline">By <b>{r.author}</b></div>
                    <div className="card-footer">
                      <span className="pray-count">{prayingCount(r)}<span>praying</span></span>
                      <span style={{ flex: 1 }}></span>
                      <button type="button" className={`pray-btn${done ? " done" : ""}`} aria-pressed={done} onClick={() => togglePray(r.id)}>
                        {done ? "✓ I prayed for you" : "🙏 I prayed for you"}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
            {visibleRequests.length === 0 && (
              <div className="empty">
                <b>No requests match your search</b>
                Try another word or category — or be the first to share this need.
                <br /><br />
                <button type="button" className="btn btn-outline btn-small" onClick={clearFilters}>{t("clearFilters")}</button>
              </div>
            )}
          </section>

          {/* ── Submit a request ── */}
          <section className="block" id="submit" aria-labelledby="submitTitle">
            <div className="section-head centered">
              <div>
                <h2 id="submitTitle">{t("submitTitle")}</h2>
                <p>{t("submitSub")}</p>
              </div>
            </div>

            <div className="panel submit-panel">
              <form onSubmit={submitRequest} onInput={(e) => setReqCharCount((e.currentTarget.body?.value || "").length)} noValidate>
                {reqError && <div className="form-error show" role="alert">{reqError}</div>}
                <div className="field">
                  <label htmlFor="reqTitle">Title</label>
                  <input type="text" id="reqTitle" name="title" maxLength={80} placeholder="Give your request a short title" autoComplete="off" required />
                </div>
                <div className="field">
                  <label htmlFor="reqCategory">Prayer category</label>
                  <select id="reqCategory" name="category" defaultValue="Family">
                    {CATEGORIES.slice(1).map((c) => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="reqCountry">Country (optional)</label>
                  <select id="reqCountry" name="country" defaultValue="">
                    <option value="">Prefer not to say</option>
                    <option>🇪🇹 Ethiopia</option><option>🇩🇪 Germany</option><option>🇺🇸 USA</option>
                    <option>🇳🇬 Nigeria</option><option>🇰🇪 Kenya</option><option>🇬🇧 United Kingdom</option>
                    <option>🇮🇳 India</option><option>🇧🇷 Brazil</option><option>🌍 Other country</option>
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="reqBody">Your prayer request</label>
                  <textarea id="reqBody" name="body" maxLength={600} placeholder="Write your prayer…" required />
                  <div className={`charcount${reqCharCount > 560 ? " near" : ""}`}>{reqCharCount} / 600</div>
                </div>
                <div className="field">
                  <label>How would you like to appear?</label>
                  <div className="radio-row">
                    <label className="radio-card">
                      <input type="radio" name="appear" value="anonymous" checked={reqAppear === "anonymous"} onChange={() => setReqAppear("anonymous")} />
                      <span><b>Post anonymously</b></span>
                    </label>
                    <label className="radio-card">
                      <input type="radio" name="appear" value="named" checked={reqAppear === "named"} onChange={() => setReqAppear("named")} />
                      <span><b>Post with my name</b></span>
                    </label>
                  </div>
                  {reqAppear === "named" && (
                    <div style={{ marginTop: 12 }}>
                      <label htmlFor="reqName">Your first name</label>
                      <input type="text" id="reqName" name="name" maxLength={30} placeholder="e.g. Ruth" autoComplete="given-name" />
                    </div>
                  )}
                </div>
                <div className="field">
                  <label>Who can see this request?</label>
                  <div className="radio-row">
                    <label className="radio-card">
                      <input type="radio" name="visibility" value="public" checked={reqVisibility === "public"} onChange={() => setReqVisibility("public")} />
                      <span><b>Public on the Prayer Wall</b></span>
                    </label>
                    <label className="radio-card">
                      <input type="radio" name="visibility" value="private" checked={reqVisibility === "private"} onChange={() => setReqVisibility("private")} />
                      <span><b>Keep this private</b><small>Only you can see it.</small></span>
                    </label>
                  </div>
                </div>
                <label className="check-row" style={{ alignItems: "flex-start", fontSize: ".9rem", color: "var(--muted)", marginBottom: 18 }}>
                  <input type="checkbox" name="agree" style={{ marginTop: 3 }} />
                  <span>I won’t share anyone else’s private information.</span>
                </label>
                <button className="btn btn-primary" type="submit" style={{ width: "100%", justifyContent: "center" }}>{t("submitBtn")}</button>
              </form>
            </div>
          </section>

          {/* ── Testimonies ── */}
          <section className="block" id="testimonies" aria-labelledby="testTitle">
            <div className="section-head">
              <div>
                <h2 id="testTitle">{t("testTitle")}</h2>
                <p>{t("testSub")}</p>
              </div>
            </div>
            <div className="grid">
              {allTestimonies.map((tb) => {
                const done = celebrated.includes(tb.id);
                const linked = myPosts.find((p) => p.id === tb.linkedId);
                return (
                  <article className="card" key={tb.id}>
                    <div className="meta">
                      <span className="chip answered">Answered prayer ✓</span>
                      <span>{tb.when || timeAgo(null, tb.ts)}</span>
                      {tb.sample ? <span>· sample</span> : null}
                      <button type="button" className="share-btn" onClick={() => shareTestimony(tb)} aria-label={`Share testimony: ${tb.title}`}>
                        ↗ {t("share")}
                      </button>
                    </div>
                    <h3>{tb.title}</h3>
                    <p className="body">{tb.body}</p>
                    {linked && <div className="byline">↳ In response to: &ldquo;{linked.title}&rdquo;</div>}
                    <div className="byline">By <b>{tb.author}</b></div>
                    <div className="card-footer">
                      <span className="pray-count">❤️ {celebrateCount(tb)}<span>celebrating</span></span>
                      <span style={{ flex: 1 }}></span>
                      <button type="button" className={`celebrate-btn${done ? " done" : ""}`} aria-pressed={done} onClick={() => toggleCelebrate(tb.id)}>
                        {done ? "✓ Celebrating" : "Celebrate 🎉"}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>

            <div className="panel" id="testimony" style={{ marginTop: 26 }}>
              <h3 className="serif" style={{ fontSize: "1.4rem", marginBottom: 6 }}>{t("shareTestTitle")}</h3>
              <p style={{ color: "var(--muted)", margin: "0 0 18px" }}>{t("shareTestSub")}</p>
              <form onSubmit={submitTestimony} onInput={(e) => setTestCharCount(e.currentTarget.body.value.length)} noValidate>
                {testError && <div className="form-error show" role="alert">{testError}</div>}
                <div className="field">
                  <label htmlFor="testTitleInput">Testimony title</label>
                  <input type="text" id="testTitleInput" name="title" maxLength={80} placeholder="e.g. God provided!" autoComplete="off" required />
                </div>
                <div className="field">
                  <label htmlFor="testBody">What happened?</label>
                  <textarea id="testBody" name="body" maxLength={600} style={{ minHeight: 100 }} placeholder="God did…" required />
                  <div className={`charcount${testCharCount > 560 ? " near" : ""}`}>{testCharCount} / 600</div>
                </div>
                <div className="radio-row">
                  <label className="radio-card">
                    <input type="radio" name="appear" value="anonymous" checked={testAppear === "anonymous"} onChange={() => setTestAppear("anonymous")} />
                    <span><b>Post anonymously</b></span>
                  </label>
                  <label className="radio-card">
                    <input type="radio" name="appear" value="named" checked={testAppear === "named"} onChange={() => setTestAppear("named")} />
                    <span><b>Post with my name</b></span>
                  </label>
                </div>
                {testAppear === "named" && (
                  <div style={{ marginTop: 12, marginBottom: 16 }}>
                    <label htmlFor="testName" style={{ display: "block", fontWeight: 700, marginBottom: 7 }}>Your first name</label>
                    <input type="text" id="testName" name="name" maxLength={30} placeholder="e.g. Sarah" autoComplete="given-name" />
                  </div>
                )}
                <div className="field" style={{ marginTop: 16 }}>
                  <label htmlFor="testLink">My earlier request (optional)</label>
                  <select id="testLink" name="link" value={testLink} onChange={(e) => setTestLink(e.target.value)}>
                    <option value="">No linked request</option>
                    {myPosts.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
                  </select>
                </div>
                <button className="btn btn-gold" type="submit">{t("testBtn")}</button>
              </form>
            </div>
          </section>

          {/* ── My Prayers ── */}
          <section className="block" id="mine" aria-labelledby="mineTitle">
            <div className="section-head">
              <div>
                <h2 id="mineTitle">{t("mineTitle")}</h2>
                <p>{t("mineSub")}</p>
              </div>
            </div>

            {myPosts.length === 0 && (
              <div className="empty">
                <b>No prayers yet</b>
                Share your first prayer.
                <br /><br />
                <a className="btn btn-primary btn-small" href="#submit">Request a prayer</a>
              </div>
            )}

            {myPosts.map((p) => (
              <div className="mine-item" key={p.id}>
                <div className="meta" style={{ display: "flex", gap: 8, flexWrap: "wrap", fontSize: ".82rem", color: "var(--muted)", alignItems: "center" }}>
                  <span className="chip">{p.category}</span>
                  <span className={`chip${p.visibility === "private" ? " private" : ""}`}>{p.visibility === "private" ? "🔒 Private — only you" : "🌍 Public on wall"}</span>
                  {p.answered ? <span className="chip answered">Answered ✓</span> : <span className="chip">Ongoing</span>}
                  <span>· {p.country || ""} · {timeAgo(null, p.ts)} · 🙏 {prayingCount(p)} praying</span>
                </div>
                <h3 className="serif" style={{ fontSize: "1.2rem", margin: "8px 0 4px" }}>🙏 {p.title}</h3>
                <p style={{ margin: 0, color: "#3D4F46" }}>{p.body}</p>
                {p.updates && p.updates.length > 0 && (
                  <ul className="updates">
                    {p.updates.map((u, i) => (
                      <li key={i}><b>Update:</b> {u.text} <span style={{ color: "var(--muted)" }}>({timeAgo(null, u.ts)})</span></li>
                    ))}
                  </ul>
                )}
                <form className="update-form" onSubmit={(e) => addUpdate(e, p.id)}>
                  <label className="hidden" htmlFor={`upd-${p.id}`}>Add an update</label>
                  <input id={`upd-${p.id}`} name="update" type="text" maxLength={240} placeholder="Add an update…" autoComplete="off" />
                  <button className="mini-btn" type="submit">Add update</button>
                </form>
                <div className="actions">
                  {!p.answered && (
                    <button className="mini-btn" type="button" onClick={() => markAnswered(p.id)}>✓ Mark as answered</button>
                  )}
                  <a className="mini-btn" href="#testimony" style={{ textDecoration: "none", color: "inherit" }} onClick={() => setTestLink(p.id)}>Share testimony</a>
                  <button className="mini-btn" type="button" onClick={() => setToastMsg("Reminder set 🔔")}>🔔 Prayer reminder</button>
                  <button className={`mini-btn${confirmDelete === p.id ? " danger-solid" : " danger"}`} type="button" onClick={() => deletePost(p.id)}>
                    {confirmDelete === p.id ? "Tap again to delete" : "Delete request"}
                  </button>
                  {confirmDelete === p.id && (
                    <button className="mini-btn" type="button" onClick={() => setConfirmDelete(null)}>Cancel</button>
                  )}
                </div>
              </div>
            ))}

            <h3 className="serif" style={{ fontSize: "1.25rem", margin: "28px 0 12px" }}>{t("iPrayedFor")}</h3>
            {prayedForList.length > 0 ? (
              <ul className="prayed-list">
                {prayedForList.map((r) => (
                  <li key={r.id}>
                    <b>{r.title}</b> — {r.author} <span>({prayingCount(r)} praying)</span>
                  </li>
                ))}
              </ul>
            ) : (
              <div style={{ color: "var(--muted)" }}>Nothing yet. Tap &ldquo;I prayed for you&rdquo; on the wall.</div>
            )}
          </section>

        </div>
      </main>

      <footer>
        <div className="wrap">
          <div className="cols">
            <div>
              <h3>🙏 Prayer Together</h3>
              <p style={{ color: "#A9BDB0", maxWidth: "22rem" }}>Share. Pray. Celebrate.</p>
            </div>
            <div>
              <h3>Community</h3>
              <a href="#wall">Prayer Wall</a><a href="#submit">Request a prayer</a><a href="#testimonies">Testimonies</a><a href="#mine">My Prayers</a>
            </div>
            <div>
              <h3>Together</h3>
              <a href="#wall">Prayer Wall</a><a href="#submit">Request a prayer</a><a href="#testimonies">Testimonies</a><a href="#top">Back to top ↑</a>
            </div>
          </div>
          <p className="fine">
            {isSupabaseConfigured
              ? "Connected to Supabase ✓"
              : "Prototype mode. Add Supabase keys (.env.local) to go live worldwide."}
            <br />Sample posts are marked “sample.”
          </p>
        </div>
      </footer>

      <div className={`toast${toastMsg ? " show" : ""}`} role="status" aria-live="polite">{toastMsg}</div>
    </>
  );
}
