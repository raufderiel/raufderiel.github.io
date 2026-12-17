document.addEventListener("DOMContentLoaded", async () => {
  const votdEl = document.getElementById("votd");
  // Match this ID to the container that wraps your 3 scholar cards
  const scholarsEl =
    document.getElementById("scholar-pearls") ||
    document.getElementById("scholar-quote");
  if (!votdEl && !scholarsEl) return;

  const labels = {
    en: { ayah: "Āyah of the Day", hadith: "Ḥadīth of the Day" },
    id: { ayah: "Ayat Hari Ini", hadith: "Hadis Hari Ini" },
    ar: { ayah: "آية اليوم", hadith: "حديث اليوم" }
  };

  // UTC calendar day number (0000Z - 2359Z window)
  const getUtcDayNumber = () => {
    const now = new Date();
    const utcMidnightMs = Date.UTC(
      now.getUTCFullYear(),
      now.getUTCMonth(),
      now.getUTCDate()
    );
    return Math.floor(utcMidnightMs / 86400000);
  };

  // Deterministic PRNG (Mulberry32) so everyone gets the same picks for the UTC day
  const createSeededRng = (seed) => {
    let state = seed >>> 0;
    return () => {
      state = (state + 0x6d2b79f5) >>> 0;
      let t = Math.imul(state ^ (state >>> 15), 1 | state);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };

  // Picks up to `count` unique items deterministically for `seed`
  const pickUniqueSeeded = (arr, count, seed) => {
    const rng = createSeededRng(seed);
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy.slice(0, Math.min(count, copy.length));
  };

  const getLang = () => {
    const htmlLang = (document.documentElement.lang || "en").toLowerCase();
    if (htmlLang.startsWith("ar")) return "ar";
    if (htmlLang.startsWith("id")) return "id";
    return "en";
  };

  let data = null;
  try {
    const res = await fetch("/data/quotes.json");
    if (!res.ok) return;
    data = await res.json();
  } catch (err) {
    console.warn("Could not load quotes.json; keeping fallback HTML:", err);
    return;
  }

  const daySeed = getUtcDayNumber();

  // Select once per UTC day across all languages
  const selectedAyahObj =
    Array.isArray(data.ayat) && data.ayat.length
      ? pickUniqueSeeded(data.ayat, 1, daySeed * 3 + 1)[0]
      : null;

  const selectedHadithObj =
    Array.isArray(data.hadith) && data.hadith.length
      ? pickUniqueSeeded(data.hadith, 1, daySeed * 3 + 2)[0]
      : null;

  const selectedScholarObjs =
    Array.isArray(data.scholars) && data.scholars.length
      ? pickUniqueSeeded(data.scholars, 3, daySeed * 3 + 3)
      : [];

  const renderScholarCard = (scholarObj, lang) => {
    const s = scholarObj[lang] || scholarObj.en;
    const refText = s.ref || s.source || "";
    return `
      <div class="card">
        <h2>${s.heading}</h2>
        <strong>${s.speaker} <small><em>${s.meta}</em> ${s.verb}</strong></small><hr>
        <strong>"${s.text}"</strong><br>
        <small>${refText}</small>
      </div>
    `;
  };

  const renderForCurrentLanguage = () => {
    const lang = getLang();

    if (votdEl && selectedAyahObj && selectedHadithObj) {
      const ayah = selectedAyahObj[lang] || selectedAyahObj.en;
      const hadith = selectedHadithObj[lang] || selectedHadithObj.en;

      votdEl.innerHTML = `
        <h1>${labels[lang].ayah}</h1>
        <small>${ayah.intro}</small><br>
        <strong>"${ayah.text}" </strong><small> (${ayah.source})</small>
        <hr>
        <h1>${labels[lang].hadith}</h1>
        <small>${hadith.intro}</small><br>
        <strong>"${hadith.text}" </strong><small> (${hadith.source})</small>
      `;
    }

    if (scholarsEl && selectedScholarObjs.length) {
      scholarsEl.innerHTML = selectedScholarObjs
        .map((scholarObj) => renderScholarCard(scholarObj, lang))
        .join("");
    }
  };

  renderForCurrentLanguage();

  // Re-render in the new language without re-rolling if <html lang="..."> changes
  const langObserver = new MutationObserver(() => {
    renderForCurrentLanguage();
  });
  langObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["lang"]
  });
});