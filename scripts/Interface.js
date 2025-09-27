/* eslint-disable no-unused-vars */

/* globals
  addChaptersTable,
  addLink,
  addTemplateListItem,
  addTemplateTable,
  addVolumeToList,
  addWeeksTable,
  displayTemplate,
  Chapter,
  isDate,
  localStorage,
  prompt,
  storagePrefix,
  templatesList,
  Volume,
  Week
*/

class Interface {
  /** Streamlined creation of div elements. */
  static createDiv(id = "", display = "flex") {
    const div = document.createElement("div");
    // TODO: Are any of these DIV IDs required, or can this be removed?
    if (id !== "") {
      div.id = `kfbc-${id}`;
    }
    div.style.display = display;
    return div;
  }

  /** Streamlined creation of input elements. */
  static createInput(
    id,
    name,
    value,
    inputHandler,
    type = "text",
    options = {}
  ) {
    // Create input with basic properties
    const input = Object.assign(document.createElement("input"), {
      id: `kfbc-${id}`,
      name,
      type,
      ...(type === "checkbox" ? { checked: value } : { value }),
    });

    // Set validation attributes using modern property assignment
    const optionsMap = {
      required: "required",
      placeholder: "placeholder",
      maxLength: "maxlength",
      min: "min",
      max: "max",
    };

    Object.entries(options)
      .filter(([key, val]) => optionsMap[key] && val !== undefined)
      .forEach(([key, val]) => {
        input.setAttribute(optionsMap[key], val === true ? key : val);
      });

    // Store the original handler for potential replacement
    input._originalHandler = inputHandler;

    // Use debounced input handler for text inputs if specified
    const handler =
      options.debounce &&
      (type === "text" || type === "url" || type === "email")
        ? Validators.debounce(inputHandler, options.debounceDelay || 300)
        : inputHandler;

    input.addEventListener("input", handler);

    return input;
  }

  /** Streamlined creation of label elements. */
  static createLabel(forId, text) {
    return Object.assign(document.createElement("label"), {
      htmlFor: `kfbc-${forId}`,
      textContent: text,
    });
  }

  /** Streamlined creation of button elements. */
  static createButton(id, text, inputHandler, display = "") {
    const button = Object.assign(document.createElement("button"), {
      id: `kfbc-${id}`,
      textContent: text,
    });
    button.addEventListener("click", inputHandler);
    button.classList.add("btn", "btn-icon-text", "btn-primary", "create");
    if (display) button.style.display = display;
    return button;
  }

  /** Create form field with label and input in one call */
  static createFormField(labelConfig, inputConfig, container = "div") {
    const wrapper = document.createElement(container);
    if (labelConfig) {
      wrapper.appendChild(this.createLabel(labelConfig.for, labelConfig.text));
    }
    wrapper.appendChild(
      this.createInput(
        inputConfig.id,
        inputConfig.name,
        inputConfig.value,
        inputConfig.handler,
        inputConfig.type,
        inputConfig.options
      )
    );
    return wrapper;
  }

  /** Create multiple buttons from configuration array */
  static createButtonGroup(buttonConfigs, containerClass = "") {
    const container = this.createDiv("", "block");
    if (containerClass) container.className = containerClass;

    buttonConfigs.forEach((config) => {
      container.appendChild(
        this.createButton(config.id, config.text, config.action, config.display)
      );
    });

    return container;
  }

  static showBookList() {
    // TODO: Have a "new series" button that clears out current fields.  Need to request series name which cannot(?) be
    // changed after.  Or allow name change, but then the key changes, so the old entry needs to be removed at the time
    // of saving.
    const keys = Object.keys(localStorage);
    const bookList = document.getElementById("kfbc-book-list");

    keys
      .filter(
        (key) => key.startsWith(storagePrefix) && localStorage.getItem(key)
      )
      .forEach((key) => {
        const value = JSON.parse(localStorage.getItem(key));
        bookList.appendChild(
          Object.assign(document.createElement("option"), {
            textContent: value.bookTitle,
          })
        );
      });
  }

  static refreshButtons() {
    document.getElementById("kfbc-delete-storage").disabled =
      document.getElementById("kfbc-book-list").selectedIndex === 0;

    document.getElementById("kfbc-save-storage").disabled = false;
    document.getElementById("kfbc-download-file").disabled = false;
    document.getElementById("kfbc-copy-sheets-macro").disabled = false;
    document.getElementById("kfbc-copy-volume-thread").disabled = false;
    document.getElementById("kfbc-copy-week-thread").disabled = false;
  }

