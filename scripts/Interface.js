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
  static createDiv(id = "", display = "block") {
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
    const input = document.createElement("input");
    input.setAttribute("id", `kfbc-${id}`);
    input.setAttribute("name", name);
    input.setAttribute("type", type);

    if (type === "checkbox") {
      input.checked = value;
    } else {
      input.value = value;
    }

    // Add validation attributes if provided
    if (options.required) {
      input.setAttribute("required", "required");
    }
    if (options.placeholder) {
      input.setAttribute("placeholder", options.placeholder);
    }
    if (options.maxLength) {
      input.setAttribute("maxlength", options.maxLength);
    }
    if (options.min !== undefined) {
      input.setAttribute("min", options.min);
    }
    if (options.max !== undefined) {
      input.setAttribute("max", options.max);
    }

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
    const label = document.createElement("label");
    label.setAttribute("for", `kfbc-${forId}`);
    label.textContent = text;
    return label;
  }

  /** Streamlined creation of button elements. */
  static createButton(id, text, inputHandler, display = "") {
    const button = Object.assign(document.createElement("button"), {
      id: `kfbc-${id}`,
      textContent: text,
      onclick: inputHandler
    });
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
    wrapper.appendChild(this.createInput(
      inputConfig.id,
      inputConfig.name,
      inputConfig.value,
      inputConfig.handler,
      inputConfig.type,
      inputConfig.options
    ));
    return wrapper;
  }

  /** Create multiple buttons from configuration array */
  static createButtonGroup(buttonConfigs, containerClass = "") {
    const container = this.createDiv("", "block");
    if (containerClass) container.className = containerClass;
    
    buttonConfigs.forEach(config => {
      container.appendChild(this.createButton(
        config.id,
        config.text,
        config.action,
        config.display
      ));
    });
    
    return container;
  }

  static showBookList() {
    // TODO: Have a "new series" button that clears out current fields.  Need to request series name which cannot(?) be
    // changed after.  Or allow name change, but then the key changes, so the old entry needs to be removed at the time
    // of saving.
    const keys = Object.keys(localStorage);
    const bookList = document.getElementById("kfbc-book-list");

    for (let key of keys) {
      if (!key.startsWith(storagePrefix)) {
        continue;
      }
      if (localStorage.getItem(key) == null) {
        continue;
      }
      const value = JSON.parse(localStorage.getItem(key));

      const bookEntry = document.createElement("option");
      bookEntry.textContent = value.bookTitle;
      bookList.appendChild(bookEntry);
    }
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
    volumes.querySelector('div[id="kfbc-series"]').style.display = "none";
    volumes.querySelector('div[id="kfbc-volumes"]').style.display = "none";
    volumes.querySelector('div[id="kfbc-templates"]').style.display = "none";
    volumes.querySelector('div[id="kfbc-vocabulary"]').style.display = "none";

    volumes
      .querySelector('button[id="kfbc-show-series"]')
      .style.removeProperty("color");
    volumes
      .querySelector('button[id="kfbc-show-volumes"]')
      .style.removeProperty("color");
    volumes
      .querySelector('button[id="kfbc-show-templates"]')
      .style.removeProperty("color");
    volumes
      .querySelector('button[id="kfbc-show-vocabulary"]')
      .style.removeProperty("color");

    volumes.querySelector(`div[id="kfbc-${sectionToShow}"]`).style.display =
      "grid";
    volumes.querySelector(
      `button[id="kfbc-show-${sectionToShow}"]`
    ).style.color = "blue";
  }

  static showVolumeSection(sectionToShow, seriesREMOVEME) {
    const volumeNumber = document.getElementById("kfbc-volumes-list").value.replace("volume", "");
    const volume = series.volumes[volumeNumber];

    // Hide all volume sections
    ["volume", "links", "chapters", "weeks"].forEach(name => {
      const element = document.querySelector(`div[id="kfbc-volume${volume.volumeNumber}"] div[name="kfbc-${name}"]`);
      if (element) element.style.display = "none";
    });

    // Hide all add buttons
    const addButtons = ["kfbc-add-new-volume-link", "kfbc-add-new-chapter", "kfbc-add-new-week"];
    addButtons.forEach(id => {
      const button = document.getElementById(id);
      if (button) button.style.display = "none";
    });

    // Show appropriate add button and set display style
    const sectionConfig = {
      links: { button: "kfbc-add-new-volume-link", display: "block" },
      chapters: { button: "kfbc-add-new-chapter", display: "block" },
      weeks: { button: "kfbc-add-new-week", display: "block" },
      volume: { display: "grid" }
    };

    const config = sectionConfig[sectionToShow] || { display: "grid" };
    
    if (config.button) {
      const button = document.getElementById(config.button);
      if (button) button.style.removeProperty("display");
    }

    const targetElement = document.querySelector(`div[id="kfbc-volume${volume.volumeNumber}"] div[name="kfbc-${sectionToShow}"]`);
    if (targetElement) targetElement.style.display = config.display;
  }

  static allVolumes() {
    return document.getElementsByClassName("volumeContainer");
  }

  /** Returns the current volume's container element. */
  static currentVolume() {
    return Array.from(this.allVolumes()).find(element => element.style.display !== "none");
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

    series.volumes[newVolumeNumber] = new Volume(newVolumeNumber);
    series.selectedVolumeNumber = newVolumeNumber;

    const volumesElement = document.getElementById("kfbc-volumes-container");
    volumesElement.appendChild(
      series.volumes[newVolumeNumber].toHtml(series, newVolumeNumber)
    );

    addVolumeToList(volumesList, newVolumeNumber, true);
    Interface.displayVolume(volumesList, series);
  }

  /** Hide all volumes except for the one to show. */
  static displayVolume(volumeList, series) {
    Array.from(this.allVolumes()).forEach(element => {
      const isSelected = volumeList.value === element.id;
      element.style.display = isSelected ? "" : "none";
      if (isSelected) {
        series.selectedVolumeNumber = element.id.replace("volume", "");
      }
    });

    this.showVolumeSection("volume");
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
    for (var i = 0; i < templatesList.length; i++) {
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
