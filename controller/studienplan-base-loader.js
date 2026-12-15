const modelPath = "model";
const viewPath = "view/scripts";
const controllerPath = "controller";
const assetVersion = "20261109-1718";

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
    `${controllerPath}/configLoader.js`,
  ];
  for (const moduleName of coreModules) {
    await loadScript(moduleName);
  }

  // 2) NOW load optional modules (after core is complete)
  const optionalModules = [
    `${viewPath}/tooltip.js`,
    `${controllerPath}/kp-counter.js`,
    `${controllerPath}/color-manager.js`,
    `${controllerPath}/template-manager.js`,
    `${controllerPath}/wahlmodule.js`,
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
})();
