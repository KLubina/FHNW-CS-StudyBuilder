Object.assign(window.StudienplanTemplateManager, {
  saveCurrentTemplate() {
    const suggestedName = `Template ${new Date().toLocaleDateString("de-DE")}`;
    const name = window.prompt("Wie soll das Template heissen?", suggestedName);
    if (name == null) return;

    const templateName = String(name).trim();
    if (!templateName) {
      window.alert("Bitte einen gültigen Namen eingeben.");
      return;
    }

    const templates = this.getTemplates();
    const existingIndex = templates.findIndex(
      (template) =>
        template.name.trim().toLowerCase() === templateName.toLowerCase(),
    );

    if (existingIndex >= 0) {
      const overwrite = window.confirm(
        `Ein Template mit dem Namen "${templateName}" existiert bereits. Möchtest du es überschreiben?`,
      );
      if (!overwrite) return;

      templates.splice(existingIndex, 1);
    }

    const template = {
      id: this.createTemplateId(),
      name: templateName,
      updatedAt: new Date().toISOString(),
      snapshot: this.captureStateSnapshot(),
    };

    templates.unshift(template);
    this.saveTemplates(templates);
    this.renderTemplateManager();
    this.setSelectedTemplateId(template.id);
    window.alert(`Template "${templateName}" wurde gespeichert.`);
  },

  loadSelectedTemplate() {
    const template = this.getSelectedTemplate();
    if (!template) {
      window.alert("Bitte zuerst ein gespeichertes Template auswählen.");
      return;
    }

    const confirmLoad = window.confirm(
      `Template "${template.name}" laden? Der aktuelle Zustand wird dabei ersetzt.`,
    );
    if (!confirmLoad) return;

    this.applyStateSnapshot(template.snapshot);
    window.location.reload();
  },

  resetCurrentState() {
    const confirmReset = window.confirm(
      "Alle ausgewählten Module, Semesterzuweisungen und Pass/Fail-Status im aktuellen Studienplan zurücksetzen? Gespeicherte Templates bleiben erhalten.",
    );
    if (!confirmReset) return;

    window.StudienplanTemplateStorage.clearStateSnapshot();
    window.location.reload();
  },

  renameSelectedTemplate() {
    const template = this.getSelectedTemplate();
    if (!template) {
      window.alert("Bitte zuerst ein gespeichertes Template auswählen.");
      return;
    }

    const newName = window.prompt("Neuer Template-Name", template.name);
    if (newName == null) return;

    const trimmedName = String(newName).trim();
    if (!trimmedName) {
      window.alert("Bitte einen gültigen Namen eingeben.");
      return;
    }

    const templates = this.getTemplates();
    const duplicateIndex = templates.findIndex(
      (entry) =>
        entry.id !== template.id &&
        entry.name.trim().toLowerCase() === trimmedName.toLowerCase(),
    );

    if (duplicateIndex >= 0) {
      const overwrite = window.confirm(
        `Ein anderes Template heisst bereits "${trimmedName}". Dieses Template wird ersetzt.`,
      );
      if (!overwrite) return;

      templates.splice(duplicateIndex, 1);
    }

    const updatedTemplates = templates.map((entry) =>
      entry.id === template.id
        ? {
            ...entry,
            name: trimmedName,
            updatedAt: new Date().toISOString(),
          }
        : entry,
    );

    this.saveTemplates(updatedTemplates);
    this.renderTemplateManager();
    this.setSelectedTemplateId(template.id);
  },

  deleteSelectedTemplate() {
    const template = this.getSelectedTemplate();
    if (!template) {
      window.alert("Bitte zuerst ein gespeichertes Template auswählen.");
      return;
    }

    const confirmDelete = window.confirm(
      `Template "${template.name}" wirklich löschen?`,
    );
    if (!confirmDelete) return;

    const updatedTemplates = this.getTemplates().filter(
      (entry) => entry.id !== template.id,
    );

    this.saveTemplates(updatedTemplates);
    this.renderTemplateManager();
    this.setSelectedTemplateId(updatedTemplates[0]?.id || "");
  },

  deleteAllTemplates() {
    const templates = this.getTemplates();
    if (templates.length === 0) {
      window.alert("Es gibt keine Templates zum Löschen.");
      return;
    }

    const confirmDelete = window.confirm(
      `Wirklich alle ${templates.length} Templates löschen? Dieser Vorgang kann nicht rückgängig gemacht werden.`,
    );
    if (!confirmDelete) return;

    this.saveTemplates([]);
    this.renderTemplateManager();
    this.setSelectedTemplateId("");
  },

  exportSelectedTemplate() {
    window.StudienplanTemplateImportExport.exportSelectedTemplate();
  },

  importTemplates() {
    window.StudienplanTemplateImportExport.importTemplates();
  },

  handleImportFile(event) {
    window.StudienplanTemplateImportExport.handleImportFile(event);
  },
});
