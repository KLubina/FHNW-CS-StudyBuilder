Object.assign(window.StudienplanWahlmodule, {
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
    return [
      module?.name,
      module?.ects,
      module?.standardcategory,
      module?.subcategory,
    ]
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
});
