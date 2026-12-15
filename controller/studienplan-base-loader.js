/**
 * STUDIENPLAN BASE LOADER - MODULARIZED VERSION
 *
 * MVC structure:
 * - model/      → Daten und Hilfsfunktionen
 * - view/       → Darstellung und Rendering
 * - controller/ → Initialisierung und Interaktionen
 *
 * Lade-Reihenfolge:
 * 1) Zuerst Core-Module in fester Reihenfolge laden
 * 2) Danach optionale Module (fehlende optionale Module dürfen das Laden NICHT abbrechen)
 */

const modelPath = "model";
const viewPath = "view/scripts";
const controllerPath = "controller";
const assetVersion = "20261109-1718";

console.log("📦 Loading Studienplan components (core first, then optional)...");

// Small helper to load a single script and return a promise
async function loadScript(src) {
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = `${src}?v=${assetVersion}`;
    script.onerror = () => {
      const error = new Error(`Failed to load ${src}`);
      console.error(`❌ ${error.message}`);
      reject(error);
    };
    script.onload = () => {
      console.log(`✅ Loaded: ${src}`);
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
    `${controllerPath}/core.js`,
  ];
  console.log("📥 Loading core modules ...");
  for (const moduleName of coreModules) {
    await loadScript(moduleName);
  }
  console.log("✅ Core modules loaded successfully");

  // 2) NOW load optional modules (after core is complete)
  const optionalModules = [
    `${viewPath}/tooltip.js`,
    `${controllerPath}/kp-counter.js`,
    `${controllerPath}/color-manager.js`,
    `${controllerPath}/major-minor-selector.js`,
    `${controllerPath}/template-manager.js`,
    `${controllerPath}/wahlmodule.js`,
  ];

  console.log("📥 Loading optional modules ...");
  const settled = await Promise.allSettled(
    optionalModules.map((modulePath) => loadScript(modulePath)),
  );
  const failed = settled.filter((r) => r.status === "rejected").length;
  if (failed > 0) {
    console.warn(
      `⚠️ Optional modules failed to load: ${failed}. Core continues.`,
    );
  }
  console.log("✅ All modules (core + optional) loaded successfully");
})();

console.log("📦 Module loading initiated (core + optional)");
