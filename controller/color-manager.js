window.StudienplanColorManager = {
  currentMode: "standard",

  initialize() {
    this.captureOriginalModuleClasses();

    const storedMode = this.getStoredModeKey();
    const defaultMode = this.getDefaultModeKey();
    const initialMode =
      storedMode &&
      (storedMode === "standard" ||
        window.StudiengangColorManagerModes?.[storedMode])
        ? storedMode
        : defaultMode;

    this.currentMode = initialMode;
    const created = this.createColorModeSelector();
    this.setMode(initialMode);
    return created;
  },

  getStandardModeConfig() {
    const configured = window.StudiengangColorManagerStandardMode || {};
    return {
      label: configured.label || "Standard",
      order: typeof configured.order === "number" ? configured.order : 0,
    };
  },

  getDefaultModeKey() {
    const configured = window.StudiengangColorManagerDefaultMode;
    if (
      configured &&
      (configured === "standard" ||
        window.StudiengangColorManagerModes?.[configured])
    ) {
      return configured;
    }
    return "standard";
  },

  setMode(modeKey) {
    this.currentMode = modeKey;

    if (modeKey === "standard") {
      this.saveModeKey(modeKey);
      document
        .querySelectorAll("link[data-color-mode]")
        .forEach((link) => link.remove());

      document.querySelectorAll(".modul").forEach((module) => {
        const previousClass = module.dataset.currentColorClass;
        if (previousClass) module.classList.remove(previousClass);

        if (module.dataset.originalClasses) {
          module.dataset.originalClasses
            .split(" ")
            .forEach((className) => module.classList.add(className));
        }

        delete module.dataset.currentColorClass;
      });

      this.updateLegend("standard");
      this.syncSelectorValue(modeKey);
      return;
    }

    const mode = window.StudiengangColorManagerModes[modeKey];
    if (!mode) return;

    this.saveModeKey(modeKey);
    this.loadModeCSS(mode);
    this.updateModuleCategories(mode);
    this.updateLegend(modeKey);
    this.syncSelectorValue(modeKey);
  },

  getStorageKey() {
    return ["studienplan", this.getCurrentStudiengang(), "color-mode"]
      .map((part) => encodeURIComponent(String(part || "")))
      .join(":");
  },

  getStoredModeKey() {
    try {
      return window.localStorage.getItem(this.getStorageKey());
    } catch (error) {
      return null;
    }
  },

  saveModeKey(modeKey) {
    try {
      window.localStorage.setItem(this.getStorageKey(), modeKey);
    } catch (error) {
      console.warn("Konnte Farbmodus nicht lokal speichern:", error);
    }
  },

  loadModeCSS(mode) {
    document
      .querySelectorAll("link[data-color-mode]")
      .forEach((link) => link.remove());

    if (mode.css.classes) {
      this.loadCSS(
        `view/css/themes/fhnw-cs-assessment/${mode.css.classes.split("/").pop()}`,
        "color-mode",
      );
    }
    if (mode.css.colors) {
      this.loadCSS(
        `view/css/themes/fhnw-cs-assessment/${mode.css.colors.split("/").pop()}`,
        "color-mode",
      );
    }
  },

  getCurrentStudiengang() {
    return window.APP_STUDIENGANG || "fhnw-cs-assessment";
  },
};
