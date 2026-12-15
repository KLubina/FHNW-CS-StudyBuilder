window.StudienplanKPCounter = {
  storageKey: "fhnw-cs-assessment-module-status",

  initialize() {
    if (this._initialized) return;
    this._initialized = true;

    this.createCounterBox();
    this.updateTotalKP();
    this.applyStoredStatuses();
    this.startMutationObserver();
  },

  createCounterBox() {
    if (document.getElementById("kp-counter")) return;

    const counterBox = document.createElement("div");
    counterBox.id = "kp-counter";
    counterBox.className = "kp-counter-box";

    const legend = document.querySelector(".farben-legende");
    if (legend) legend.appendChild(counterBox);
  },

  updateTotalKP() {
    const modules = document.querySelectorAll(
      ".semester .module-container .modul:not(.module-kp-exempt)",
    );
    let total = 0;
    let passed = 0;
    let failed = 0;
    let passedAssessmentEcts = 0;
    const countedModules = new Set();
    const countedAssessments = new Set();

    modules.forEach((module) => {
      const ects = parseInt(module.dataset.ects, 10) || 0;
      total += ects;
      const moduleName = module
        .querySelector(".modul-titel")
        ?.textContent.trim();
      if (!moduleName) return;

      const statuses = this.getEffectiveModuleStatuses(module);
      if (
        module.classList.contains("assessment-assigned-module") &&
        !countedAssessments.has(moduleName)
      ) {
        countedAssessments.add(moduleName);
        if (statuses.attempt1 === "passed" || statuses.attempt2 === "passed") {
          passedAssessmentEcts += ects;
        }
      }

      if (countedModules.has(moduleName)) return;
      countedModules.add(moduleName);
      if (statuses.attempt1 === "passed" || statuses.attempt2 === "passed") {
        passed += ects;
      }
      failed +=
        [statuses.attempt1, statuses.attempt2].filter(
          (status) => status === "failed",
        ).length * ects;
    });

    const counterBox = document.getElementById("kp-counter");
    if (counterBox) {
      counterBox.innerHTML = `
        <div id="kp-total">Gesamt: <strong>${total} KP</strong> (mind. 180 KP erforderlich)</div>
        <div class="kp-status-counters">
          <div class="kp-status-counter kp-passed-counter">
            Bestanden: <strong>${passed} KP</strong>
          </div>
          <div class="kp-status-counter kp-failed-counter">
            Nicht bestanden: <strong>${failed} KP</strong>
          </div>
        </div>
        <div class="kp-status-counter kp-assessment-counter">
          Assessment: <strong>${passedAssessmentEcts}/24</strong>
        </div>
      `;
    }

    this.updateSemesterCounters();
  },

  updateSemesterCounters() {
    document.querySelectorAll(".semester").forEach((semesterElement) => {
      const counterElement = semesterElement.querySelector(
        ".semester-ects-counter",
      );
      if (!counterElement) return;

      const modules = semesterElement.querySelectorAll(
        ".module-container .modul:not(.module-kp-exempt)",
      );
      const total = Array.from(modules).reduce(
        (sum, module) => sum + (parseInt(module.dataset.ects, 10) || 0),
        0,
      );
      counterElement.textContent = `${total} ECTS`;
    });
  },

  updateCounter() {
    this.updateTotalKP();
  },

  startMutationObserver() {
    if (this._observer) return;

    this._observer = new MutationObserver((mutations) => {
      if (this._debounceTimer) clearTimeout(this._debounceTimer);
      this._debounceTimer = setTimeout(() => {
        const relevant = mutations.some((mutation) =>
          [...mutation.addedNodes, ...mutation.removedNodes].some(
            (node) =>
              node.nodeType === 1 &&
              node.classList &&
              node.classList.contains("modul"),
          ),
        );

        if (relevant) {
          this.applyStoredStatuses();
          this.updateTotalKP();
        }
      }, 50);
    });

    this._observer.observe(document.body, { childList: true, subtree: true });
  },
};
