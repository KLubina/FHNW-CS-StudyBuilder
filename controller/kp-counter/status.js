Object.assign(window.StudienplanKPCounter, {
  getStatuses() {
    try {
      return JSON.parse(localStorage.getItem(this.storageKey) || "{}");
    } catch (error) {
      console.warn("Gespeicherte Modulstatus konnten nicht geladen werden:", error);
      return {};
    }
  },

  getModuleStatuses(moduleName) {
    const stored = this.getStatuses()[moduleName];
    if (typeof stored === "string") {
      return { attempt1: stored, attempt2: null };
    }
    return stored || { attempt1: null, attempt2: null };
  },

  getEffectiveModuleStatuses(module) {
    const moduleName = module.querySelector(".modul-titel")?.textContent;
    const statuses = this.getModuleStatuses(moduleName);
    const secondAttemptAvailable = !!module.querySelector(
      '[data-attempt="2"]:not(:disabled)',
    );

    return secondAttemptAvailable
      ? statuses
      : { ...statuses, attempt2: null };
  },

  setModuleStatus(moduleName, attempt, status) {
    const statuses = this.getStatuses();
    const moduleStatuses = this.getModuleStatuses(moduleName);
    const attemptKey = `attempt${attempt}`;
    moduleStatuses[attemptKey] =
      status === "passed" || status === "failed" ? status : null;
    statuses[moduleName] = moduleStatuses;

    try {
      localStorage.setItem(this.storageKey, JSON.stringify(statuses));
    } catch (error) {
      console.warn("Modulstatus konnte nicht gespeichert werden:", error);
    }

    document.querySelectorAll(".modul").forEach((module) => {
      const title = module.querySelector(".modul-titel")?.textContent;
      if (title === moduleName) this.applyStatus(module, moduleStatuses);
    });
    this.updateTotalKP();
  },

  applyStatus(module, statuses) {
    const effectiveStatuses = this.getEffectiveModuleStatuses(module);
    const normalized = statuses
      ? { ...statuses, attempt2: effectiveStatuses.attempt2 }
      : effectiveStatuses;

    module.classList.toggle(
      "module-passed",
      normalized.attempt1 === "passed" || normalized.attempt2 === "passed",
    );
    module.classList.toggle(
      "module-failed",
      !module.classList.contains("module-passed") &&
        (normalized.attempt1 === "failed" || normalized.attempt2 === "failed"),
    );
    module.querySelectorAll(".module-status-button").forEach((button) => {
      const selected =
        normalized[`attempt${button.dataset.attempt}`] ===
        button.dataset.moduleStatus;
      button.classList.toggle("active", selected);
    });

    const secondAttempt = module.querySelector('[data-attempt-row="2"]');
    if (secondAttempt) {
      secondAttempt.hidden = normalized.attempt1 === "passed";
    }
  },

  applyStoredStatuses() {
    document.querySelectorAll(".modul").forEach((module) => {
      const title = module.querySelector(".modul-titel")?.textContent;
      this.applyStatus(module, title ? this.getModuleStatuses(title) : null);
    });
    this.updateTotalKP();
  },
});

document.addEventListener("DOMContentLoaded", () => {
  window.StudienplanKPCounter.initialize();
});

if (
  document.readyState === "interactive" ||
  document.readyState === "complete"
) {
  setTimeout(() => window.StudienplanKPCounter.initialize(), 0);
}