  static showSeriesSection(sectionToShow) {
    const volumes = document.getElementById("kfbc-content");
    if (volumes.childElementCount === 0) {
      return;
    }

    // Hide all sections
    const sections = ["series", "volumes", "templates", "vocabulary"];
    sections.forEach((section) => {
      const sectionElement = volumes.querySelector(`div[id="kfbc-${section}"]`);
      if (sectionElement) {
        sectionElement.style.display = "none";
      }
    });

    // Remove active class from all series buttons
    const seriesButtons = volumes.querySelectorAll(
      "#kfbc-series-buttons button"
    );
    seriesButtons.forEach((button) => button.classList.remove("active"));

    // Show target section
    const targetSection = volumes.querySelector(
      `div[id="kfbc-${sectionToShow}"]`
    );
    if (targetSection) {
      targetSection.style.display = "grid";
    }

    // Add active class to corresponding button
    const targetButton = volumes.querySelector(
      `button[id="kfbc-show-${sectionToShow}"]`
    );
    if (targetButton) {
      targetButton.classList.add("active");
    }
  }

  static showVolumeSection(sectionToShow, seriesREMOVEME) {
    const volumeNumber = document
      .getElementById("kfbc-volumes-list")
      .value.replace("volume", "");
    const volume = series.volumes[volumeNumber];

    // Hide all volume sections and add buttons
    const elementsToHide = [
      ...["volume", "links", "chapters", "weeks"].map((name) =>
        document.querySelector(
          `div[id="kfbc-volume${volume.volumeNumber}"] div[name="kfbc-${name}"]`
        )
      ),
      ...[
        "kfbc-add-new-volume-link",
        "kfbc-add-new-chapter",
        "kfbc-add-new-week",
      ].map((id) => document.getElementById(id)),
    ];

    elementsToHide
      .filter((element) => element)
      .forEach((element) => (element.style.display = "none"));

    // Remove active class from all volume buttons (excluding add buttons)
    const volumeButtons = document.querySelectorAll(
      '#kfbc-volume-buttons button:not([id*="add-"])'
    );
    volumeButtons.forEach((button) => button.classList.remove("active"));

    // Show appropriate add button and set display style
    const sectionConfig = {
      links: { button: "kfbc-add-new-volume-link", display: "block" },
      chapters: { button: "kfbc-add-new-chapter", display: "block" },
      weeks: { button: "kfbc-add-new-week", display: "block" },
      volume: { display: "grid" },
    };

    const config = sectionConfig[sectionToShow] || { display: "grid" };

    if (config.button) {
      const button = document.getElementById(config.button);
      if (button) button.style.removeProperty("display");
    }

    const targetElement = document.querySelector(
      `div[id="kfbc-volume${volume.volumeNumber}"] div[name="kfbc-${sectionToShow}"]`
    );
    if (targetElement) {
      targetElement.style.display = config.display;
    }

    // Add active class to corresponding button
    const targetButton = document.querySelector(
      `button[id="kfbc-show-${sectionToShow}"]`
    );
    if (targetButton) {
      targetButton.classList.add("active");
    }
  }

  static allVolumes() {
    return document.getElementsByClassName("kfbc-volume-container");
  }

  /** Returns the current volume's container element. */
  static currentVolume() {
    for (const element of this.allVolumes()) {
      if (element.style.display !== "none") {
        return element;
      }
    }
    return null;
  }

  static addNewVolume(series) {
    // Add a new volume to the volumes list.
    const volumesList = document.getElementById("kfbc-volumes-list");
    const volumesListItems = volumesList.getElementsByTagName("option");
    let lastVolumeNumber = 0;
    if (0 < volumesListItems.length) {
      lastVolumeNumber = volumesListItems[
        volumesListItems.length - 1
      ].value.replace("volume", "");
    }
    const newVolumeNumber = Number(lastVolumeNumber) + 1;

    // Get template defaults from the previous volume if it exists
    let volumeTemplate = "";
    let weeklyTemplate = "";
    if (lastVolumeNumber > 0 && series.volumes[lastVolumeNumber]) {
      const previousVolume = series.volumes[lastVolumeNumber];
      volumeTemplate = previousVolume.volumeTemplate || "";
      weeklyTemplate = previousVolume.weeklyTemplate || "";
    }

    series.volumes[newVolumeNumber] = new Volume({
      volumeNumber: newVolumeNumber,
      volumeTemplate: volumeTemplate,
      weeklyTemplate: weeklyTemplate,
    });
    series.selectedVolumeNumber = newVolumeNumber;

    const volumesContainer = document.getElementById("kfbc-volumes-container");
    const volumesInnerContainer = volumesContainer.firstElementChild;
    volumesInnerContainer.appendChild(
      series.volumes[newVolumeNumber].toHtml(series, newVolumeNumber)
    );

    addVolumeToList(volumesList, newVolumeNumber, true);
    Interface.displayVolume(volumesList, series);
  }

