Object.assign(window.StudienplanTemplateManager, {
  bindEvents() {
    if (this._eventsBound) return;
    this._eventsBound = true;

    document.addEventListener("click", (event) => {
      const button = event.target.closest("[data-action]");
      if (!button) return;

      const container = button.closest("#template-manager");
      if (!container) return;

      const action = button.getAttribute("data-action");
      const actions = {
        "template-save": () => this.saveCurrentTemplate(),
        "template-load": () => this.loadSelectedTemplate(),
        "template-reset-state": () => this.resetCurrentState(),
        "template-rename": () => this.renameSelectedTemplate(),
        "template-delete": () => this.deleteSelectedTemplate(),
        "template-delete-all": () => this.deleteAllTemplates(),
        "template-export": () => this.exportSelectedTemplate(),
        "template-import": () => this.importTemplates(),
      };
      if (!Object.prototype.hasOwnProperty.call(actions, action)) return;

      event.preventDefault();
      actions[action]();
    });

    document.addEventListener("change", (event) => {
      const select = event.target.closest("#template-manager-select");
      if (select) {
        this.refreshTemplateList(select.value);
        return;
      }

      if (event.target.id === "template-import-input") {
        this.handleImportFile(event);
      }
    });
  },
});

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", () => {
    window.StudienplanTemplateManager.initialize();
  });
} else {
  window.StudienplanTemplateManager.initialize();
}
