window.StudienplanTemplateFormat = {
  toPortableTemplate(template) {
    return {
      name: template.name,
      semesters: this.toPortableSemesters(template.snapshot),
    };
  },

  toPortableSemesters(snapshot = {}) {
    const storage = window.StudienplanTemplateStorage;
    const prefix = storage.getStatePrefix();
    const projectKey = `${prefix}projects:assignments`;
    const assessmentKey = `${prefix}assessments:assignments`;
    const wahlmodulePrefix = `${prefix}wahlmodule:`;
    const moduleStatusKey = storage.getModuleStatusStorageKey();
    const moduleStatuses = this.asObject(
      this.parseSnapshotValue(snapshot, moduleStatusKey, {}),
      "module status",
    );
    const semesters = new Map();
    const getSemester = (number) => {
      if (!semesters.has(number)) semesters.set(number, { semester: number });
      return semesters.get(number);
    };
    const addAssignments = (field, assignments) => {
      this.toNamedAssignments(assignments).forEach((assignment) => {
        const semester = assignment.semester ?? assignment.semester2;
        const portable = { name: assignment.name };
        if (assignment.semester2 !== undefined) {
          portable.semester2 = assignment.semester2;
        }
        Object.assign(
          portable,
          this.toPortableAttemptStatuses(assignment.name, moduleStatuses),
        );

        const group = getSemester(semester);
        group[field] ||= [];
        group[field].push(portable);
      });
    };

    addAssignments(
      "projects",
      this.parseSnapshotValue(snapshot, projectKey, {}),
    );
    addAssignments(
      "assessments",
      this.parseSnapshotValue(snapshot, assessmentKey, {}),
    );

    const ignoredKeys = new Set([
      `${prefix}color-mode`,
      moduleStatusKey,
      projectKey,
      assessmentKey,
    ]);

    Object.entries(snapshot).forEach(([key, value]) => {
      if (!key.startsWith(wahlmodulePrefix)) return;

      const [encodedSource, encodedCategory] = key
        .slice(wahlmodulePrefix.length)
        .split(":");
      if (!encodedSource || !encodedCategory) {
        throw new Error(`Ungültiger Wahlmodul-Speicherschlüssel: ${key}`);
      }

      const assignments = this.parseJsonValue(value, []);
      if (!Array.isArray(assignments)) {
        throw new Error(`Ungültige Wahlmodul-Zuweisungen: ${key}`);
      }

      const source = decodeURIComponent(encodedSource);
      const decodedCategory = decodeURIComponent(encodedCategory);
      const category = decodedCategory === "all" ? "" : decodedCategory;
      assignments.forEach((assignment) => {
        if (!assignment?.module || typeof assignment.module !== "object") {
          throw new Error(`Ungültiges Modul in ${key}`);
        }

        const semester = this.normalizeSemester(assignment.semester);
        const semester2 = this.normalizeSemester(assignment.semester2);
        if (semester === null && semester2 === null) return;

        const group = getSemester(semester ?? semester2);
        group.wahlmodule ||= [];
        let portableGroup = group.wahlmodule.find(
          (entry) => entry.source === source && entry.category === category,
        );
        if (!portableGroup) {
          portableGroup = { source, category, modules: [] };
          group.wahlmodule.push(portableGroup);
        }

        const module = { ...assignment.module };
        delete module.id;
        delete module.semester;
        delete module.semester2;
        delete module.second;
        if (semester2 !== null) module.semester2 = semester2;
        Object.assign(
          module,
          this.toPortableAttemptStatuses(module.name, moduleStatuses),
        );
        portableGroup.modules.push(module);
      });
      ignoredKeys.add(key);
    });

    const unknownKey = Object.keys(snapshot).find(
      (key) => !ignoredKeys.has(key),
    );
    if (unknownKey) {
      throw new Error(`Unbekannter Studienplan-Zustand: ${unknownKey}`);
    }

    return [...semesters.values()]
      .sort((left, right) => left.semester - right.semester)
      .map((group) => {
        group.wahlmodule?.sort(
          (left, right) =>
            left.source.localeCompare(right.source) ||
            left.category.localeCompare(right.category, "de"),
        );
        return group;
      });
  },

  toSnapshot(semesters) {
    if (!Array.isArray(semesters)) {
      throw new Error("Das Feld 'semesters' muss eine Liste sein.");
    }

    const storage = window.StudienplanTemplateStorage;
    const prefix = storage.getStatePrefix();
    const projectAssignments = {};
    const assessmentAssignments = {};
    const wahlmoduleAssignments = new Map();
    const moduleStatuses = {};
    const seenSemesters = new Set();

    semesters.forEach((group) => {
      const semester = this.normalizeSemester(group?.semester);
      if (semester === null) {
        throw new Error("Jede Semestergruppe braucht eine Semesterzahl von 1 bis 12.");
      }
      if (seenSemesters.has(semester)) {
        throw new Error(`Semester ${semester} ist mehrfach vorhanden.`);
      }
      seenSemesters.add(semester);

      this.addImportedAssignments(
        projectAssignments,
        group.projects,
        "projects",
        semester,
        moduleStatuses,
      );
      this.addImportedAssignments(
        assessmentAssignments,
        group.assessments,
        "assessments",
        semester,
        moduleStatuses,
      );

      if (group.wahlmodule === undefined) return;
      if (!Array.isArray(group.wahlmodule)) {
        throw new Error(`Die Wahlmodule in Semester ${semester} müssen eine Liste sein.`);
      }

      group.wahlmodule.forEach((portableGroup) => {
        const source = String(portableGroup?.source || "").trim();
        const category = String(portableGroup?.category || "").trim();
        if (!source || !Array.isArray(portableGroup.modules)) {
          throw new Error("Jede Wahlmodul-Gruppe braucht source und modules.");
        }

        const key = `${prefix}wahlmodule:${encodeURIComponent(source)}:${encodeURIComponent(category || "all")}`;
        if (!wahlmoduleAssignments.has(key)) wahlmoduleAssignments.set(key, []);

        portableGroup.modules.forEach((entry) => {
          if (!entry || typeof entry !== "object" || Array.isArray(entry)) {
            throw new Error(`Ungültiges Modul in ${source} / ${category}.`);
          }

          const module = { ...entry };
          const semester2 = this.normalizeSemester(module.semester2);
          const moduleName = String(module.name || "").trim();
          this.addImportedAttemptStatuses(
            moduleStatuses,
            entry,
            moduleName,
          );
          delete module.semester;
          delete module.semester2;
          delete module.second;
          delete module.attempt1;
          delete module.attempt2;
          if (!module.name) {
            throw new Error(`Ein Modul in ${source} / ${category} hat keinen Namen.`);
          }

          wahlmoduleAssignments.get(key).push({
            id: window.StudienplanWahlmodule.createAssignmentId(),
            semester: semester2 === semester ? null : semester,
            semester2,
            module,
          });
        });
      });
    });

    const snapshot = {
      [`${prefix}projects:assignments`]: JSON.stringify(projectAssignments),
      [`${prefix}assessments:assignments`]: JSON.stringify(assessmentAssignments),
    };
    wahlmoduleAssignments.forEach((assignments, key) => {
      snapshot[key] = JSON.stringify(assignments);
    });
    if (Object.keys(moduleStatuses).length > 0) {
      snapshot[storage.getModuleStatusStorageKey()] =
        JSON.stringify(moduleStatuses);
    }
    return snapshot;
  },

  addImportedAssignments(target, assignments, fieldName, semester, moduleStatuses) {
    if (assignments === undefined) return;
    if (!Array.isArray(assignments)) {
      throw new Error(`Das Feld '${fieldName}' in Semester ${semester} muss eine Liste sein.`);
    }

    assignments.forEach((assignment) => {
      const name = String(assignment?.name || "").trim();
      if (!name) {
        throw new Error(`Ein Eintrag in '${fieldName}' hat keinen Namen.`);
      }
      if (Object.prototype.hasOwnProperty.call(target, name)) {
        throw new Error(`Doppelter Eintrag in '${fieldName}': ${name}`);
      }

      const semester2 = this.normalizeSemester(assignment.semester2);
      target[name] = {
        first: semester2 === semester ? null : semester,
        second: semester2,
      };
      this.addImportedAttemptStatuses(moduleStatuses, assignment, name);
    });
  },

  toPortableAttemptStatuses(moduleName, moduleStatuses) {
    let statuses = moduleStatuses[moduleName];
    if (statuses === undefined || statuses === null) return {};
    if (typeof statuses === "string") statuses = { attempt1: statuses };
    if (typeof statuses !== "object" || Array.isArray(statuses)) {
      throw new Error(`Ungültiger Prüfungsstatus für '${moduleName}'.`);
    }

    const portable = {};
    ["attempt1", "attempt2"].forEach((attempt) => {
      const status = this.normalizeAttemptStatus(statuses[attempt]);
      if (status !== null) portable[attempt] = status;
    });
    return portable;
  },

  addImportedAttemptStatuses(target, entry, moduleName) {
    const statuses = {};
    ["attempt1", "attempt2"].forEach((attempt) => {
      const status = this.normalizeAttemptStatus(entry[attempt]);
      if (status !== null) statuses[attempt] = status;
    });
    if (Object.keys(statuses).length === 0) return;

    const existing = target[moduleName] || {};
    Object.entries(statuses).forEach(([attempt, status]) => {
      if (existing[attempt] && existing[attempt] !== status) {
        throw new Error(`Widersprüchlicher ${attempt}-Status für '${moduleName}'.`);
      }
      existing[attempt] = status;
    });
    target[moduleName] = existing;
  },

  normalizeAttemptStatus(status) {
    if (status === undefined || status === null || status === "") return null;
    if (status === "passed" || status === "failed") return status;
    throw new Error(`Ungültiger Prüfungsstatus: ${status}`);
  },

  parseSnapshotValue(snapshot, key, fallback) {
    return Object.prototype.hasOwnProperty.call(snapshot, key)
      ? this.parseJsonValue(snapshot[key], fallback)
      : fallback;
  },

  parseJsonValue(value, fallback) {
    if (value == null || value === "") return fallback;
    return typeof value === "string" ? JSON.parse(value) : value;
  },

  toNamedAssignments(assignments) {
    return Object.entries(this.asObject(assignments, "assignments")).flatMap(
      ([name, value]) => {
        const pair =
          value && typeof value === "object"
            ? value
            : { first: value };
        const semester = this.normalizeSemester(pair.first ?? pair.semester);
        const semester2 = this.normalizeSemester(pair.second ?? pair.semester2);
        if (semester === null && semester2 === null) return [];

        const assignment = { name };
        if (semester !== null) assignment.semester = semester;
        if (semester2 !== null) assignment.semester2 = semester2;
        return [assignment];
      },
    );
  },

  asObject(value, fieldName) {
    if (!value || typeof value !== "object" || Array.isArray(value)) {
      throw new Error(`Das Feld '${fieldName}' muss ein Objekt sein.`);
    }
    return value;
  },

  normalizeSemester(value) {
    const semester = Number(value);
    return Number.isInteger(semester) && semester >= 1 && semester <= 12
      ? semester
      : null;
  },
};
