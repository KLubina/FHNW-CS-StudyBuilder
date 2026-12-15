window.StudienplanCategoryMapper = {
  mapCategoriesToClasses(modules) {
    const categories = window.StudiengangCategoriesConfig?.kategorien;
    if (!Array.isArray(categories)) {
      return modules.map((module) => ({
        ...module,
        standardcategory: this.simplifyCategory(module.standardcategory),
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

    return modules.map((module) => ({
      ...module,
      standardcategory:
        categoryMap[normalizeName(module.standardcategory)] ||
        this.simplifyCategory(module.standardcategory),
    }));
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
