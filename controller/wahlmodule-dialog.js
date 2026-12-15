Object.assign(window.StudienplanWahlmodule, {
  async openWahlmodulDialog(source, modulElement, categoryFilter = null) {
    try {
      // Lade Modul-Daten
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

      // Zeige Dialog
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
    // Prüfe Cache
    if (this.loadedSources[source]) {
      return this.loadedSources[source];
    }

    // Konstruiere vollständigen Pfad
    const basePath = `model/data/`;
    const fullPath = basePath + source.replace("./", "");

    // Lade Datei dynamisch
    return new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = fullPath;
      script.onload = () => {
        // Mappe Dateinamen zu erwarteten Variablennamen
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

        // Versuche zuerst die spezifische Variable basierend auf dem Dateinamen
        let modules = null;
        const fileName = source.split("/").pop();
        const expectedVar = sourceToVarMap[fileName];

        if (expectedVar && window[expectedVar]) {
          modules = window[expectedVar];
        }

        // Fallback: Versuche verschiedene globale Variablen zu finden
        if (!modules) {
          const possibleVars = [
            "ITETWahlfaecherData",
            "ITETModuleData", // Kernfächer
            "ITETWeitereWahlGrundlagenData",
            "ITETPraktikaSeminarProjektData",
            "WahlmoduleData",
          ];

          for (const varName of possibleVars) {
            if (window[varName]) {
              modules = window[varName];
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

  attachDialogListeners(overlay, modules, placeholderElement) {
    const closeBtn = overlay.querySelector(".wahlmodul-close");
    const cancelBtn = overlay.querySelector(".wahlmodul-cancel");
    const confirmBtn = overlay.querySelector(".wahlmodul-confirm");
    const searchInput = overlay.querySelector("#wahlmodul-search");
    const checkboxes = overlay.querySelectorAll(".wahlmodul-checkbox");
    const selectedCount = overlay.querySelector("#selected-count");
    const selectedEcts = overlay.querySelector("#selected-ects");

    // Schließen-Handler
    const closeDialog = () => overlay.remove();
    closeBtn.addEventListener("click", closeDialog);
    cancelBtn.addEventListener("click", closeDialog);
    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) closeDialog();
    });

    // Auswahl-Tracking
    const updateSelection = () => {
      const selected = Array.from(checkboxes).filter((cb) => cb.checked);
      const totalEcts = selected.reduce((sum, cb) => {
        const index = parseInt(cb.id.split("-")[1]);
        return sum + (modules[index].ects || 0);
      }, 0);
      selectedCount.textContent = selected.length;
      selectedEcts.textContent = totalEcts;
    };

    checkboxes.forEach((cb) => cb.addEventListener("change", updateSelection));

    // Initiale Auswahl anzeigen
    updateSelection();

    // Such-Funktion
    searchInput.addEventListener("input", (e) => {
      const searchTerm = e.target.value.toLowerCase();
      const sections = overlay.querySelectorAll(".wahlmodul-category-section");
      const items = overlay.querySelectorAll(".wahlmodul-item");
      items.forEach((item) => {
        const name = item
          .querySelector(".wahlmodul-name")
          .textContent.toLowerCase();
        const category = (item.dataset.category || "").toLowerCase();
        item.style.display =
          name.includes(searchTerm) || category.includes(searchTerm)
            ? "flex"
            : "none";
      });

      sections.forEach((section) => {
        const visibleItems = section.querySelectorAll(
          ".wahlmodul-item[style*='flex']",
        );
        section.style.display = visibleItems.length > 0 ? "block" : "none";
      });
    });

    // Bestätigen-Handler
    confirmBtn.addEventListener("click", () => {
      const selected = Array.from(checkboxes)
        .filter((cb) => cb.checked)
        .map((cb) => {
          const index = parseInt(cb.id.split("-")[1]);
          return modules[index];
        });

      this.addSelectedModules(selected, placeholderElement);
      closeDialog();
    });
  },

  addSelectedModules(
    selectedModules,
    placeholderElement,
    shouldPersist = true,
  ) {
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

    placeholderElement.dataset.selectedModules = JSON.stringify(
      normalizedAssignments,
    );

    this.renderSelectedModulesPanel(placeholderElement, normalizedAssignments);
    this.renderStudyPlanAssignments();

    // Aktualisiere KP-Counter falls vorhanden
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
