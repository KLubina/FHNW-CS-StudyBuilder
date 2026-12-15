Object.assign(window.StudienplanWahlmodule, {
  async openWahlmodulDialog(source, modulElement, categoryFilter = null) {
    try {
      const modules = await this.loadWahlmodulData(source);
      const currentAssignments = this.getPersistedAssignments(
        source,
        categoryFilter || "",
      );
      const selectedModules = currentAssignments.map(
        (assignment) => assignment.module,
      );
      const filteredModules = categoryFilter
        ? modules.filter(
            (module) =>
              String(module.standardcategory || "").trim() ===
              String(categoryFilter || "").trim(),
          )
        : modules;

      if (!filteredModules || filteredModules.length === 0) {
        alert("Keine Wahlmodule gefunden für: " + source);
        return;
      }

      this.showModulSelectionDialog(
        filteredModules,
        modulElement,
        categoryFilter,
        selectedModules,
      );
    } catch (error) {
      console.error("Fehler beim Laden der Wahlmodule:", error);
      alert("Fehler beim Laden der Wahlmodule: " + error.message);
    }
  },

  async loadWahlmodulData(source) {
    if (this.loadedSources[source]) {
      return this.loadedSources[source];
    }

    const fullPath = `model/data/${source.replace("./", "")}`;
    return new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = fullPath;
      script.onload = () => {
        const sourceToVarMap = {
          "wahlmodule-data.js": "FHNWCSAssessmentWahlmoduleData",
          "vertiefungen-data.js": "FHNWCSAssessmentVertiefungenData",
          "context-modules-data.js": "FHNWCSAssessmentContextModulesData",
          "seminar-data.js": "PolisciSeminarData",
          "vertiefungsmodule-data.js": "PolisciVertiefungsmoduleData",
          "specialisationmodule-data.js": "SpecialisationModuleData",
          "major-modules-data.js": "StudiengangWahlmoduleData",
          "erweiterung-modules-data.js": "StudiengangErweiterungWahlmoduleData",
          "wahlmodules.js": "StudiengangWahlmoduleData",
          "vertiefungsmodule.js": "StudiengangVertiefungsmoduleData",
        };
        let modules = null;
        const fileName = source.split("/").pop();
        const expectedVariable = sourceToVarMap[fileName];

        if (expectedVariable && window[expectedVariable]) {
          modules = window[expectedVariable];
        }

        if (!modules) {
          const possibleVariables = [
            "ITETWahlfaecherData",
            "ITETModuleData",
            "ITETWeitereWahlGrundlagenData",
            "ITETPraktikaSeminarProjektData",
            "WahlmoduleData",
          ];
          for (const variableName of possibleVariables) {
            if (window[variableName]) {
              modules = window[variableName];
              break;
            }
          }
        }

        if (modules) {
          this.loadedSources[source] = modules;
          resolve(modules);
        } else {
          reject(new Error("Keine Modul-Daten gefunden in: " + fullPath));
        }
      };
      script.onerror = () =>
        reject(new Error("Fehler beim Laden von: " + fullPath));
      document.head.appendChild(script);
    });
  },

  addSelectedModules(selectedModules, placeholderElement, shouldPersist = true) {
    const source = placeholderElement.getAttribute("data-wahlmodul-source");
    const category =
      placeholderElement.getAttribute("data-wahlmodul-category") || "";
    const existingAssignments = this.getPersistedAssignments(source, category);
    const normalizedAssignments = this.mergeAssignments(
      existingAssignments,
      selectedModules,
    );

    if (shouldPersist) {
      this.savePersistedSelection(source, category, normalizedAssignments);
    }

    placeholderElement.dataset.selectedModules =
      JSON.stringify(normalizedAssignments);
    this.renderSelectedModulesPanel(placeholderElement, normalizedAssignments);
    this.renderStudyPlanAssignments();

    if (window.StudienplanKPCounter) {
      window.StudienplanKPCounter.updateCounter();
    }

    if (
      window.StudienplanColorManager &&
      typeof window.StudienplanColorManager.setMode === "function"
    ) {
      window.StudienplanColorManager.setMode(
        window.StudienplanColorManager.currentMode || "standard",
      );
    }
  },
});
