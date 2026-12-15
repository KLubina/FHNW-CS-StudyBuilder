Object.assign(window.StudienplanWahlmodule, {
  renderProjectAssignmentCard(module, assignment) {
    const assignmentPair = this.normalizeAssignmentPair(assignment);
    const moduleForRender = {
      ...module,
      standardcategory: this.resolveCategoryClass(module.standardcategory),
    };
    const moduleHTML = window.StudienplanModule.renderModule(moduleForRender, {
      secondAttemptEnabled: assignmentPair.second != null,
    });

    return `
      <div class="projekt-assignment-card" data-project-name="${this.escapeHtml(module.name)}">
        ${moduleHTML}
        <div class="projekt-assignment-actions">
          ${this.renderAssignmentSelectors("project", "assign-project-semester", "data-project-name", module.name, assignmentPair)}
        </div>
      </div>
    `;
  },

  refreshProjectAssignmentsPanel() {
    const projectRow = document.querySelector(".projekte-module-row");
    if (!projectRow) return;

    const projectModules = this.getProjectModules();
    if (!Array.isArray(projectModules) || projectModules.length === 0) {
      projectRow.innerHTML = "";
      return;
    }

    const projectAssignments = this.loadPersistedProjectAssignments();
    projectRow.innerHTML = projectModules
      .map((module) =>
        this.renderProjectAssignmentCard(
          module,
          projectAssignments[module.name],
        ),
      )
      .join("");
  },

  renderAssessmentAssignmentCard(module, assignment) {
    const assignmentPair = this.normalizeAssignmentPair(assignment);
    const moduleForRender = {
      ...module,
      standardcategory: this.resolveCategoryClass(module.standardcategory),
    };
    const moduleHTML = window.StudienplanModule.renderModule(moduleForRender, {
      secondAttemptEnabled: assignmentPair.second != null,
    });

    return `
      <div class="assessment-assignment-card" data-assessment-name="${this.escapeHtml(module.name)}">
        ${moduleHTML}
        <div class="assessment-assignment-actions">
          ${this.renderAssignmentSelectors("assessment", "assign-assessment-semester", "data-assessment-name", module.name, assignmentPair)}
        </div>
      </div>
    `;
  },

  refreshAssessmentAssignmentsPanel() {
    const assessmentRow = document.querySelector(".assessments-module-row");
    if (!assessmentRow) return;

    const assessmentModules = this.getAssessmentModules();
    if (!Array.isArray(assessmentModules) || assessmentModules.length === 0) {
      assessmentRow.innerHTML = "";
      return;
    }

    const assessmentAssignments = this.loadPersistedAssessmentAssignments();
    assessmentRow.innerHTML = assessmentModules
      .map((module) =>
        this.renderAssessmentAssignmentCard(
          module,
          assessmentAssignments[module.name],
        ),
      )
      .join("");
  },

  renderAssignmentSelectors(
    prefix,
    action,
    nameAttribute,
    moduleName,
    assignment,
  ) {
    const pair = this.normalizeAssignmentPair(assignment);
    const escapedName = this.escapeHtml(moduleName);
    const selectors = [
      { slot: "first", label: "1. Zuteilung", value: pair.first },
      { slot: "second", label: "2. Zuteilung (optional)", value: pair.second },
    ];

    return selectors
      .map(({ slot, label, value }) => {
        const selectId = `${prefix}-semester-${slot}-${escapedName}`;
        const semesterOptions = Array.from({ length: 12 }, (_, index) => {
          const semesterNumber = index + 1;
          const selectedAttr = value === semesterNumber ? "selected" : "";
          return `<option value="${semesterNumber}" ${selectedAttr}>Semester ${semesterNumber}</option>`;
        }).join("");

        return `
          <div class="${prefix}-semester-select-wrapper">
            <select
              id="${selectId}"
              class="${prefix}-semester-select"
              data-action="${action}"
              data-assignment-slot="${slot}"
              ${nameAttribute}="${escapedName}"
              aria-label="${this.escapeHtml(label)}"
              title="${this.escapeHtml(label)}"
            >
              <option value="">Nicht zugewiesen</option>
              ${semesterOptions}
            </select>
          </div>
        `;
      })
      .join("");
  },

  renderSelectedModulesPanel(placeholderElement, assignments) {
    const source = placeholderElement.getAttribute("data-wahlmodul-source");
    const category =
      placeholderElement.getAttribute("data-wahlmodul-category") || "";
    let selectedContainer = placeholderElement.nextElementSibling;
    if (
      !selectedContainer ||
      !selectedContainer.classList.contains("wahlmodul-selected-container")
    ) {
      selectedContainer = document.createElement("div");
      selectedContainer.className = "wahlmodul-selected-container";
      placeholderElement.parentElement.insertBefore(
        selectedContainer,
        placeholderElement.nextElementSibling,
      );
    }

    selectedContainer.innerHTML = "";

    if (assignments.length === 0) {
      selectedContainer.innerHTML = `
        <div class="wahlmodul-selected-empty">
          Noch keine Wahlmodule ausgewählt.
        </div>
      `;
      return;
    }

    assignments.forEach((assignment) => {
      const card = this.renderAssignmentCard(
        assignment,
        "selection",
        source,
        category,
      );
      const tempDiv = document.createElement("div");
      tempDiv.innerHTML = card;
      const moduleElement = tempDiv.querySelector(".modul");
      if (moduleElement) {
        moduleElement.classList.add("module-kp-exempt");
      }
      selectedContainer.appendChild(tempDiv.firstElementChild);
    });
  },

  renderAssignmentCard(
    assignment,
    mode = "selection",
    source = "",
    category = "",
  ) {
    const moduleForRender = {
      ...assignment.module,
      standardcategory: this.resolveCategoryClass(
        assignment.module.standardcategory,
      ),
    };
    const renderSemesterSelect = (slot, value) => {
      const selectId = `semester-select-${assignment.id}-${slot}`;
      const semesterOptions = Array.from({ length: 12 }, (_, index) => {
        const semesterNumber = index + 1;
        const selectedAttr = value === semesterNumber ? "selected" : "";
        return `<option value="${semesterNumber}" ${selectedAttr}>Semester ${semesterNumber}</option>`;
      }).join("");

      return `
        <div class="wahlmodul-semester-select-wrapper">
          <select
            id="${selectId}"
            class="wahlmodul-semester-select"
            data-action="assign-semester-select"
            data-assignment-slot="${slot}"
            aria-label="${slot === "second" ? "Wiederholung" : "Erste Zuteilung"}"
            title="${slot === "second" ? "Wiederholung (optional)" : "Erste Zuteilung"}"
          >
            <option value="">Nicht zugewiesen</option>
            ${semesterOptions}
          </select>
        </div>
      `;
    };

    const moduleHTML = window.StudienplanModule.renderModule(moduleForRender, {
      secondAttemptEnabled: assignment.semester2 != null,
    });

    return `
      <div class="wahlmodul-assignment-card ${mode === "plan" ? "is-plan-card" : "is-selection-card"}" data-assignment-id="${this.escapeHtml(assignment.id)}" data-assignment-semester="${assignment.semester == null ? "" : assignment.semester}" data-wahlmodul-source="${this.escapeHtml(source)}" data-wahlmodul-category="${this.escapeHtml(category)}">
        ${moduleHTML}
        <div class="wahlmodul-assignment-actions">
          ${renderSemesterSelect("first", assignment.semester)}
          ${renderSemesterSelect("second", assignment.semester2)}
          <div class="wahlmodul-assignment-buttons">
            <button type="button" class="wahlmodul-assignment-button is-secondary" data-action="remove-assignment">Entfernen</button>
          </div>
        </div>
      </div>
    `;
  },

  refreshWahlmoduleViews() {
    const placeholders = document.querySelectorAll(
      ".modul[data-wahlmodul-source]",
    );

    placeholders.forEach((placeholderElement) => {
      const source = placeholderElement.getAttribute("data-wahlmodul-source");
      const category =
        placeholderElement.getAttribute("data-wahlmodul-category") || "";
      const assignments = this.getPersistedAssignments(source, category);

      placeholderElement.dataset.selectedModules = JSON.stringify(assignments);
      this.renderSelectedModulesPanel(placeholderElement, assignments);
    });

    this.refreshAssessmentAssignmentsPanel();
    this.refreshProjectAssignmentsPanel();

    this.renderStudyPlanAssignments();
    this.syncPlanVisibility();

    if (window.StudienplanKPCounter) {
      window.StudienplanKPCounter.updateCounter();
    }
  },

  syncPlanVisibility() {
    const yearElements = document.querySelectorAll(".jahr");

    yearElements.forEach((yearElement) => {
      const semesterElements = yearElement.querySelectorAll(".semester");

      semesterElements.forEach((semesterElement) => {
        const moduleContainer =
          semesterElement.querySelector(".module-container");
        const hasModules = !!moduleContainer?.querySelector(".modul");
        semesterElement.classList.toggle("is-empty-semester", !hasModules);
      });

      const hasVisibleSemester = Array.from(semesterElements).some(
        (semesterElement) =>
          !semesterElement.classList.contains("is-empty-semester"),
      );
      yearElement.classList.toggle("is-empty-year", !hasVisibleSemester);
    });
  },

  appendAssignedModule(module, semester, meta, container) {
    const normalizedSemester = this.normalizeSemester(semester);
    if (!normalizedSemester || !container) return;

    const moduleForRender = {
      ...module,
      standardcategory: this.resolveCategoryClass(module.standardcategory),
    };
    const moduleHTML = window.StudienplanModule.renderModule(moduleForRender);
    const tempDiv = document.createElement("div");
    tempDiv.innerHTML = moduleHTML;
    const moduleElement = tempDiv.firstElementChild;
    if (!moduleElement) return;

    moduleElement.classList.add(
      "studyplan-assigned-module",
      ...(meta.classNames || []),
    );
    this.attachStudyPlanInlineAssignmentControl(moduleElement, {
      ...meta,
      semester: normalizedSemester,
    });
    const secondAttemptEnabled =
      meta.assignmentSlot === "second" ||
      (meta.assignmentKind === "wahlmodul"
        ? this.findAssignment(meta.source, meta.category, meta.assignmentId)
            ?.semester2 != null
        : meta.assignmentKind === "project"
          ? this.loadPersistedProjectAssignments()[meta.projectName]?.second !=
            null
          : meta.assignmentKind === "assessment"
            ? this.loadPersistedAssessmentAssignments()[meta.assessmentName]
                ?.second != null
            : false);
    moduleElement
      .querySelectorAll('[data-attempt="2"]')
      .forEach((button) => {
        button.disabled = !secondAttemptEnabled;
      });
    container.appendChild(moduleElement);
  },

  renderStudyPlanAssignments() {
    document
      .querySelectorAll(".module-container .studyplan-assigned-module")
      .forEach((moduleElement) => moduleElement.remove());

    const placeholders = document.querySelectorAll(
      ".modul[data-wahlmodul-source]",
    );

    placeholders.forEach((placeholderElement) => {
      const source = placeholderElement.getAttribute("data-wahlmodul-source");
      const category =
        placeholderElement.getAttribute("data-wahlmodul-category") || "";
      const assignments = this.getPersistedAssignments(source, category);

      assignments.forEach((assignment) => {
        [
          { semester: assignment.semester, slot: "first" },
          { semester: assignment.semester2, slot: "second" },
        ].forEach(({ semester, slot }) => {
          if (!semester) return;
          const year = Math.ceil(semester / 2);
          const semesterInYear = semester % 2 === 1 ? 1 : 2;
          const semesterContainer = document.querySelector(
            `.semester[data-year="${year}"][data-semester="${semesterInYear}"] .module-container`,
          );

          this.appendAssignedModule(
            assignment.module,
            semester,
            {
              assignmentKind: "wahlmodul",
              source,
              category,
              assignmentId: assignment.id,
              assignmentSlot: slot,
              classNames: [],
            },
            semesterContainer,
          );
        });
      });
    });

    const projectAssignments = this.loadPersistedProjectAssignments();
    this.getProjectModules().forEach((projectModule) => {
      const assignment = this.normalizeAssignmentPair(
        projectAssignments[projectModule.name],
      );
      [
        { semester: assignment.first, slot: "first" },
        { semester: assignment.second, slot: "second" },
      ].forEach(({ semester, slot }) => {
        const year = Math.ceil(semester / 2);
        const semesterInYear = semester % 2 === 1 ? 1 : 2;
        const semesterContainer = document.querySelector(
          `.semester[data-year="${year}"][data-semester="${semesterInYear}"] .module-container`,
        );
        this.appendAssignedModule(
          projectModule,
          semester,
          {
            assignmentKind: "project",
            projectName: projectModule.name,
            assignmentSlot: slot,
            classNames: ["project-assigned-module"],
          },
          semesterContainer,
        );
      });
    });

    // Assessment-Module einfügen (falls zugewiesen)
    const assessmentAssignments = this.loadPersistedAssessmentAssignments();
    this.getAssessmentModules().forEach((assessmentModule) => {
      const assignment = this.normalizeAssignmentPair(
        assessmentAssignments[assessmentModule.name],
      );
      [
        { semester: assignment.first, slot: "first" },
        { semester: assignment.second, slot: "second" },
      ].forEach(({ semester, slot }) => {
        const year = Math.ceil(semester / 2);
        const semesterInYear = semester % 2 === 1 ? 1 : 2;
        const semesterContainer = document.querySelector(
          `.semester[data-year="${year}"][data-semester="${semesterInYear}"] .module-container`,
        );
        this.appendAssignedModule(
          assessmentModule,
          semester,
          {
            assignmentKind: "assessment",
            assessmentName: assessmentModule.name,
            assignmentSlot: slot,
            classNames: ["assessment-assigned-module"],
          },
          semesterContainer,
        );
      });
    });
  },

  renderSemesterOptionElements(selectedSemester) {
    return Array.from({ length: 12 }, (_, index) => {
      const semesterNumber = index + 1;
      const selectedAttr =
        selectedSemester === semesterNumber ? "selected" : "";
      return `<option value="${semesterNumber}" ${selectedAttr}>S${semesterNumber}</option>`;
    }).join("");
  },

  attachStudyPlanInlineAssignmentControl(moduleElement, assignmentMeta) {
    if (!moduleElement || !assignmentMeta) return;

    const semester = this.normalizeSemester(assignmentMeta.semester);
    if (!semester) return;

    const assignmentKind = String(assignmentMeta.assignmentKind || "");
    if (!assignmentKind) return;

    const source = this.escapeHtml(assignmentMeta.source || "");
    const category = this.escapeHtml(assignmentMeta.category || "");
    const assignmentId = this.escapeHtml(assignmentMeta.assignmentId || "");
    const assignmentSlot = this.escapeHtml(
      assignmentMeta.assignmentSlot || "first",
    );
    const projectName = this.escapeHtml(assignmentMeta.projectName || "");
    const assessmentName = this.escapeHtml(assignmentMeta.assessmentName || "");
    const hasSecondAssignment = ["wahlmodul", "project", "assessment"].includes(
      assignmentKind,
    );
    const assignmentPair = hasSecondAssignment
      ? this.normalizeAssignmentPair(
          assignmentKind === "wahlmodul"
            ? this.findAssignment(
                assignmentMeta.source,
                assignmentMeta.category,
                assignmentMeta.assignmentId,
              )
            : assignmentKind === "project"
              ? this.loadPersistedProjectAssignments()[
                  assignmentMeta.projectName
                ]
              : this.loadPersistedAssessmentAssignments()[
                  assignmentMeta.assessmentName
                ],
        )
      : { first: semester, second: null };
    if (hasSecondAssignment && assignmentKind === "wahlmodul") {
      assignmentPair.first = this.normalizeSemester(
        assignmentPair.first ?? semester,
      );
    }
    const assignmentNameAttribute =
      assignmentKind === "project"
        ? `data-project-name="${projectName}"`
        : `data-assessment-name="${assessmentName}"`;
    const inlineAssignmentControls = [
      { slot: "first", value: assignmentPair.first },
      ...(hasSecondAssignment
        ? [
            {
              slot: "second",
              value: assignmentPair.second,
            },
          ]
        : []),
    ]
      .map(
        ({ slot, value }) => `
          <label class="studyplan-inline-assignment-label" title="${slot === "second" ? "Wiederholung (optional)" : "Erste Zuteilung"}">
            <select
              class="studyplan-inline-assignment-select"
              data-action="assign-semester-inline"
              data-assignment-kind="${assignmentKind}"
              data-wahlmodul-source="${source}"
              data-wahlmodul-category="${category}"
              data-assignment-id="${assignmentId}"
              data-assignment-slot="${slot}"
              ${assignmentNameAttribute}
            >
              <option value="">-</option>
              ${this.renderSemesterOptionElements(value)}
            </select>
          </label>
        `,
      )
      .join("");

    const control = document.createElement("div");
    control.className = "studyplan-inline-assignment-control";
    control.innerHTML = inlineAssignmentControls;

    const attemptRows = moduleElement.querySelectorAll(".module-attempt");
    const assignmentLabels = control.querySelectorAll(
      ".studyplan-inline-assignment-label",
    );
    assignmentLabels.forEach((label, index) => {
      attemptRows[index]?.prepend(label);
    });
  },


});
