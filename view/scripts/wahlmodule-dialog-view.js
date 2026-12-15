Object.assign(window.StudienplanWahlmodule, {
  showModulSelectionDialog(
    modules,
    placeholderElement,
    categoryFilter = null,
    selectedModules = [],
  ) {
    const normalizedSelectedModules = Array.isArray(selectedModules)
      ? selectedModules
      : [];

    // Erstelle Modal-Overlay
    const overlay = document.createElement("div");
    overlay.className = "wahlmodul-overlay";
    overlay.innerHTML = `
            <div class="wahlmodul-dialog">
                <div class="wahlmodul-header">
                  <h3>${categoryFilter ? `Wahlmodule: ${this.escapeHtml(categoryFilter)}` : "Wahlmodule nach Kategorie auswählen"}</h3>
                    <button class="wahlmodul-close" title="Schließen">×</button>
                </div>
                <div class="wahlmodul-body">
                    <div class="wahlmodul-filter">
                        <input type="text" id="wahlmodul-search" placeholder="Module durchsuchen...">
                    </div>
                    <div class="wahlmodul-list" id="wahlmodul-list">
                      ${this.renderModulList(modules, normalizedSelectedModules)}
                    </div>
                </div>
                <div class="wahlmodul-footer">
                    <div class="wahlmodul-selected-info">
                        <span id="selected-count">0</span> Module ausgewählt
                        (<span id="selected-ects">0</span> ECTS)
                    </div>
                    <button class="wahlmodul-cancel">Abbrechen</button>
                    <button class="wahlmodul-confirm">Bestätigen</button>
                </div>
            </div>
        `;

    document.body.appendChild(overlay);

    // Event Listener
    this.attachDialogListeners(overlay, modules, placeholderElement);
  },

  renderModulList(modules, selectedModules = []) {
    const groupedModules = this.groupModulesByCategory(modules);
    const selectedIdentitySet = new Set(
      selectedModules.map((module) => this.getModuleIdentity(module)),
    );
    let index = 0;

    return groupedModules
      .map(({ category, modules: categoryModules }) => {
        const itemsHtml = categoryModules
          .map((module) => {
            const currentIndex = index++;
            const isSelected = selectedIdentitySet.has(
              this.getModuleIdentity(module),
            );
            const checkedAttr = isSelected ? "checked" : "";

            return `
            <div class="wahlmodul-item" data-index="${currentIndex}" data-category="${this.escapeHtml(category)}">
                <input type="checkbox" id="wahlmodul-${currentIndex}" class="wahlmodul-checkbox" ${checkedAttr}>
                <label for="wahlmodul-${currentIndex}">
                    <span class="wahlmodul-name">${this.escapeHtml(module.name)}</span>
                    <span class="wahlmodul-ects">${module.ects || 0} ECTS</span>
                </label>
            </div>
        `;
          })
          .join("");

        return `
          <section class="wahlmodul-category-section" data-category="${this.escapeHtml(category)}">
            <div class="wahlmodul-category-title">${this.escapeHtml(category)}</div>
            <div class="wahlmodul-category-items">${itemsHtml}</div>
          </section>
        `;
      })
      .join("");
  },

  groupModulesByCategory(modules) {
    const grouped = [];
    const categoryMap = new Map();

    modules.forEach((module) => {
      const category =
        module.subcategory || module.standardcategory || "Ohne Kategorie";
      if (!categoryMap.has(category)) {
        categoryMap.set(category, []);
        grouped.push({ category, modules: categoryMap.get(category) });
      }
      categoryMap.get(category).push(module);
    });

    return grouped;
  },

  escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  },

  resolveCategoryClass(categoryName) {
    const normalizedName = String(categoryName || "")
      .trim()
      .toLowerCase();

    const categoryAliases = {
      vertiefungen: "vertiefungen",
      fachergänzungen: "fachergaenzungen",
      fachergaenzungen: "fachergaenzungen",
    };

    if (categoryAliases[normalizedName]) {
      return categoryAliases[normalizedName];
    }

    const categoryConfig = window.StudiengangCategoriesConfig?.kategorien || [];
    const matchedCategory = categoryConfig.find(
      (category) =>
        String(category.name || "")
          .trim()
          .toLowerCase() === normalizedName,
    );

    if (matchedCategory?.klasse) {
      return matchedCategory.klasse;
    }

    return normalizedName
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "");
  },

});
