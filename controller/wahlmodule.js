Object.assign(window.StudienplanWahlmodule, {
  getProjectModules() {
    return (
      window.FHNWCSAssessmentProjectModules ||
      window.StudiengangProjectModules ||
      []
    );
  },

  updateProjectAssignment(projectName, semester, slot = "first") {
    const assignments = this.loadPersistedProjectAssignments();
    const assignment = this.normalizeAssignmentPair(assignments[projectName]);
    assignment[slot] = this.normalizeSemester(semester);
    assignments[projectName] = assignment;
    this.savePersistedProjectAssignments(assignments);
    this.refreshWahlmoduleViews();
  },

  getAssessmentModules() {
    return (
      window.FHNWCSAssessmentAssessmentModules ||
      window.StudiengangAssessmentModules ||
      (Array.isArray(window.StudiengangModules)
        ? window.StudiengangModules.filter((m) => m && m.isAssessment)
        : [])
    );
  },

  updateAssessmentAssignment(assessmentName, semester, slot = "first") {
    const assignments = this.loadPersistedAssessmentAssignments();
    const assignment = this.normalizeAssignmentPair(assignments[assessmentName]);
    assignment[slot] = this.normalizeSemester(semester);
    assignments[assessmentName] = assignment;
    this.savePersistedAssessmentAssignments(assignments);
    this.refreshWahlmoduleViews();
  },

  findAssignment(source, category, assignmentId) {
    const assignments = this.getPersistedAssignments(source, category);
    return (
      assignments.find((assignment) => assignment.id === assignmentId) || null
    );
  },

  updateAssignmentSemester(
    source,
    category,
    assignmentId,
    semester,
    slot = "first",
  ) {
    const assignments = this.getPersistedAssignments(source, category);
    const updatedAssignments = assignments.map((assignment) =>
      assignment.id === assignmentId
        ? {
            ...assignment,
            [slot === "second" ? "semester2" : "semester"]:
              this.normalizeSemester(semester),
          }
        : assignment,
    );

    this.savePersistedSelection(source, category, updatedAssignments);
    this.refreshWahlmoduleViews();
  },

  removeAssignment(source, category, assignmentId) {
    const assignments = this.getPersistedAssignments(source, category);
    const updatedAssignments = assignments.filter(
      (assignment) => assignment.id !== assignmentId,
    );

    this.savePersistedSelection(source, category, updatedAssignments);
    this.refreshWahlmoduleViews();
  },

  restorePersistedSelections() {
    this.refreshWahlmoduleViews();
  },

  initialize() {
    // Klick-Listener für Platzhalter-Module
    document.addEventListener("click", (e) => {
      const modul = e.target.closest(".modul[data-wahlmodul-source]");
      if (!modul) return;

      const source = modul.getAttribute("data-wahlmodul-source");
      const category = modul.getAttribute("data-wahlmodul-category");
      if (source) {
        e.preventDefault();
        e.stopPropagation();
        window.StudienplanWahlmodule.openWahlmodulDialog(
          source,
          modul,
          category,
        );
      }
    });

    document.addEventListener("change", (e) => {
      const inlineAssignSelect = e.target.closest(
        "select[data-action='assign-semester-inline']",
      );
      if (inlineAssignSelect) {
        const assignmentKind = inlineAssignSelect.getAttribute(
          "data-assignment-kind",
        );
        const selectedValue = inlineAssignSelect.value;
        const semester = selectedValue ? Number(selectedValue) : null;

        if (assignmentKind === "wahlmodul") {
          const source =
            inlineAssignSelect.getAttribute("data-wahlmodul-source") || "";
          const category =
            inlineAssignSelect.getAttribute("data-wahlmodul-category") || "";
          const assignmentId =
            inlineAssignSelect.getAttribute("data-assignment-id") || "";
          const slot =
            inlineAssignSelect.getAttribute("data-assignment-slot") || "first";
          this.updateAssignmentSemester(
            source,
            category,
            assignmentId,
            semester,
            slot,
          );
          return;
        }

        if (assignmentKind === "project") {
          const projectName =
            inlineAssignSelect.getAttribute("data-project-name") || "";
          const slot =
            inlineAssignSelect.getAttribute("data-assignment-slot") || "first";
          this.updateProjectAssignment(projectName, semester, slot);
          return;
        }

        if (assignmentKind === "assessment") {
          const assessmentName =
            inlineAssignSelect.getAttribute("data-assessment-name") || "";
          const slot =
            inlineAssignSelect.getAttribute("data-assignment-slot") || "first";
          this.updateAssessmentAssignment(assessmentName, semester, slot);
          return;
        }
      }

      const projectAssignSelect = e.target.closest(
        "select[data-action='assign-project-semester']",
      );
      if (projectAssignSelect) {
        const projectName =
          projectAssignSelect.getAttribute("data-project-name");
        const selectedValue = projectAssignSelect.value;
        const semester = selectedValue ? Number(selectedValue) : null;
        const slot = projectAssignSelect.getAttribute("data-assignment-slot") || "first";
        this.updateProjectAssignment(projectName, semester, slot);
        return;
      }

      const assessmentAssignSelect = e.target.closest(
        "select[data-action='assign-assessment-semester']",
      );
      if (assessmentAssignSelect) {
        const assessmentName = assessmentAssignSelect.getAttribute(
          "data-assessment-name",
        );
        const selectedValue = assessmentAssignSelect.value;
        const semester = selectedValue ? Number(selectedValue) : null;
        const slot =
          assessmentAssignSelect.getAttribute("data-assignment-slot") || "first";
        this.updateAssessmentAssignment(assessmentName, semester, slot);
        return;
      }

      const assignSelect = e.target.closest(
        "select[data-action='assign-semester-select']",
      );
      if (!assignSelect) return;

      const assignmentCard = assignSelect.closest(".wahlmodul-assignment-card");
      if (!assignmentCard) return;

      const source = assignmentCard.getAttribute("data-wahlmodul-source");
      const category =
        assignmentCard.getAttribute("data-wahlmodul-category") || "";
      const assignmentId = assignmentCard.getAttribute("data-assignment-id");
      const selectedValue = assignSelect.value;
      const semester = selectedValue ? Number(selectedValue) : null;
      const slot = assignSelect.getAttribute("data-assignment-slot") || "first";
      this.updateAssignmentSemester(
        source,
        category,
        assignmentId,
        semester,
        slot,
      );
    });

    document.addEventListener("click", (e) => {
      const removeButton = e.target.closest(
        "[data-action='remove-assignment']",
      );
      const assignmentCard = e.target.closest(".wahlmodul-assignment-card");

      if (!assignmentCard) return;
      if (e.target.closest("a")) return;

      const source = assignmentCard.getAttribute("data-wahlmodul-source");
      const category =
        assignmentCard.getAttribute("data-wahlmodul-category") || "";
      const assignmentId = assignmentCard.getAttribute("data-assignment-id");
      const assignment = this.findAssignment(source, category, assignmentId);

      if (!assignment) return;

      if (removeButton) {
        e.preventDefault();
        e.stopPropagation();
        this.removeAssignment(source, category, assignmentId);
        return;
      }
    });

  },

});

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", () => {
    window.StudienplanWahlmodule.initialize();
  });
} else {
  window.StudienplanWahlmodule.initialize();
}
