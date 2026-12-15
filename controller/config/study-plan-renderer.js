window.StudienplanStudyPlanRenderer = {
  renderStudiengang(modules, studiengang) {
    const mappedModules =
      window.StudienplanCategoryMapper.mapCategoriesToClasses(modules);
    const modulesToRender = Array.isArray(mappedModules)
      ? mappedModules.filter((module) => !module.isAssessment)
      : mappedModules;
    const grouped =
      window.StudienplanUtils.groupModulesByYearAndSemester(modulesToRender);

    window.StudienplanLayout.renderLayout(grouped);

    const categoriesConfig =
      window.StudiengangCategoriesConfig?.kategorien || [];
    const configuredLegendClasses = new Set(
      categoriesConfig.map((category) => category.klasse),
    );
    const categoryOrderMap = new Map(
      categoriesConfig.map((category, index) => [category.klasse, index]),
    );
    const categories = window.StudienplanUtils
      .getUniqueCategories(modulesToRender)
      .filter(
        (category) =>
          configuredLegendClasses.size === 0 ||
          configuredLegendClasses.has(category),
      );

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

    window.StudienplanLegend.renderLegend(categories);
    this.setTitles(studiengang);

    try {
      if (
        window.StudienplanColorManager &&
        typeof window.StudienplanColorManager.initialize === "function"
      ) {
        window.StudienplanColorManager.initialize();
      }

      if (
        window.StudienplanWahlmodule &&
        typeof window.StudienplanWahlmodule.restorePersistedSelections ===
          "function"
      ) {
        window.StudienplanWahlmodule.restorePersistedSelections();
      }

      if (
        window.StudienplanKPCounter &&
        typeof window.StudienplanKPCounter.updateTotalKP === "function"
      ) {
        if (
          typeof window.StudienplanKPCounter.applyStoredStatuses === "function"
        ) {
          window.StudienplanKPCounter.applyStoredStatuses();
        }
        window.StudienplanKPCounter.updateTotalKP();
      }
    } catch (error) {
      console.warn("Fehler beim Initialisieren optionaler Module:", error);
    }
  },

  setTitles(studiengang) {
    const titleElement = document.getElementById("studienplan-title");
    const subtitleElement = document.getElementById("studienplan-subtitle");

    if (titleElement) {
      titleElement.textContent =
        window.StudiengangGeneralConfig?.title ||
        this.getStudiengangName(studiengang);
    }

    if (subtitleElement) {
      if (window.StudiengangGeneralConfig?.subtitleHtml) {
        subtitleElement.innerHTML =
          window.StudiengangGeneralConfig.subtitleHtml;
      } else {
        subtitleElement.textContent = "mind. 180 KP insgesamt";
      }
    }
  },

  getStudiengangName(studiengang) {
    const names = {
      "eth-cs": "Informatik",
      "eth-cse": "Computer Science and Engineering",
    };
    return names[studiengang] || studiengang.toUpperCase();
  },
};
