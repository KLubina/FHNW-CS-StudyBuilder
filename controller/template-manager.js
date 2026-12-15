window.StudienplanTemplateManager = {
  _initialized: false,
  _eventsBound: false,

  initialize() {
    if (this._initialized) return;
    this._initialized = true;

    this.renderTemplateManager();
    this.bindEvents();
    this.refreshTemplateList();
  },

  getCurrentStudiengang() {
    return window.StudienplanTemplateStorage.getCurrentStudiengang();
  },

  getStorageNamespace() {
    return window.StudienplanTemplateStorage.getStorageNamespace();
  },

  getStatePrefix() {
    return window.StudienplanTemplateStorage.getStatePrefix();
  },

  getTemplatesStorageKey() {
    return window.StudienplanTemplateStorage.getTemplatesStorageKey();
  },

  getModuleStatusStorageKey() {
    return window.StudienplanTemplateStorage.getModuleStatusStorageKey();
  },

  createTemplateId() {
    return window.StudienplanTemplateStorage.createTemplateId();
  },

  getTemplates() {
    return window.StudienplanTemplateStorage.getTemplates();
  },

  normalizeTemplate(entry) {
    return window.StudienplanTemplateStorage.normalizeTemplate(entry);
  },

  saveTemplates(templates) {
    window.StudienplanTemplateStorage.saveTemplates(templates);
  },

  captureStateSnapshot() {
    return window.StudienplanTemplateStorage.captureStateSnapshot();
  },

  clearStateSnapshot() {
    window.StudienplanTemplateStorage.clearStateSnapshot();
  },

  applyStateSnapshot(snapshot) {
    window.StudienplanTemplateStorage.applyStateSnapshot(snapshot);
  },

  getTemplateById(templateId) {
    return window.StudienplanTemplateStorage.getTemplateById(templateId);
  },

  getSelectedTemplateId() {
    const select = document.getElementById("template-manager-select");
    return select ? select.value : "";
  },

  setSelectedTemplateId(templateId) {
    const select = document.getElementById("template-manager-select");
    if (select) {
      select.value = templateId || "";
    }
  },

  getSelectedTemplate() {
    const templateId = this.getSelectedTemplateId();
    if (!templateId) return null;

    return this.getTemplateById(templateId);
  },

  renderTemplateManager() {
    window.StudienplanTemplateManagerView.renderTemplateManager(this);
  },

  getTemplateManagerMarkup() {
    return window.StudienplanTemplateManagerView.getTemplateManagerMarkup(this);
  },

  refreshTemplateList(selectTemplateId = null) {
    window.StudienplanTemplateManagerView.refreshTemplateList(
      this,
      selectTemplateId,
    );
  },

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

  exportTemplates() {
    window.StudienplanTemplateImportExport.exportTemplates();
  },

  importTemplates() {
    window.StudienplanTemplateImportExport.importTemplates();
  },

  handleImportFile(event) {
    window.StudienplanTemplateImportExport.handleImportFile(event);
  },

  formatUpdatedAt(updatedAt) {
    return window.StudienplanTemplateManagerView.formatUpdatedAt(updatedAt);
  },

  escapeHtml(value) {
    return window.StudienplanTemplateManagerView.escapeHtml(value);
  },

  bindEvents() {
    if (this._eventsBound) return;
    this._eventsBound = true;

    document.addEventListener("click", (event) => {
      const button = event.target.closest("[data-action]");
      if (!button) return;

      const container = button.closest("#template-manager");
      if (!container) return;

      const action = button.getAttribute("data-action");
      if (action === "template-save") {
        event.preventDefault();
        this.saveCurrentTemplate();
        return;
      }

      if (action === "template-load") {
        event.preventDefault();
        this.loadSelectedTemplate();
        return;
      }

      if (action === "template-rename") {
        event.preventDefault();
        this.renameSelectedTemplate();
        return;
      }

      if (action === "template-delete") {
        event.preventDefault();
        this.deleteSelectedTemplate();
        return;
      }

      if (action === "template-delete-all") {
        event.preventDefault();
        this.deleteAllTemplates();
        return;
      }

      if (action === "template-export") {
        event.preventDefault();
        this.exportTemplates();
        return;
      }

      if (action === "template-import") {
        event.preventDefault();
        this.importTemplates();
      }
    });

    document.addEventListener("change", (event) => {
      const select = event.target.closest("#template-manager-select");
      const fileInput = event.target;

      if (select) {
        this.refreshTemplateList(select.value);
      } else if (fileInput.id === "template-import-input") {
        this.handleImportFile(event);
      }
    });
  },
};

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", () => {
    window.StudienplanTemplateManager.initialize();
  });
} else {
  window.StudienplanTemplateManager.initialize();
}
