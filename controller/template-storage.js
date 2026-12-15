window.StudienplanTemplateStorage = {
  getCurrentStudiengang() {
    return window.APP_STUDIENGANG || "fhnw-cs-assessment";
  },

  getStorageNamespace() {
    return ["studienplan", this.getCurrentStudiengang()]
      .map((part) => encodeURIComponent(String(part || "")))
      .join(":");
  },

  getStatePrefix() {
    return `${this.getStorageNamespace()}:`;
  },

  getTemplatesStorageKey() {
    return `${this.getStorageNamespace()}:templates`;
  },

  getModuleStatusStorageKey() {
    return "fhnw-cs-assessment-module-status";
  },

  createTemplateId() {
    if (window.crypto?.randomUUID) {
      return window.crypto.randomUUID();
    }

    return `template-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  },

  getTemplates() {
    try {
      const raw = window.localStorage.getItem(this.getTemplatesStorageKey());
      if (!raw) return [];

      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];

      return parsed
        .map((entry) => this.normalizeTemplate(entry))
        .filter(Boolean)
        .sort((a, b) => {
          const aTime = new Date(a.updatedAt || 0).getTime();
          const bTime = new Date(b.updatedAt || 0).getTime();
          return bTime - aTime;
        });
    } catch (error) {
      return [];
    }
  },

  normalizeTemplate(entry) {
    if (!entry || typeof entry !== "object") return null;

    const name = String(entry.name || "").trim();
    if (!name) return null;

    const snapshot =
      entry.snapshot && typeof entry.snapshot === "object"
        ? entry.snapshot
        : {};

    return {
      id: String(entry.id || this.createTemplateId()),
      name,
      updatedAt: entry.updatedAt || new Date().toISOString(),
      snapshot,
    };
  },

  saveTemplates(templates) {
    try {
      window.localStorage.setItem(
        this.getTemplatesStorageKey(),
        JSON.stringify(templates || []),
      );
    } catch (error) {
      console.warn("Konnte Templates nicht speichern:", error);
    }
  },

  captureStateSnapshot() {
    const snapshot = {};
    const prefix = this.getStatePrefix();
    const registryKey = this.getTemplatesStorageKey();
    const moduleStatusKey = this.getModuleStatusStorageKey();

    for (let index = 0; index < window.localStorage.length; index += 1) {
      const key = window.localStorage.key(index);
      if (!key || !key.startsWith(prefix) || key === registryKey) {
        continue;
      }

      const value = window.localStorage.getItem(key);
      if (value !== null) {
        snapshot[key] = value;
      }
    }

    const moduleStatuses = window.localStorage.getItem(moduleStatusKey);
    if (moduleStatuses !== null) {
      snapshot[moduleStatusKey] = moduleStatuses;
    }

    return snapshot;
  },

  clearStateSnapshot() {
    const prefix = this.getStatePrefix();
    const registryKey = this.getTemplatesStorageKey();
    const moduleStatusKey = this.getModuleStatusStorageKey();
    const keysToRemove = [];

    for (let index = 0; index < window.localStorage.length; index += 1) {
      const key = window.localStorage.key(index);
      if (!key || !key.startsWith(prefix) || key === registryKey) {
        continue;
      }

      keysToRemove.push(key);
    }

    keysToRemove.forEach((key) => window.localStorage.removeItem(key));
    window.localStorage.removeItem(moduleStatusKey);
  },

  applyStateSnapshot(snapshot) {
    this.clearStateSnapshot();

    Object.entries(snapshot || {}).forEach(([key, value]) => {
      window.localStorage.setItem(key, value);
    });
  },

  getTemplateById(templateId) {
    return (
      this.getTemplates().find((template) => template.id === templateId) || null
    );
  },
};
