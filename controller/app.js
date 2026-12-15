const studiengang = "fhnw-cs-assessment";
window.APP_STUDIENGANG = studiengang;

const programColorsCSS = document.getElementById("program-colors-css");
const programClassesCSS = document.getElementById("program-classes-css");

programColorsCSS.href = "view/css/themes/fhnw-cs-assessment/colors.css";
programClassesCSS.href = "view/css/themes/fhnw-cs-assessment/classes.css";

programColorsCSS.onerror = () => {
  console.warn(`No colors.css found for ${studiengang}`);
};
programClassesCSS.onerror = () => {
  console.warn(`No classes.css found for ${studiengang}`);
};

document.addEventListener("DOMContentLoaded", async () => {
  await window.baseModulesReady;
  window.loadStudiengangConfig();
});
