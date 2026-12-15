window.StudienplanCategoryMapper = {
  mapCategoriesToClasses(modules) {
    const categories = window.StudiengangCategoriesConfig?.kategorien;
    if (!Array.isArray(categories)) {
      return modules.map((module) => ({
        ...module,
        standardcategory:
          this.getCategoryFromColorConfig(module) ||
          this.simplifyCategory(module.standardcategory),
      }));
    }

    const normalizeName = (name) =>
      (name || "")
        .trim()
        .replace(/^[-*]\s+/, "")
        .toLowerCase();
    const categoryMap = {};
    categories.forEach((category) => {
      categoryMap[normalizeName(category.name)] = category.klasse;
    });
    const aliases = {
      "fachgrundlagen & fachergänzungen": "fachgrundlagen",
      vertiefungen: "vertiefungen",
      projekte: "projekt",
      kontext: "kontext",
      "software engineering": "software-engineering",
    };

    const resolveAlias = (value) => {
      const normalized = normalizeName(value);
      if (!normalized) return null;
      if (aliases[normalized]) return aliases[normalized];
      if (normalized.startsWith("software")) return "software-engineering";
      if (normalized.startsWith("programmierung")) return "programmierung";
      if (normalized.startsWith("vertiefungen")) return "vertiefungen";
      if (normalized.startsWith("systeme")) return "projekt";
      if (normalized.startsWith("fachergänzungen")) return "fachergaenzungen";
      if (normalized.startsWith("fachergaenzungen")) return "fachergaenzungen";
      if (normalized.startsWith("ergänzungen")) return "kontext";
      if (normalized.startsWith("theoretische")) return "fachgrundlagen";
      return null;
    };

    return modules.map((module) => ({
      ...module,
      standardcategory:
        categoryMap[normalizeName(module.standardcategory)] ||
        resolveAlias(module.standardcategory) ||
        this.getCategoryFromColorConfig(module) ||
        this.simplifyCategory(module.standardcategory),
    }));
  },

  getCategoryFromColorConfig(module) {
    if (window.CSEColorConfig?.getThemenbereich) {
      return window.CSEColorConfig.getThemenbereich(module.name);
    }
    return null;
  },

  simplifyCategory(category) {
    if (!category) return "unknown";
    return category
      .toLowerCase()
      .replace(/obligatorische\s+/g, "")
      .replace(/fächer/g, "")
      .replace(/praktikum/g, "praktikum")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "");
  },
};
