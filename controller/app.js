const studiengang = "fhnw-cs-assessment";
window.APP_STUDIENGANG = studiengang;

const programColorsCSS = document.getElementById("program-colors-css");
const programClassesCSS = document.getElementById("program-classes-css");
const programLayoutCSS = document.getElementById("program-layout-css");

programColorsCSS.href = "view/css/themes/fhnw-cs-assessment/colors.css";
programClassesCSS.href = "view/css/themes/fhnw-cs-assessment/classes.css";
programLayoutCSS.href = "";

programColorsCSS.onerror = () => {
  console.log(`No colors.css found for ${studiengang}`);
};
programClassesCSS.onerror = () => {
  console.log(`No classes.css found for ${studiengang}`);
};
programLayoutCSS.onerror = null;

document.addEventListener("DOMContentLoaded", async () => {
  await window.baseModulesReady;
  window.loadStudiengangConfig();
});
