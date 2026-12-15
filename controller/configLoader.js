window.StudienplanConfigLoader = {
  async loadStudiengangConfig() {
    try {
      const studiengang = window.APP_STUDIENGANG || "fhnw-cs-assessment";
      const modelPath = "model";

      await this.loadScript(`${modelPath}/config/general-config.js`);
      await this.loadScript(`${modelPath}/config/standardcategories-config.js`);
      await this.loadScript(`${modelPath}/data/basic-modules-data.js`);

      const optionalDataFiles = [
        "wahlmodule-sections.js",
        "vertiefungen-sections.js",
        "context-sections.js",
        "project-modules-data.js",
      ];
      for (const file of optionalDataFiles) {
        try {
          await this.loadScript(`${modelPath}/data/${file}`);
        } catch (error) {
          // These files are optional for study programs that do not use them.
        }
      }

      if (!window.StudiengangModules) {
        const key = Object.keys(window).find((name) =>
          /PflichtmoduleData$/.test(name),
        );
        if (key) window.StudiengangModules = window[key];
      }

      try {
        await this.loadScript(`${modelPath}/data/basic-modules-details.js`);
      } catch (error) {
        // Module details are optional.
      }

      if (window.StudiengangModules) {
        window.StudienplanStudyPlanRenderer.renderStudiengang(
          window.StudiengangModules,
          studiengang,
        );
      } else {
        console.error("Keine Modul-Daten gefunden für:", studiengang);
      }
    } catch (error) {
      console.error("Fehler beim Laden der Konfiguration:", error);
    }
  },

  async loadScript(src) {
    const script = document.createElement("script");
    script.src = src;
    document.head.appendChild(script);

    await new Promise((resolve, reject) => {
      script.onload = resolve;
      script.onerror = () => reject(new Error(`Failed to load ${src}`));
    });
  },
};

window.loadStudiengangConfig =
  window.StudienplanConfigLoader.loadStudiengangConfig.bind(
    window.StudienplanConfigLoader,
  );
