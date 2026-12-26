document.addEventListener("DOMContentLoaded", function () {
  const searchInput = document.getElementById("posts-search");
  const sortSelect = document.getElementById("posts-sort");
  const listContainer = document.getElementById("posts-list");
  const noMatchEl = document.getElementById("posts-no-match");
  const categoryBar = document.getElementById("posts-category-bar");

  if (!listContainer) return;

  const rawLang = (document.documentElement.lang || "en").toLowerCase();
  const path = window.location.pathname.toLowerCase();
  const lang = path.startsWith("/id/")
    ? "id"
    : path.startsWith("/ar/")
      ? "ar"
      : ["en", "id", "ar"].includes(rawLang.slice(0, 2))
        ? rawLang.slice(0, 2)
        : "en";

  let activeCategory = "all";

  const CATEGORY_LABELS = {
    manhaj: { en: "Manhaj", id: "Manhaj", ar: "المنهج" },
    aqidah: { en: "Aqidah", id: "Aqidah", ar: "العقيدة" },
    fiqh: { en: "Fiqh", id: "Fikih", ar: "الفقه" },
    manners: { en: "Character & Manners", id: "Adab & Akhlak", ar: "الآداب والأخلاق" },
    modern: { en: "Modern Issues", id: "Isu-Isu Kekinian", ar: "مسائل معاصرة" },
    heart: { en: "Heart & Soul", id: "Hati & Jiwa", ar: "القلب والنفس" },
    virtue: { en: "Virtues", id: "Keutamaan", ar: "الفضائل" },
    warning: { en: "Warnings", id: "Peringatan", ar: "التحاذير" },
    action: { en: "Actions", id: "Amalan", ar: "الأعمال" },
    sirah: { en: "Prophetic Biography", id: "Siroh Nabawiyah", ar: "السيرة النبوية" },
    seasonal: { en: "Seasonal", id: "Musiman", ar: "موسمي" },
    quran: { en: "Qur'ān", id: "Al-Qur'an", ar: "القرآن" },
    reflection: {en: "Reflections", id: "Tadabbur", ar: "التدبر"}
  };

  const ALL_LABELS = {
    en: "All",
    id: "Semua",
    ar: "الكل"
  };

  function getCategoryLabel(slug) {
    const cleanSlug = (slug || "").trim().toLowerCase();
    if (cleanSlug === "all") return ALL_LABELS[lang] || ALL_LABELS.en;
    const entry = CATEGORY_LABELS[cleanSlug];
    return entry ? (entry[lang] || entry.en || cleanSlug) : cleanSlug;
  }

  function parseTags(raw) {
    return (raw || "")
      .split(",")
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean);
  }

  function getItems() {
    return Array.from(listContainer.querySelectorAll(".post-item"));
  }

  function setActiveCategory(slug) {
    activeCategory = (slug || "all").trim().toLowerCase();
    if (categoryBar) {
      categoryBar.querySelectorAll(".category-chip").forEach((chip) => {
        chip.classList.toggle("is-active", chip.dataset.category === activeCategory);
      });
    }
    updatePosts();
  }

  function initTagsAndChips() {
    const items = getItems();
    const uniqueCategories = new Set();

    items.forEach((item) => {
      const slugs = parseTags(item.dataset.tags);
      const badgeEls = Array.from(item.querySelectorAll(".post-tag"));

      slugs.forEach((slug, idx) => {
        uniqueCategories.add(slug);
        if (badgeEls[idx]) {
          badgeEls[idx].textContent = getCategoryLabel(slug);
          badgeEls[idx].dataset.category = slug;
          badgeEls[idx].style.cursor = "pointer";
        }
      });
    });

    if (categoryBar) {
      categoryBar.textContent = "";

      const allBtn = document.createElement("button");
      allBtn.type = "button";
      allBtn.className = "category-chip is-active";
      allBtn.dataset.category = "all";
      allBtn.textContent = getCategoryLabel("all");
      categoryBar.appendChild(allBtn);

      uniqueCategories.forEach((slug) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "category-chip";
        btn.dataset.category = slug;
        btn.textContent = getCategoryLabel(slug);
        categoryBar.appendChild(btn);
      });

      categoryBar.addEventListener("click", function (e) {
        const btn = e.target.closest(".category-chip");
        if (!btn) return;
        setActiveCategory(btn.dataset.category || "all");
      });
    }

    // Allow clicking a tag badge directly on a post card
    listContainer.addEventListener("click", function (e) {
      const tagEl = e.target.closest(".post-tag");
      if (!tagEl) return;
      const slug = (tagEl.dataset.category || tagEl.textContent || "").trim().toLowerCase();
      if (slug) {
        setActiveCategory(slug === activeCategory ? "all" : slug);
      }
    });
  }

  function updatePosts() {
    const items = getItems();
    const query = searchInput ? searchInput.value.trim().toLowerCase() : "";
    const sortBy = sortSelect ? sortSelect.value : "latest";

    const sorted = [...items].sort((a, b) => {
      const titleA = a.dataset.title || "";
      const titleB = b.dataset.title || "";
      const dateA = a.dataset.date || "";
      const dateB = b.dataset.date || "";

      switch (sortBy) {
        case "oldest":
          return dateA.localeCompare(dateB);
        case "az":
          return titleA.localeCompare(titleB, lang);
        case "za":
          return titleB.localeCompare(titleA, lang);
        case "latest":
        default:
          return dateB.localeCompare(dateA);
      }
    });

    let visibleCount = 0;

    sorted.forEach((item) => {
      const title = item.dataset.title || "";
      const summary = item.dataset.summary || "";
      const tags = parseTags(item.dataset.tags);

      const matchesSearch = !query || title.includes(query) || summary.includes(query);
      const matchesCategory = activeCategory === "all" || tags.includes(activeCategory);
      const matches = matchesSearch && matchesCategory;

      item.style.display = matches ? "" : "none";
      if (matches) visibleCount++;
      listContainer.appendChild(item);
    });

    if (noMatchEl) {
      noMatchEl.style.display = visibleCount === 0 ? "block" : "none";
    }
  }

  initTagsAndChips();
  updatePosts();

  if (searchInput) searchInput.addEventListener("input", updatePosts);
  if (sortSelect) sortSelect.addEventListener("change", updatePosts);
});