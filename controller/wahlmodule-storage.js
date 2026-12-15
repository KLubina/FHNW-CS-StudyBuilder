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
      if (!raw) return [];

      const parsed = JSON.parse(raw);
      return this.normalizeAssignments(parsed);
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

  createAssignmentId() {
    if (window.crypto?.randomUUID) {
      return window.crypto.randomUUID();
    }

    return `assignment-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  },

  normalizeSemester(semester) {
    const numberValue = Number(semester);
    if (!Number.isInteger(numberValue) || numberValue < 1 || numberValue > 12) {
      return null;
    }

    return numberValue;
  },

  normalizeAssignmentPair(value) {
    const isObject = value && typeof value === "object";
    return {
      first: this.normalizeSemester(
        isObject ? (value.first ?? value.semester) : value,
      ),
      second: this.normalizeSemester(
        isObject ? (value.second ?? value.semester2) : null,
      ),
    };
  },

  getModuleIdentity(module) {
    const identityParts = [
      module?.name,
      module?.ects,
      module?.standardcategory,
      module?.subcategory,
    ];

    return identityParts
      .map((part) =>
        String(part ?? "")
          .trim()
          .toLowerCase(),
      )
      .join("|");
  },

  normalizeAssignment(entry) {
    if (!entry) return null;

    const module = entry.module || entry;
    if (!module || !module.name) return null;

    return {
      id: entry.id || this.createAssignmentId(),
      semester: this.normalizeSemester(entry.semester),
      semester2: this.normalizeSemester(entry.semester2 ?? entry.second),
      module: { ...module },
    };
  },

  normalizeAssignments(entries) {
    if (!Array.isArray(entries)) return [];

    return entries
      .map((entry) => this.normalizeAssignment(entry))
      .filter(Boolean);
  },

  mergeAssignments(existingAssignments, selectedModules) {
    const existingMap = new Map(
      existingAssignments.map((assignment) => [
        this.getModuleIdentity(assignment.module),
        assignment,
      ]),
    );

    return selectedModules
      .map((moduleEntry) => {
        const module = moduleEntry?.module || moduleEntry;
        if (!module) return null;

        const existingAssignment = existingMap.get(
          this.getModuleIdentity(module),
        );

        return {
          id:
            moduleEntry?.id ||
            existingAssignment?.id ||
            this.createAssignmentId(),
          semester: this.normalizeSemester(
            moduleEntry?.semester ?? existingAssignment?.semester,
          ),
          semester2: this.normalizeSemester(
            moduleEntry?.semester2 ??
              moduleEntry?.second ??
              existingAssignment?.semester2,
          ),
          module: { ...module },
        };
      })
      .filter(Boolean);
  },

  getPersistedAssignments(source, category = "") {
    return this.normalizeAssignments(
      this.loadPersistedSelection(source, category),
    );
  },


});
