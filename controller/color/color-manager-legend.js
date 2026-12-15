Object.assign(window.StudienplanColorManager, {
  updateModuleCategories(mode) {
    document.querySelectorAll(".modul").forEach((module) => {
      const moduleData = this.findModuleData(module);
      if (!moduleData) return;

      let newCategory = moduleData[mode.categoryField];
      if (mode.deriveClass) {
        newCategory = mode.deriveClass(moduleData, newCategory);
      }

      if (mode.valueType !== "class") {
        const category = mode.getCategories().find(
          (entry) => entry.name === newCategory,
        );
        newCategory = category ? category.klasse : newCategory;
      }

      const previousClass = module.dataset.currentColorClass;
      if (previousClass) module.classList.remove(previousClass);
      if (module.dataset.originalClasses) {
        module.dataset.originalClasses
          .split(" ")
          .forEach((className) => module.classList.remove(className));
      }

      if (newCategory) {
        module.classList.add(newCategory);
        module.dataset.currentColorClass = newCategory;
      }
    });
  },

  findModuleData(moduleElement) {
    const title = moduleElement.querySelector(".modul-titel")?.textContent;
    return window.StudiengangModules.find((module) => module.name === title);
  },

  updateLegend(modeKey) {
    const legendContainer = document.getElementById("legende");
    const legendTitle = document.getElementById("legende-titel");
    if (!legendContainer) return;

    let categories = [];
    const configuredCategories =
      window.StudiengangCategoriesConfig?.kategorien || [];
    const categoryOrderMap = new Map(
      configuredCategories.map((category, index) => [
        category.klasse,
        index,
      ]),
    );

    if (modeKey === "standard") {
      const standardMode = this.getStandardModeConfig();
      if (legendTitle) {
        legendTitle.textContent = `${standardMode.label}-Legende`;
      }

      const modules = document.querySelectorAll(".modul");
      const validClasses = new Set(
        configuredCategories.map((category) => category.klasse),
      );
      categories = Array.from(
        new Set(
          Array.from(modules)
            .map((module) =>
              Array.from(module.classList).find(
                (className) =>
                  !["modul", "modul-platzhalter"].includes(className) &&
                  validClasses.has(className),
              ),
            )
            .filter(Boolean),
        ),
      );
    } else {
      const mode = window.StudiengangColorManagerModes[modeKey];
      if (legendTitle) legendTitle.textContent = `${mode.label}-Legende`;
      categories = mode.getCategories().map((category) => category.klasse);
    }

    categories.sort((left, right) => {
      const leftOrder = categoryOrderMap.has(left)
        ? categoryOrderMap.get(left)
        : Number.MAX_SAFE_INTEGER;
      const rightOrder = categoryOrderMap.has(right)
        ? categoryOrderMap.get(right)
        : Number.MAX_SAFE_INTEGER;
      if (leftOrder !== rightOrder) return leftOrder - rightOrder;
      return String(left).localeCompare(String(right), "de");
    });

    legendContainer.innerHTML = categories
      .map(
        (category) => `
          <div class="legende-item ${category}">
            <div class="legende-text">${this.getCategoryName(category, modeKey)}</div>
          </div>
        `,
      )
      .join("");
  },

  getCategoryName(category, modeKey) {
    if (modeKey === "standard") {
      return window.StudienplanLegend.getCategoryName(category);
    }

    const mode = window.StudiengangColorManagerModes[modeKey];
    const entry = mode.getCategories().find((item) => item.klasse === category);
    return entry ? entry.name : category;
  },
});

document.addEventListener("DOMContentLoaded", () => {
  window.StudienplanColorManager.initialize();
});

if (
  document.readyState === "interactive" ||
  document.readyState === "complete"
) {
  setTimeout(() => window.StudienplanColorManager.initialize(), 0);
}
