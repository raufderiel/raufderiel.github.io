document.addEventListener("DOMContentLoaded", function () {
  const searchInput = document.getElementById("posts-search");
  const sortSelect = document.getElementById("posts-sort");
  const listContainer = document.getElementById("posts-list");
  const noMatchEl = document.getElementById("posts-no-match");
  const categoryBar = document.getElementById("posts-category-bar");

  if (!searchInput || !sortSelect || !listContainer) return;

  const lang = document.documentElement.lang || "en";
  const items = Array.from(listContainer.querySelectorAll(".post-item"));
  let activeCategory = "all";

  // Add new categories here once: slug -> { en, id, ar }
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
    manners: {
      en: "Character & Manners",
      id: "Adab & Akhlak",
      ar: "الآداب والأخلاق"
    },
    modern: {
      en: "Modern Issues",
      id: "Isu-Isu Kekinian",
      ar: "مسائل معاصرة"
    },
    heart: {
      en: "Heart & Soul",
      id: "Hati & Jiwa",
      ar: "القلب والنفس"
    },
    virtue: {
      en: "Virtues",
      id: "Keutamaan",
      ar: "الفضائل",
    },
    warning: {
      en: "Warnings",
      id: "Peringatan",
      ar: "التحاذير"
    },
    action: {
      en: "Actions",
      id: "Amalan",
      ar: "الأعمال"
    },
    sirah: {
      en: "Prophetic Biography",
      id: "Siroh Nabawiyah",
      ar: "السيرة النبوية"
    },
    seasonal: {
      en: "Seasonal",
      id: "Musiman",
      ar: "موسمي"
    },
    quran: {
      en: "Qur'ān",
      id: "Al-Qur'an",
      ar: "القرآن"
    }
  };

  function getCategoryLabel(slug) {
    const cleanSlug = (slug || "").trim().toLowerCase();
    const entry = CATEGORY_LABELS[cleanSlug];
    if (entry) {
      return entry[lang] || entry.en || cleanSlug;
    }
    return cleanSlug;
  }

  function parseTags(raw) {
    return (raw || "")
      .split(",")
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean);
  }

  // Sync card tag badges to trilingual labels and collect unique categories
  const uniqueCategories = new Set();

  items.forEach((item) => {
    const slugs = parseTags(item.dataset.tags);
    const badgeEls = Array.from(item.querySelectorAll(".post-tag"));

    slugs.forEach((slug, idx) => {
      uniqueCategories.add(slug);
      if (badgeEls[idx]) {
        badgeEls[idx].textContent = getCategoryLabel(slug);
      }
    });
  });

  // Render all category filter buttons at the hub
  if (categoryBar) {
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

      activeCategory = btn.dataset.category || "all";
      categoryBar.querySelectorAll(".category-chip").forEach((chip) => {
        chip.classList.toggle("is-active", chip === btn);
      });
      updatePosts();
    });
  }

  function updatePosts() {
    const query = searchInput.value.trim().toLowerCase();
    const sortBy = sortSelect.value;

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

  searchInput.addEventListener("input", updatePosts);
  sortSelect.addEventListener("change", updatePosts);
});