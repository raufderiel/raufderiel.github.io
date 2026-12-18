document.addEventListener("DOMContentLoaded", function () {
  const params = new URLSearchParams(window.location.search);
  const postId = params.get("id");

  const hubView = document.getElementById("posts-hub-view");
  const readerView = document.getElementById("post-reader-view");

  if (!postId || !hubView || !readerView) return;

  // Preserve ?id=... when switching languages via #lang-select dropdown
  const searchQuery = window.location.search;
  const langSelect = document.getElementById("lang-select");
  if (langSelect && searchQuery) {
    Array.from(langSelect.options).forEach((option) => {
      const val = option.value;
      if (!val || val.includes("?")) return;

      const isPostsUrl =
        val === "/posts/" ||
        val === "/id/posts/" ||
        val === "/ar/posts/" ||
        /\/posts\/?$/.test(val);

      if (isPostsUrl) {
        option.value = `${val}${searchQuery}`;
      }
    });
  }

  const lang = document.documentElement.lang || "en";
  const postsBase = document.body.dataset.postsBase || "/posts/";
  const cleanId = encodeURIComponent(postId);
  const postUrl = `${postsBase.replace(/\/?$/, "/")}${cleanId}.${lang}.html`;

  const titleEl = document.getElementById("single-post-title");
  const dateEl = document.getElementById("single-post-date");
  const tagsEl = document.getElementById("single-post-tags");
  const bodyEl = document.getElementById("single-post-body");

  // Keep in sync with CATEGORY_LABELS in posts-filter.js
  const CATEGORY_LABELS = {
    manhaj: {
      en: "Manhaj",
      id: "Manhaj",
      ar: "المنهج"
    },
    aqidah: {
      en: "Aqidah",
      id: "Aqidah",
      ar: "العقيدة"
    },
    fiqh: {
      en: "Fiqh",
      id: "Fikih",
      ar: "الفقه"
    },
    akhlaq: {
      en: "Character & Manners",
      id: "Adab & Akhlak",
      ar: "الآداب والأخلاق"
    }
  };

  function getCategoryLabel(tagValue) {
    const clean = (tagValue || "").trim();
    const slug = clean.toLowerCase();
    const entry = CATEGORY_LABELS[slug];
    if (entry) {
      return entry[lang] || entry.en || clean;
    }
    return clean;
  }

  const notFoundText = {
    en: {
      title: "Post not found",
      body: "<p>Sorry, that post could not be found.</p>"
    },
    id: {
      title: "Tulisan tidak ditemukan",
      body: "<p>Maaf, tulisan tersebut tidak ditemukan.</p>"
    },
    ar: {
      title: "المقال غير موجود",
      body: "<p>عذرًا، لم يتم العثور على هذا المقال.</p>"
    }
  };

  function showReader() {
    hubView.style.display = "none";
    readerView.style.display = "block";
  }

  function showNotFound() {
    showReader();
    const fallback = notFoundText[lang] || notFoundText.en;
    if (titleEl) titleEl.textContent = fallback.title;
    if (dateEl) dateEl.textContent = "";
    if (tagsEl) tagsEl.innerHTML = "";
    if (bodyEl) bodyEl.innerHTML = fallback.body;
  }

  fetch(postUrl)
    .then((res) => {
      if (!res.ok) throw new Error("Failed to fetch post HTML");
      return res.text();
    })
    .then((htmlText) => {
      const parser = new DOMParser();
      const doc = parser.parseFromString(htmlText, "text/html");
      const payload = doc.querySelector(".post-article-payload") || doc.body;

      const postTitle = (payload.dataset && payload.dataset.title) || "";
      const postDate = (payload.dataset && payload.dataset.date) || "";
      const rawTags = (payload.dataset && payload.dataset.tags) || "";
      const innerContent = payload.dataset && payload.dataset.title !== undefined
        ? payload.innerHTML
        : htmlText;

      showReader();
      if (titleEl && postTitle) {
        titleEl.textContent = postTitle;
        document.title = postTitle;
      }
      if (dateEl) {
        dateEl.textContent = postDate;
      }
      if (tagsEl) {
        tagsEl.innerHTML = "";
        const tagList = rawTags
          .split(/[,|]/)
          .map((t) => t.trim())
          .filter(Boolean);

        tagList.forEach((rawTag) => {
          const span = document.createElement("span");
          span.className = "post-tag";
          span.textContent = getCategoryLabel(rawTag);
          tagsEl.appendChild(span);
        });
      }
      if (bodyEl) {
        bodyEl.innerHTML = innerContent;

        bodyEl.querySelectorAll('a[href^="#"]').forEach((link) => {
          link.addEventListener("click", function (e) {
            const targetId = this.getAttribute("href").slice(1);
            const targetEl = document.getElementById(targetId);
            if (targetEl) {
              e.preventDefault();
              targetEl.scrollIntoView({ behavior: "smooth", block: "center" });
            }
          });
        });
      }
    })
    .catch(() => {
      showNotFound();
    });
});