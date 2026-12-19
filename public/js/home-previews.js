document.addEventListener("DOMContentLoaded", async () => {
  const latestContainer = document.getElementById("latest-articles");
  const featuredContainer = document.getElementById("featured-articles");
  if (!latestContainer || !featuredContainer) return;

  function detectLang() {
    const path = window.location.pathname.toLowerCase();
    if (path === "/id" || path.startsWith("/id/")) return "id";
    if (path === "/ar" || path.startsWith("/ar/")) return "ar";

    const rawLang = (document.documentElement.lang || "en").toLowerCase();
    return ["en", "id", "ar"].includes(rawLang.slice(0, 2))
      ? rawLang.slice(0, 2)
      : "en";
  }

  const lang = detectLang();

  const defaults = {
    en: { empty: "Coming Soon, In Shaa Allah!", cta: "Read more" },
    id: { empty: "Segera Hadir, In Syaa Allah!", cta: "Baca selengkapnya" },
    ar: { empty: "قريبًا إن شاء الله!", cta: "اقرأ المزيد" }
  };

  function formatDateLine(post, t) {
    const hijri = t.hijriDate || post.hijriDate || "";
    let gregorian = t.gregorianDate || "";

    if (!gregorian && post.date) {
      const parsed = new Date(`${post.date}T00:00:00`);
      if (!Number.isNaN(parsed.getTime())) {
        const locale = lang === "id" ? "id-ID" : lang === "ar" ? "ar-SA" : "en-GB";
        gregorian = parsed.toLocaleDateString(locale, {
          day: "numeric",
          month: "long",
          year: "numeric"
        });
      }
    }

    if (hijri && gregorian) return `${hijri} · ${gregorian}`;
    return hijri || gregorian;
  }

  function renderCards(container, posts) {
    container.textContent = "";
    const langCfg = defaults[lang] || defaults.en;

    if (!posts.length) {
      const msg = document.createElement("strong");
      msg.textContent = langCfg.empty;
      container.appendChild(msg);
      return;
    }

    posts.forEach((post) => {
      const t = post.translations?.[lang] || post.translations?.en;
      if (!t) return;

      const href = post.url?.[lang] || post.url?.en || "/posts/?id=" + (post.id || "");

      const article = document.createElement("article");
      article.className = "card post-item";
      if (post.id) article.dataset.id = post.id;
      if (post.date) article.dataset.date = post.date;
      if (t.title) article.dataset.title = t.title.toLowerCase();
      if (t.description) article.dataset.summary = t.description.toLowerCase();
      if (Array.isArray(post.tags) && post.tags.length) {
        article.dataset.tags = post.tags.join(",");
      }
      if (lang === "ar") {
        article.setAttribute("dir", "rtl");
      }

      const dateText = formatDateLine(post, t);
      if (dateText) {
        const meta = document.createElement("div");
        meta.className = "post-meta";

        const timeEl = document.createElement("time");
        if (post.date) timeEl.setAttribute("datetime", post.date);
        timeEl.textContent = dateText;

        meta.appendChild(timeEl);
        article.appendChild(meta);
      }

      const h2 = document.createElement("h2");
      h2.className = "post-item-title";

      const titleLink = document.createElement("a");
      titleLink.href = href;
      titleLink.textContent = t.title || "";
      h2.appendChild(titleLink);

      const excerpt = document.createElement("p");
      excerpt.className = "post-excerpt";
      excerpt.textContent = t.description || "";

      const readLink = document.createElement("a");
      readLink.className = "home-btn home-btn-secondary post-read-link";
      readLink.href = href;
      readLink.textContent = t.cta || langCfg.cta;

      article.append(h2, excerpt, readLink);
      container.appendChild(article);
    });
  }

  try {
    const res = await fetch("/posts/index.json", { cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const posts = Array.isArray(data) ? data : [];

    const sorted = [...posts].sort(
      (a, b) => new Date(b.date || 0) - new Date(a.date || 0)
    );

    const latest = sorted.slice(0, 3);
    const featured = sorted.filter((p) => Boolean(p.featured)).slice(0, 3);

    renderCards(latestContainer, latest);
    renderCards(featuredContainer, featured);
  } catch {
    renderCards(latestContainer, []);
    renderCards(featuredContainer, []);
  }
});