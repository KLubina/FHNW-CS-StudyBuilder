Object.assign(window.StudienplanWahlmodule, {
  initialize() {
    if (this._eventsBound) return;
    this._eventsBound = true;

    document.addEventListener("click", (event) => {
      const module = event.target.closest(".modul[data-wahlmodul-source]");
      if (!module) return;

      const source = module.getAttribute("data-wahlmodul-source");
      if (!source) return;

      event.preventDefault();
      event.stopPropagation();
      this.openWahlmodulDialog(
        source,
        module,
        module.getAttribute("data-wahlmodul-category"),
      );
    });

    document.addEventListener("change", (event) => {
      const select = event.target.closest("select");
      if (!select) return;

      if (select.matches("[data-action='assign-semester-inline']")) {
        this.handleInlineAssignment(select);
        return;
      }

      if (select.matches("[data-action='assign-project-semester']")) {
        this.updateProjectAssignment(
          select.getAttribute("data-project-name"),
          this.getSelectedSemester(select),
          this.getAssignmentSlot(select),
        );
        return;
      }

      if (select.matches("[data-action='assign-assessment-semester']")) {
        this.updateAssessmentAssignment(
          select.getAttribute("data-assessment-name"),
          this.getSelectedSemester(select),
          this.getAssignmentSlot(select),
        );
        return;
      }

      if (select.matches("[data-action='assign-semester-select']")) {
        this.handleAssignmentCardChange(select);
      }
    });

    document.addEventListener("click", (event) => {
      const removeButton = event.target.closest(
        "[data-action='remove-assignment']",
      );
      if (!removeButton || event.target.closest("a")) return;

      const card = removeButton.closest(".wahlmodul-assignment-card");
      if (!card) return;

      const source = card.getAttribute("data-wahlmodul-source");
      const category = card.getAttribute("data-wahlmodul-category") || "";
      const assignmentId = card.getAttribute("data-assignment-id");
      if (!this.findAssignment(source, category, assignmentId)) return;

      event.preventDefault();
      event.stopPropagation();
      this.removeAssignment(source, category, assignmentId);
    });
  },

  getSelectedSemester(select) {
    return select.value ? Number(select.value) : null;
  },

  getAssignmentSlot(element) {
    return element.getAttribute("data-assignment-slot") || "first";
  },

  handleInlineAssignment(select) {
    const semester = this.getSelectedSemester(select);
    const slot = this.getAssignmentSlot(select);
    const kind = select.getAttribute("data-assignment-kind");

    if (kind === "wahlmodul") {
      this.updateAssignmentSemester(
        select.getAttribute("data-wahlmodul-source") || "",
        select.getAttribute("data-wahlmodul-category") || "",
        select.getAttribute("data-assignment-id") || "",
        semester,
        slot,
      );
    } else if (kind === "project") {
      this.updateProjectAssignment(
        select.getAttribute("data-project-name") || "",
        semester,
        slot,
      );
    } else if (kind === "assessment") {
      this.updateAssessmentAssignment(
        select.getAttribute("data-assessment-name") || "",
        semester,
        slot,
      );
    }
  },

  handleAssignmentCardChange(select) {
    const card = select.closest(".wahlmodul-assignment-card");
    if (!card) return;

    this.updateAssignmentSemester(
      card.getAttribute("data-wahlmodul-source"),
      card.getAttribute("data-wahlmodul-category") || "",
      card.getAttribute("data-assignment-id"),
      this.getSelectedSemester(select),
      this.getAssignmentSlot(select),
    );
  },
});

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", () => {
    window.StudienplanWahlmodule.initialize();
  });
} else {
  window.StudienplanWahlmodule.initialize();
}
