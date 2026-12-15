const modelPath = "model";
const viewPath = "view/scripts";
const controllerPath = "controller";
const assetVersion = "20261215-2346";

// Small helper to load a single script and return a promise
async function loadScript(src) {
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = `${src}?v=${assetVersion}`;
    script.onerror = () => {
      const error = new Error(`Failed to load ${src}`);
      console.error(error.message);
      reject(error);
    };
    script.onload = () => {
      resolve();
    };
    document.head.appendChild(script);
  });
}

// Promise that resolves when core and optional modules are loaded (lenient for optional)
window.baseModulesReady = (async () => {
  // 1) Load core modules in deterministic order
  const coreModules = [
    `${modelPath}/utils.js`,
    `${viewPath}/module.js`,
    `${viewPath}/legend.js`,
    `${viewPath}/layout.js`,
    `${controllerPath}/config/category-mapper.js`,
    `${controllerPath}/config/study-plan-renderer.js`,
    `${controllerPath}/config-loader.js`,
  ];
  for (const moduleName of coreModules) {
    await loadScript(moduleName);
  }

  // 2) NOW load optional modules (after core is complete)
  const optionalModules = [
    `${viewPath}/tooltip.js`,
  ];

  const settled = await Promise.allSettled(
    optionalModules.map((modulePath) => loadScript(modulePath)),
  );
  const failed = settled.filter((r) => r.status === "rejected").length;
  if (failed > 0) {
    console.warn(
      `Optional modules failed to load: ${failed}. Core continues.`,
    );
  }

  const kpCounterModules = [
    `${controllerPath}/kp-counter.js`,
    `${controllerPath}/kp-counter/status.js`,
  ];
  try {
    for (const modulePath of kpCounterModules) {
      await loadScript(modulePath);
    }
  } catch (error) {
    console.warn(`KP counter failed to load: ${error.message}`);
  }

  const colorManagerModules = [
    `${controllerPath}/color-manager.js`,
    `${controllerPath}/color/color-manager-view.js`,
    `${controllerPath}/color/color-manager-legend.js`,
  ];
  try {
    for (const modulePath of colorManagerModules) {
      await loadScript(modulePath);
    }
  } catch (error) {
    console.warn(`Color manager failed to load: ${error.message}`);
  }

  const wahlmoduleModules = [
    `${controllerPath}/wahlmodule/wahlmodule-storage.js`,
    `${controllerPath}/wahlmodule/assignment-model.js`,
    `${viewPath}/wahlmodule-assignment-view.js`,
    `${viewPath}/wahlmodule-dialog-view.js`,
    `${controllerPath}/wahlmodule/wahlmodule-dialog.js`,
    `${controllerPath}/wahlmodule/wahlmodule-dialog-events.js`,
    `${controllerPath}/wahlmodule.js`,
    `${controllerPath}/wahlmodule/wahlmodule-events.js`,
  ];

  try {
    for (const modulePath of wahlmoduleModules) {
      await loadScript(modulePath);
    }
  } catch (error) {
    console.warn(`Wahlmodule failed to load: ${error.message}`);
  }

  const templateManagerModules = [
    `${controllerPath}/template/template-storage.js`,
    `${controllerPath}/template/template-format.js`,
    `${controllerPath}/template/template-import-export.js`,
    `${viewPath}/template-manager-view.js`,
    `${controllerPath}/template/template-manager.js`,
    `${controllerPath}/template/template-manager-actions.js`,
    `${controllerPath}/template/template-manager-events.js`,
  ];

  try {
    for (const modulePath of templateManagerModules) {
      await loadScript(modulePath);
    }
  } catch (error) {
    console.warn(`Template manager failed to load: ${error.message}`);
  }
})();
