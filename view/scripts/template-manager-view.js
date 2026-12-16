window.StudienplanTemplateManagerView = {
  renderTemplateManager(manager) {
    let container = document.getElementById("template-manager");
    if (!container) {
      const anchor = document.getElementById("template-manager-anchor");
      container = document.createElement("section");
      container.id = "template-manager";
      container.className = "template-manager";
      container.innerHTML = this.getTemplateManagerMarkup(manager);

      if (anchor?.parentElement) {
        anchor.replaceWith(container);
      } else {
        const subtitle = document.getElementById("studienplan-subtitle");
        if (subtitle?.parentElement) {
          subtitle.insertAdjacentElement("afterend", container);
        }
      }
    } else {
      container.innerHTML = this.getTemplateManagerMarkup(manager);
    }

    this.refreshTemplateList(manager);
  },

  getTemplateManagerMarkup(manager) {
    const templates = manager.getTemplates();
    const options = templates.length
      ? templates
          .map((template) => {
            const label = `${template.name} · ${this.formatUpdatedAt(template.updatedAt)}`;
            return `<option value="${this.escapeHtml(template.id)}">${this.escapeHtml(label)}</option>`;
          })
          .join("")
      : `<option value="">Keine Templates</option>`;

    return `
      <div class="template-manager__header">
        <div class="template-manager__heading-block">
          <h3 class="template-manager__title">Templates</h3>
        </div>
        <div class="template-manager__count" id="template-manager-count">${templates.length}</div>
      </div>
      <div class="template-manager__content">
        <div class="template-manager__field">
          <label for="template-manager-select">Gespeicherte</label>
          <select id="template-manager-select" class="template-manager__select" ${templates.length === 0 ? "disabled" : ""}>
            ${options}
          </select>
        </div>
        <div class="template-manager__actions">
          <button type="button" class="template-manager__button template-manager__button--primary" data-action="template-save">Speichern</button>
          <button type="button" class="template-manager__button" data-action="template-load" ${templates.length === 0 ? "disabled" : ""}>Laden</button>
          <button type="button" class="template-manager__button template-manager__button--danger" data-action="template-reset-state">Aktuellen Zustand zurücksetzen</button>
          <button type="button" class="template-manager__button" data-action="template-rename" ${templates.length === 0 ? "disabled" : ""}>Umbenennen</button>
          <button type="button" class="template-manager__button" data-action="template-export" ${templates.length === 0 ? "disabled" : ""}>Ausgewähltes Template exportieren</button>
          <button type="button" class="template-manager__button" data-action="template-import">Importieren</button>
          <button type="button" class="template-manager__button template-manager__button--danger" data-action="template-delete" ${templates.length === 0 ? "disabled" : ""}>Löschen</button>
          <button type="button" class="template-manager__button template-manager__button--danger" data-action="template-delete-all" ${templates.length === 0 ? "disabled" : ""}>Alle löschen</button>
        </div>
      </div>
    `;
  },

  refreshTemplateList(manager, selectTemplateId = null) {
    const templates = manager.getTemplates();
    const container = document.getElementById("template-manager");
    if (!container) return;

    const select = container.querySelector("#template-manager-select");
    const count = container.querySelector("#template-manager-count");
    const actions = container.querySelectorAll("[data-action]");

    if (count) {
      count.textContent = String(templates.length);
    }

    if (!select) return;

    const selectedId =
      selectTemplateId || select.value || templates[0]?.id || "";

    select.innerHTML = templates.length
      ? templates
          .map((template) => {
            const label = `${template.name} · ${this.formatUpdatedAt(template.updatedAt)}`;
            return `<option value="${this.escapeHtml(template.id)}">${this.escapeHtml(label)}</option>`;
          })
          .join("")
      : `<option value="">Keine Templates</option>`;

    select.disabled = templates.length === 0;
    actions.forEach((button) => {
      const action = button.getAttribute("data-action");
      if (
        action === "template-save" ||
        action === "template-import" ||
        action === "template-reset-state"
      ) {
        button.disabled = false;
        return;
      }

      button.disabled = templates.length === 0;
    });

    if (templates.length === 0) {
      select.value = "";
      return;
    }

    const resolvedSelection = templates.some(
      (template) => template.id === selectedId,
    )
      ? selectedId
      : templates[0].id;
    select.value = resolvedSelection;
  },

  formatUpdatedAt(updatedAt) {
    if (!updatedAt) return "ohne Datum";

    try {
      return new Date(updatedAt).toLocaleString("de-DE", {
        dateStyle: "short",
        timeStyle: "short",
      });
    } catch (error) {
      return new Date(updatedAt).toLocaleString("de-DE");
    }
  },

  escapeHtml(value) {
    return String(value || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  },
};