  /** Hide all volumes except for the one to show. */
  static displayVolume(volumeList, series) {
    for (const element of this.allVolumes()) {
      const isSelected = volumeList.value === element.id.replace("kfbc-", "");
      element.style.display = isSelected ? "" : "none";
      if (isSelected) {
        series.selectedVolumeNumber = element.id.replace("kfbc-volume", "");
      }
    }

    this.showVolumeSection("volume");

    // Ensure the Volume button is active by default when switching volumes
    setTimeout(() => {
      const volumeButton = document.querySelector("#kfbc-show-volume");
      if (volumeButton && !volumeButton.classList.contains("active")) {
        volumeButton.classList.add("active");
      }
    }, 50);
  }

  // TODO: When updating a chapter number, it needs to update in the dataset and the series object.
  static addNewChapter(series) {
    const selectedVolume = series.selectedVolume();
    const chaptersContainer = document.querySelector(
      `div[id="kfbc-volume${selectedVolume.volumeNumber}"] table[name="kfbc-chapters"]`
    );
    const tableBody = chaptersContainer.getElementsByTagName("tbody")[0];
    let lastChapterNumber = Object.keys(selectedVolume.chapters).pop();
    if (lastChapterNumber === undefined) {
      // Get the last numeric chapter from the prior volume if available.
      if (selectedVolume.volumeNumber - 1 in series.volumes) {
        lastChapterNumber = Object.keys(
          series.volumes[selectedVolume.volumeNumber - 1].chapters
        ).pop();
      }
    }
    let newChapterNumber = 1;
    if (!isNaN(lastChapterNumber)) {
      newChapterNumber = Number(lastChapterNumber) + 1;
    }
    selectedVolume.chapters[newChapterNumber] = new Chapter(newChapterNumber);
    tableBody.appendChild(
      selectedVolume.chapters[newChapterNumber].toHtml(series)
    );
  }

  static addNewVolumeLink(series) {
    // TODO: Use a modal for this.
    let linkAddress = prompt("Enter address to add:");

    if (linkAddress === null) {
      return;
    }

    // TODO: Add to series object.
    addLink(linkAddress);
  }

  static addNewWeek(series) {
    const selectedVolume = series.selectedVolume();
    const weeksContainer = document.querySelector(
      `div[id="kfbc-volume${selectedVolume.volumeNumber}"] table[name="kfbc-weeks"]`
    );
    const tableBody = weeksContainer.getElementsByTagName("tbody")[0];
    // TODO: Handle if there are no prior weeks.
    let lastWeekNumber = Object.keys(selectedVolume.weeks).pop();
    let newWeekNumber = 1;
    if (lastWeekNumber !== undefined) {
      newWeekNumber = Number(lastWeekNumber) + 1;
    }
    // Add a week to the date.
    selectedVolume.weeks[newWeekNumber] = new Week(newWeekNumber);
    if (
      lastWeekNumber !== undefined &&
      isDate(selectedVolume.weeks[lastWeekNumber].startDate)
    ) {
      let thisWeekStartDate = new Date(
        Date.parse(selectedVolume.weeks[lastWeekNumber].startDate) +
          7 * 24 * 60 * 60 * 1000
      );
      selectedVolume.weeks[newWeekNumber].startDate =
        thisWeekStartDate.toISOString();
    }
    tableBody.appendChild(selectedVolume.weeks[newWeekNumber].toHtml(series));
  }

  static removeVolumeLink(element) {
    element.parentNode.parentNode.remove();
  }

  static addNewTemplate() {
    // Add a new template to the templates list.  Ask for template name.

    // Ask for the name of the template.
    // TODO: Disallow any characters that will cause an issue for templates.  Maybe allow only alphanumeric characters?
    let newTemplateName = prompt("Name of new template:");
    if (newTemplateName == null || newTemplateName.trim() === "") {
      return;
    }

    // Remove leading and trailing whitespace to ensure it doesn't cause any issues.
    newTemplateName = newTemplateName.trim();

    addTemplateTable(newTemplateName, "", true);
    addTemplateListItem(newTemplateName, true);
    // Are the two following lines needed?
    const templatesList = document.getElementById("kfbc-templates-list");
    displayTemplate(templatesList);

    // TODO: Add a template to all selects with the name "volumeTemplate".
  }

  static removeSelectedTemplate() {
    // TODO: Remove selected template.
    // TODO: Disable remove button.
    // TODO: Enable remove button when a template has been selected.

    const templatesList = document.getElementById("kfbc-templates-list");

    // Remove the template table.
    const templateTableId = `kfbc-template-${templatesList.value}`;
    const table = document.getElementById(templateTableId);
    if (table != null) {
      table.remove();
    }

    // Remove from the template list.
    for (let i = 0; i < templatesList.length; i++) {
      if (templatesList.options[i].selected) {
        templatesList.remove(i);
        break;
      }
    }

    // Select the first template from the list.
    if (0 < templatesList.childElementCount) {
      templatesList.firstChild.selected = true;
      displayTemplate(templatesList);
    }

    // TODO: Remove the template from all selects with the name "volumeTemplate".
  }
}
