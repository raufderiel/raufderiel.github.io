document.addEventListener("DOMContentLoaded", async () => {
  const votdEl = document.getElementById("votd");
  // Match this ID to the container that wraps your 3 scholar cards
  const scholarsEl = document.getElementById("scholar-pearls") || document.getElementById("scholar-quote");
  if (!votdEl && !scholarsEl) return;

  const htmlLang = (document.documentElement.lang || "en").toLowerCase();
  const lang = htmlLang.startsWith("ar") ? "ar" : htmlLang.startsWith("id") ? "id" : "en";

  const labels = {
    en: { ayah: "Āyah of the Day", hadith: "Ḥadīth of the Day" },
    id: { ayah: "Ayat Hari Ini", hadith: "Hadis Hari Ini" },
    ar: { ayah: "آية اليوم", hadith: "حديث اليوم" }
  };

  const pickRandom = (arr) => arr[Math.floor(Math.random() * arr.length)];

  // Picks up to `count` unique items at random
  const pickUniqueRandom = (arr, count) => {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy.slice(0, Math.min(count, copy.length));
  };

  const renderScholarCard = (scholarObj) => {
    const s = scholarObj[lang] || scholarObj.en;
    return `
      <div class="card">
        <h2>${s.heading}</h2>
        <strong>${s.speaker} <small><em>${s.meta}</em> ${s.verb}</strong></small><hr>
        <strong>"${s.text}"</strong><br>
        <small>${s.ref}</small>
      </div>
    `;
  };

  try {
    const res = await fetch("/data/quotes.json");
    if (!res.ok) return;
    const data = await res.json();

    if (votdEl && Array.isArray(data.ayat) && data.ayat.length && Array.isArray(data.hadith) && data.hadith.length) {
      const ayahObj = pickRandom(data.ayat);
      const hadithObj = pickRandom(data.hadith);
      const ayah = ayahObj[lang] || ayahObj.en;
      const hadith = hadithObj[lang] || hadithObj.en;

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

    if (scholarsEl && Array.isArray(data.scholars) && data.scholars.length) {
      const selected = pickUniqueRandom(data.scholars, 3);
      scholarsEl.innerHTML = selected.map(renderScholarCard).join("");
    }
  } catch (err) {
    console.warn("Could not load quotes.json; keeping fallback HTML:", err);
  }
});