Object.assign(window.StudienplanColorManager, {
  createColorModeSelector() {
    if (!window.StudiengangColorManagerModes) return false;

    const existingSelector = document.getElementById("color-mode-selector");
    if (existingSelector) {
      const select = existingSelector.querySelector("#color-mode-select");
      if (select) {
        select.value = this.currentMode || this.getDefaultModeKey();
      }
      return false;
    }

    const customModeKeys = Object.keys(window.StudiengangColorManagerModes);
    if (customModeKeys.length === 0) return false;

    const selectorContainer = document.createElement("div");
    selectorContainer.id = "color-mode-selector";
    selectorContainer.style.marginBottom = "20px";
    selectorContainer.style.textAlign = "center";
    selectorContainer.innerHTML = `
      <label for="color-mode-select" style="margin-right: 10px; font-weight: bold;">Farbmodus:</label>
      <select id="color-mode-select" style="padding: 5px; border-radius: 4px;"></select>
    `;

    const select = selectorContainer.querySelector("#color-mode-select");
    const standardMode = this.getStandardModeConfig();
    const modeEntries = [
      {
        key: "standard",
        label: standardMode.label,
        order: standardMode.order,
      },
      ...customModeKeys.map((modeKey) => {
        const mode = window.StudiengangColorManagerModes[modeKey];
        return {
          key: modeKey,
          label: mode.label,
          order: mode.order || 0,
        };
      }),
    ].sort((a, b) => a.order - b.order);

    modeEntries.forEach((entry) => {
      const option = document.createElement("option");
      option.value = entry.key;
      option.textContent = entry.label;
      select.appendChild(option);
    });

    select.value = this.currentMode || this.getDefaultModeKey();
    select.addEventListener("change", (event) => {
      this.setMode(event.target.value);
    });

    const legend = document.querySelector(".farben-legende");
    if (legend) {
      if (typeof legend.prepend === "function") {
        legend.prepend(selectorContainer);
      } else {
        legend.insertAdjacentElement("afterbegin", selectorContainer);
      }
    }

    return true;
  },

  syncSelectorValue(modeKey) {
    const select = document.getElementById("color-mode-select");
    if (select && select.value !== modeKey) {
      select.value = modeKey;
    }
  },

  captureOriginalModuleClasses() {
    document.querySelectorAll(".modul").forEach((module) => {
      if (module.dataset.originalClasses) return;

      const originalClasses = Array.from(module.classList)
        .filter((className) => className !== "modul")
        .join(" ");
      if (originalClasses) {
        module.dataset.originalClasses = originalClasses;
      }
    });
  },

  loadCSS(href, dataAttr) {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = href;
    link.setAttribute(`data-${dataAttr}`, "true");
    document.head.appendChild(link);
  },
});
