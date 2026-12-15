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
});
