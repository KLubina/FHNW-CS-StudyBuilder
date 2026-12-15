Object.assign(window.StudienplanWahlmodule, {
  attachDialogListeners(overlay, modules, placeholderElement) {
    const closeButton = overlay.querySelector(".wahlmodul-close");
    const cancelButton = overlay.querySelector(".wahlmodul-cancel");
    const confirmButton = overlay.querySelector(".wahlmodul-confirm");
    const searchInput = overlay.querySelector("#wahlmodul-search");
    const checkboxes = overlay.querySelectorAll(".wahlmodul-checkbox");
    const selectedCount = overlay.querySelector("#selected-count");
    const selectedEcts = overlay.querySelector("#selected-ects");

    const closeDialog = () => overlay.remove();
    closeButton.addEventListener("click", closeDialog);
    cancelButton.addEventListener("click", closeDialog);
    overlay.addEventListener("click", (event) => {
      if (event.target === overlay) closeDialog();
    });

    const updateSelection = () => {
      const selected = Array.from(checkboxes).filter(
        (checkbox) => checkbox.checked,
      );
      const totalEcts = selected.reduce((sum, checkbox) => {
        const index = parseInt(checkbox.id.split("-")[1]);
        return sum + (modules[index].ects || 0);
      }, 0);
      selectedCount.textContent = selected.length;
      selectedEcts.textContent = totalEcts;
    };

    checkboxes.forEach((checkbox) =>
      checkbox.addEventListener("change", updateSelection),
    );
    updateSelection();

    searchInput.addEventListener("input", (event) => {
      const searchTerm = event.target.value.toLowerCase();
      const sections = overlay.querySelectorAll(".wahlmodul-category-section");
      const items = overlay.querySelectorAll(".wahlmodul-item");

      items.forEach((item) => {
        const name = item
          .querySelector(".wahlmodul-name")
          .textContent.toLowerCase();
        const category = (item.dataset.category || "").toLowerCase();
        item.style.display =
          name.includes(searchTerm) || category.includes(searchTerm)
            ? "flex"
            : "none";
      });

      sections.forEach((section) => {
        const visibleItems = section.querySelectorAll(
          ".wahlmodul-item[style*='flex']",
        );
        section.style.display = visibleItems.length > 0 ? "block" : "none";
      });
    });

    confirmButton.addEventListener("click", () => {
      const selected = Array.from(checkboxes)
        .filter((checkbox) => checkbox.checked)
        .map((checkbox) => {
          const index = parseInt(checkbox.id.split("-")[1]);
          return modules[index];
        });

      this.addSelectedModules(selected, placeholderElement);
      closeDialog();
    });
  },
});
