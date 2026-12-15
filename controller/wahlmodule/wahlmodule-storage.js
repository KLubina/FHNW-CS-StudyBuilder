window.StudienplanWahlmodule = { loadedSources: {} };

Object.assign(window.StudienplanWahlmodule, {
  getCurrentStudiengang() {
    return window.APP_STUDIENGANG || "fhnw-cs-assessment";
  },

  getStorageKey(source, category = "") {
    return [
      "studienplan",
      this.getCurrentStudiengang(),
      "wahlmodule",
      source,
      category || "all",
    ]
      .map((part) => encodeURIComponent(String(part || "")))
      .join(":");
  },

  loadPersistedSelection(source, category = "") {
    try {
      const raw = window.localStorage.getItem(
        this.getStorageKey(source, category),
      );
      return raw ? this.normalizeAssignments(JSON.parse(raw)) : [];
    } catch (error) {
      return [];
    }
  },

  savePersistedSelection(source, category, selectedModules) {
    try {
      window.localStorage.setItem(
        this.getStorageKey(source, category),
        JSON.stringify(selectedModules),
      );
    } catch (error) {
      console.warn("Konnte Wahlmodule nicht lokal speichern:", error);
    }
  },

  getProjectStorageKey() {
    return [
      "studienplan",
      this.getCurrentStudiengang(),
      "projects",
      "assignments",
    ]
      .map((part) => encodeURIComponent(String(part || "")))
      .join(":");
  },

  loadPersistedProjectAssignments() {
    try {
      const raw = window.localStorage.getItem(this.getProjectStorageKey());
      if (!raw) return {};

      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object") return {};

      const normalized = {};
      Object.keys(parsed).forEach((projectName) => {
        normalized[projectName] = this.normalizeAssignmentPair(
          parsed[projectName],
        );
      });
      return normalized;
    } catch (error) {
      return {};
    }
  },

  savePersistedProjectAssignments(assignments) {
    try {
      window.localStorage.setItem(
        this.getProjectStorageKey(),
        JSON.stringify(assignments || {}),
      );
    } catch (error) {
      console.warn("Konnte Projektzuweisungen nicht speichern:", error);
    }
  },

  getAssessmentStorageKey() {
    return [
      "studienplan",
      this.getCurrentStudiengang(),
      "assessments",
      "assignments",
    ]
      .map((part) => encodeURIComponent(String(part || "")))
      .join(":");
  },

  loadPersistedAssessmentAssignments() {
    try {
      const raw = window.localStorage.getItem(this.getAssessmentStorageKey());
      if (!raw) return {};

      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object") return {};

      const normalized = {};
      Object.keys(parsed).forEach((name) => {
        normalized[name] = this.normalizeAssignmentPair(parsed[name]);
      });
      return normalized;
    } catch (error) {
      return {};
    }
  },

  savePersistedAssessmentAssignments(assignments) {
    try {
      window.localStorage.setItem(
        this.getAssessmentStorageKey(),
        JSON.stringify(assignments || {}),
      );
    } catch (error) {
      console.warn("Konnte Assessment-Zuweisungen nicht speichern:", error);
    }
  },

  getPersistedAssignments(source, category = "") {
    return this.normalizeAssignments(
      this.loadPersistedSelection(source, category),
    );
  },
});
