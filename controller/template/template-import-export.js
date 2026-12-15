window.StudienplanTemplateImportExport = {
  exportSelectedTemplate() {
    const manager = window.StudienplanTemplateManager;
    const template = manager.getSelectedTemplate();
    if (!template) {
      window.alert("Bitte zuerst ein gespeichertes Template auswählen.");
      return;
    }

    let jsonString;
    try {
      const exportData =
        window.StudienplanTemplateFormat.toPortableTemplate(template);
      jsonString = JSON.stringify(exportData, null, 2);
    } catch (error) {
      console.error("Export Fehler:", error);
      window.alert(`Fehler beim Exportieren: ${error.message || error}`);
      return;
    }

    const blob = new Blob([jsonString], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    const safeName = template.name
      .trim()
      .replace(/[<>:"/\\|?*\x00-\x1F]/g, "-")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .replace(/^[.-]+|[.-]+$/g, "");
    link.download = `template-${safeName || "export"}-${new Date().toISOString().split("T")[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    window.alert(`Template "${template.name}" wurde exportiert.`);
  },

  importTemplates() {
    const input = document.getElementById("template-import-input");
    if (input) {
      input.click();
      return;
    }

    const fileInput = document.createElement("input");
    fileInput.type = "file";
    fileInput.accept = ".json";
    fileInput.id = "template-import-input";
    fileInput.style.display = "none";

    document.body.appendChild(fileInput);
    fileInput.click();
  },

  handleImportFile(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    const manager = window.StudienplanTemplateManager;
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target?.result;
        if (typeof content !== "string") {
          throw new Error("Dateiinhalt konnte nicht gelesen werden.");
        }

        const importData = JSON.parse(content);
        if (
          !importData ||
          typeof importData !== "object" ||
          Array.isArray(importData)
        ) {
          throw new Error("Die JSON-Datei muss genau ein Template-Objekt enthalten.");
        }

        const currentTemplates = manager.getTemplates();
        const importedTemplate = this.normalizeImportedTemplate(
          importData,
          manager,
        );
        if (!importedTemplate) {
          throw new Error("Die JSON-Datei enthält kein gültiges Template.");
        }

        const mergedTemplates = [
          {
            ...importedTemplate,
            id: manager.createTemplateId(),
            updatedAt: new Date().toISOString(),
          },
          ...currentTemplates,
        ];

        manager.saveTemplates(mergedTemplates);
        manager.renderTemplateManager();
        manager.setSelectedTemplateId(mergedTemplates[0]?.id || "");

        window.alert(`Template "${importedTemplate.name}" wurde importiert.`);
      } catch (error) {
        console.error("Import Fehler:", error);
        window.alert(`Fehler beim Importieren: ${error.message || error}`);
      }
    };

    reader.readAsText(file);
    event.target.value = "";
  },

  normalizeImportedTemplate(entry, manager) {
    if (!entry || typeof entry !== "object" || Array.isArray(entry)) return null;
    if (!Array.isArray(entry.semesters)) return null;

    return manager.normalizeTemplate({
      name: entry.name,
      snapshot: window.StudienplanTemplateFormat.toSnapshot(entry.semesters),
    });
  },
};
