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
    if (select) select.value = templateId || "";
  },

  getSelectedTemplate() {
    const templateId = this.getSelectedTemplateId();
    return templateId ? this.getTemplateById(templateId) : null;
  },

  renderTemplateManager() {
    window.StudienplanTemplateManagerView.renderTemplateManager(this);
  },

  refreshTemplateList(selectTemplateId = null) {
    window.StudienplanTemplateManagerView.refreshTemplateList(
      this,
      selectTemplateId,
    );
  },
};
