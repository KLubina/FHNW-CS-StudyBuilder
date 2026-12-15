window.StudienplanTemplateImportExport = {
  exportTemplates() {
    const manager = window.StudienplanTemplateManager;
    const templates = manager.getTemplates();
    if (templates.length === 0) {
      window.alert("Es gibt keine Templates zum Exportieren.");
      return;
    }

    const studiengang = manager.getCurrentStudiengang();
    const exportData = {
      version: "1.0",
      exportedAt: new Date().toISOString(),
      studiengang,
      templates,
    };

    const jsonString = JSON.stringify(exportData, null, 2);
    const blob = new Blob([jsonString], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `templates-${studiengang}-${new Date().toISOString().split("T")[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    window.alert("Templates wurden exportiert.");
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
        if (!importData.templates || !Array.isArray(importData.templates)) {
          throw new Error("Ungültiges Format: Templates Array nicht gefunden.");
        }

        const currentTemplates = manager.getTemplates();
        const importedTemplates = importData.templates
          .map((entry) => manager.normalizeTemplate(entry))
          .filter(Boolean);

        if (importedTemplates.length === 0) {
          window.alert("Keine gültigen Templates in der Datei gefunden.");
          return;
        }

        const mergedTemplates = [
          ...importedTemplates.map((template) => ({
            ...template,
            id: manager.createTemplateId(),
            updatedAt: new Date().toISOString(),
          })),
          ...currentTemplates,
        ];

        manager.saveTemplates(mergedTemplates);
        manager.renderTemplateManager();
        manager.setSelectedTemplateId(mergedTemplates[0]?.id || "");

        window.alert(
          `${importedTemplates.length} Template(s) wurden erfolgreich importiert.`,
        );
      } catch (error) {
        console.error("Import Fehler:", error);
        window.alert(`Fehler beim Importieren: ${error.message || error}`);
      }
    };

    reader.readAsText(file);
    event.target.value = "";
  },
};
