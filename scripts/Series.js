/* eslint-disable no-unused-vars */

/* globals
  confirm,
  displayVolume,
  ErrorMessage,
  Interface,
  isDate,
  loadFromFileText,
  localStorage,
  storagePrefix,
  Template,
  Volume
*/

/**
 * A series contains one or more volumes.
 */
class Series {
  constructor(data = {}) {
    this.bookTitle = data.bookTitle ?? "";
    this.bookEmoji = data.bookEmoji ?? "";
    this.bookClub = data.bookClub ?? "";
    this.seriesHomeThread = data.seriesHomeThread ?? null;
    this.shortDateFormat = data.shortDateFormat ?? "";
    this.longDateFormat = data.longDateFormat ?? "";
    this.chapterNumberPrefix = data.chapterNumberPrefix ?? "";
    this.chapterNumberSuffix = data.chapterNumberSuffix ?? "";
    this.volumes = data.volumes ?? {};
    this.templates = data.templates ?? {};
    this.vocabularySheet = data.vocabularySheet ?? {};
    this.selectedVolumeNumber = data.selectedVolumeNumber ?? -1;
  }

  static fromJson(json) {
    const processedJson = {
      ...json,
      volumes: json.volumes
        ? EntityUtils.mapEntities(json.volumes, Volume.fromJson, "volumeNumber")
        : { 1: new Volume({ volumeNumber: 1 }) },
    };

    return EntityUtils.fromJson(Series, processedJson);
  }

  static load(seriesTitle) {
    try {
      // Load a blank entry if there is no title.
      if (seriesTitle === "") {
        return this.fromJson({});
      }

      const stored = localStorage.getItem(`${storagePrefix}${seriesTitle}`);
      if (!stored) {
        console.warn(`No data found for series: ${seriesTitle}`);
        return this.fromJson({});
      }

      const parsed = JSON.parse(stored);
      return this.fromJson(parsed);
    } catch (error) {
      console.error("Failed to load series from storage:", error);
      ErrorMessage.handleError(error, "Loading series data");
      return this.fromJson({});
    }
  }

  selectedVolume() {
    if (this.selectedVolumeNumber === -1) {
      this.selectedVolumeNumber = Object.keys(this.volumes).pop();
    }
    return this.volumes[this.selectedVolumeNumber] || null;
  }

  /**
   * The current volume being read, based on today's date.
   * @returns The current volume or next volume if there is no current.
   */
  currentVolume() {
    const today = new Date();
    let soonestVolume = null;
    let soonestFutureVolume = null;

    for (const volume of Object.values(this.volumes)) {
      const startDate = volume.startDate();
      if (!isDate(startDate)) continue;

      const volumeDate = Date.parse(startDate);
      if (today < volumeDate) {
        soonestFutureVolume ??= volume;
      } else {
        soonestVolume = volume;
      }
    }

    return soonestVolume || soonestFutureVolume;
  }

  /**
   * The next volume to be read, based on today's date.
   * @returns The next volume to be read.
   */
  nextVolume() {
    const today = new Date();
    const oldestDate = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);

    return Object.values(this.volumes)
      .filter((volume) => {
        const startDate = volume.startDate();
        return isDate(startDate) && new Date(startDate) >= oldestDate;
      })
      .reduce((soonest, volume) => {
        if (!soonest) return volume;
        return new Date(volume.startDate()) < new Date(soonest.startDate())
          ? volume
          : soonest;
      }, null);
  }

  /**
   * Creates an HTML <select> containing a list of available templates.
   * @param {*} templateTypeName The ID and name to assign the <select> element.
   * @param {*} selectedItemText The template to show as the selected value.
   * @returns HTML select element.
   */
  templatesToHtml(templateTypeID, templateTypeName, selectedItemText) {
    const selectElement = Object.assign(document.createElement("select"), {
      id: `kfbc-${templateTypeID}`,
      name: templateTypeName,
      value: selectedItemText,
    });

    // Add blank option and template options
    selectElement.appendChild(document.createElement("option"));
    Object.keys(this.templates).forEach((templateName) => {
      const option = Object.assign(document.createElement("option"), {
        textContent: templateName,
        value: templateName,
      });
      selectElement.appendChild(option);
    });

    selectElement.value = selectedItemText;
    return selectElement;
  }

  // Sync methods now use shared utilities from SyncUtils
  syncValue(object, validator = null) {
    return SyncUtils.createSyncHandler(object, validator);
  }

  syncChecked(object) {
    return SyncUtils.createCheckboxSyncHandler(object);
  }

  syncValueDebounced(object, validator = null, delay = 300) {
    return SyncUtils.createDebouncedSyncHandler(object, validator, delay);
  }

  toHtml() {
    // When creating a new series, why all values undefined?
    if (this.vocabularySheet === undefined) {
      this.bookTitle = "";
      this.bookEmoji = "";
      this.bookClub = "";
      this.seriesHomeThread = null;
      this.shortDateFormat = "";
      this.longDateFormat = "";
      this.chapterNumberPrefix = "";
      this.chapterNumberSuffix = "";
      this.volumes = {};
      this.templates = {};
      this.vocabularySheet = {};
      this.selectedVolumeNumber = -1;
    }

    const contentElement = Interface.createDiv("content");

    // Add buttons.
    const seriesButtonsDiv = Interface.createDiv("series-buttons");
    seriesButtonsDiv.appendChild(
      Interface.createButton("show-series", "Series", () => {
        Interface.showSeriesSection("series");
      })
    );
    // Create Volumes button with dropdown
    const currentSeries = this; // Store reference for event handlers
    const volumesDropdownContainer = document.createElement("div");
    volumesDropdownContainer.className = "kfbc-dropdown";
    volumesDropdownContainer.id = "kfbc-volumes-dropdown";

    const showVolumesButton = Interface.createButton(
      "show-volumes",
      "Volumes",
      () => {
        Interface.showSeriesSection("volumes");
      }
    );
    showVolumesButton.classList.add("active", "kfbc-dropdown-button");

    // Add dropdown arrow
    const dropdownArrow = document.createElement("span");
    dropdownArrow.className = "kfbc-dropdown-arrow";
    dropdownArrow.innerHTML = "▼";
    showVolumesButton.appendChild(dropdownArrow);

    // Create dropdown menu
    const dropdownMenu = document.createElement("div");
    dropdownMenu.className = "kfbc-dropdown-menu";
    dropdownMenu.id = "kfbc-volumes-dropdown-menu";

    const addVolumeOption = document.createElement("button");
    addVolumeOption.className = "kfbc-dropdown-item";
    addVolumeOption.textContent = "➕ Add a Volume";
    addVolumeOption.addEventListener("click", (e) => {
      e.stopPropagation();
      Interface.addNewVolume(currentSeries);
      dropdownMenu.style.display = "none";
    });

    dropdownMenu.appendChild(addVolumeOption);

    // Handle dropdown arrow click
    dropdownArrow.addEventListener("click", (e) => {
      e.stopPropagation();
      const isVisible = dropdownMenu.style.display === "block";
      dropdownMenu.style.display = isVisible ? "none" : "block";
    });

    // Hide dropdown when clicking outside
    document.addEventListener("click", (e) => {
      if (!volumesDropdownContainer.contains(e.target)) {
        dropdownMenu.style.display = "none";
      }
    });

    volumesDropdownContainer.appendChild(showVolumesButton);
    volumesDropdownContainer.appendChild(dropdownMenu);
    seriesButtonsDiv.appendChild(volumesDropdownContainer);
    seriesButtonsDiv.appendChild(
      Interface.createButton("show-templates", "Templates", () => {
        Interface.showSeriesSection("templates");
      })
    );
    seriesButtonsDiv.appendChild(
      Interface.createButton("show-vocabulary", "Vocabulary", () => {
        Interface.showSeriesSection("vocabulary");
      })
    );

    contentElement.appendChild(seriesButtonsDiv);

    // Add series section.
    const seriesDiv = Interface.createDiv("series", "none");
    seriesDiv.appendChild(Interface.createLabel("book-title", "Title"));
    const titleInput = ValidationHelper.createValidatedInput(
      "book-title",
      "bookTitle",
      this.bookTitle,
      this,
      this.syncValueDebounced,
      Validators.presets.requiredText,
      { type: "text", required: true, maxLength: 200, debounce: true }
    );
    seriesDiv.appendChild(titleInput);

    seriesDiv.appendChild(Interface.createLabel("book-emoji", "Emoji"));
    const emojiInput = ValidationHelper.createValidatedInput(
      "book-emoji",
      "bookEmoji",
      this.bookEmoji,
      this,
      this.syncValue,
      Validators.presets.optionalText,
      { type: "text", maxLength: 10, placeholder: "📚" }
    );
    seriesDiv.appendChild(emojiInput);

    seriesDiv.appendChild(Interface.createLabel("book-club", "Club"));

    const bookClubOptions = [
      { value: "", text: "" },
      { value: "abbc", text: "Absolute Beginner" },
      { value: "bbc", text: "Beginner" },
      { value: "ibc", text: "Intermediate Book" },
      { value: "imc", text: "Intermediate Manga" },
      { value: "abc", text: "Advanced" },
    ];

    const bookClubSelect = Object.assign(document.createElement("select"), {
      id: "kfbc-book-club",
      name: "bookClub",
    });

    bookClubOptions.forEach(({ value, text }) => {
      const option = Object.assign(document.createElement("option"), {
        value,
        textContent: text,
      });
      bookClubSelect.appendChild(option);
    });

    // Set the selected value after options are added
    bookClubSelect.value = this.bookClub;
    bookClubSelect.addEventListener("input", this.syncValue(this));
    seriesDiv.appendChild(bookClubSelect);

    seriesDiv.appendChild(
      Interface.createLabel("series-home-thread", "Home Thread")
    );
    seriesDiv.appendChild(
      ValidationHelper.createValidatedInput(
        "series-home-thread",
        "seriesHomeThread",
        this.seriesHomeThread,
        this,
        this.syncValue,
        Validators.presets.optionalText,
        { placeholder: "Thread ID or URL" }
      )
    );

    seriesDiv.appendChild(
      Interface.createLabel("short-date-format", "Short date format")
    );
    seriesDiv.appendChild(
      ValidationHelper.createValidatedInput(
        "short-date-format",
        "shortDateFormat",
        this.shortDateFormat,
        this,
        this.syncValue,
        Validators.presets.optionalText,
        { placeholder: "MM/DD/YYYY" }
      )
    );

    seriesDiv.appendChild(
      Interface.createLabel("long-date-format", "Long date format")
    );
    seriesDiv.appendChild(
      ValidationHelper.createValidatedInput(
        "long-date-format",
        "longDateFormat",
        this.longDateFormat,
        this,
        this.syncValue,
        Validators.presets.optionalText,
        { placeholder: "MMMM DD, YYYY" }
      )
    );

    seriesDiv.appendChild(
      Interface.createLabel("chapter-number-prefix", "Chapter # prefix")
    );
    seriesDiv.appendChild(
      ValidationHelper.createValidatedInput(
        "chapter-number-prefix",
        "chapterNumberPrefix",
        this.chapterNumberPrefix,
        this,
        this.syncValue,
        Validators.presets.optionalText,
        { placeholder: "Chapter " }
      )
    );

    seriesDiv.appendChild(
      Interface.createLabel("chapter-number-suffix", "Chapter # suffix")
    );
    seriesDiv.appendChild(
      ValidationHelper.createValidatedInput(
        "chapter-number-suffix",
        "chapterNumberSuffix",
        this.chapterNumberSuffix,
        this,
        this.syncValue,
        Validators.presets.optionalText,
        { placeholder: "" }
      )
    );
    contentElement.appendChild(seriesDiv);

    // Add vocabulary section.
    const vocabularyDiv = Interface.createDiv("vocabulary");
    vocabularyDiv.style.display = "none";

    const showTitleRowLabel = Interface.createLabel("show-title-row");
    vocabularyDiv.appendChild(showTitleRowLabel);
    showTitleRowLabel.appendChild(
      Interface.createInput(
        "show-title-row",
        "showTitleRow",
        this.vocabularySheet.showTitleRow,
        this.syncValue(this.vocabularySheet),
        "checkbox"
      )
    );
    showTitleRowLabel.appendChild(document.createTextNode(" Show title row"));
    vocabularyDiv.appendChild(showTitleRowLabel);

    const useBandingLabel = Interface.createLabel("use-banding");
    vocabularyDiv.appendChild(useBandingLabel);
    useBandingLabel.appendChild(
      Interface.createInput(
        "use-banding",
        "useBanding",
        this.vocabularySheet.useBanding,
        this.syncValue(this.vocabularySheet),
        "checkbox"
      )
    );
    useBandingLabel.appendChild(
      document.createTextNode(" Alternate row colors")
    );
    vocabularyDiv.appendChild(useBandingLabel);

    const colorUnsureUnknownLabel = Interface.createLabel(
      "color-unsure-unknown"
    );
    vocabularyDiv.appendChild(colorUnsureUnknownLabel);
    colorUnsureUnknownLabel.appendChild(
      Interface.createInput(
        "color-unsure-unknown",
        "colorUnsureUnknown",
        this.vocabularySheet.colorUnsureUnknown,
        this.syncValue(this.vocabularySheet),
        "checkbox"
      )
    );
    colorUnsureUnknownLabel.appendChild(
      document.createTextNode(" Color unsure and unknown")
    );
    vocabularyDiv.appendChild(colorUnsureUnknownLabel);

    const colorPageNumbersLabel = Interface.createLabel("color-page-numbers");
    colorPageNumbersLabel.setAttribute("for", "kfbc-color-page-numbers");
    vocabularyDiv.appendChild(colorPageNumbersLabel);
    colorPageNumbersLabel.appendChild(
      Interface.createInput(
        "color-page-numbers",
        "colorPageNumbers",
        this.vocabularySheet.colorPageNumbers,
        this.syncValue(this.vocabularySheet),
        "checkbox"
      )
    );
    colorPageNumbersLabel.appendChild(
      document.createTextNode(" Color page numbers")
    );
    vocabularyDiv.appendChild(colorPageNumbersLabel);

    contentElement.appendChild(vocabularyDiv);

    // Add volumes section.
    const volumesDiv = Interface.createDiv("volumes");
    volumesDiv.style.display = "grid"; // none
    const currentVolume = this.currentVolume();

    const volumeButtonsDiv = Interface.createDiv("volume-buttons");

    // Create volume dropdown
    const volumeSelect = Object.assign(document.createElement("select"), {
      id: "kfbc-volumes-list",
    });
    volumeSelect.addEventListener("change", () =>
      Interface.displayVolume(volumeSelect, this)
    );

    volumeSelect.append(
      ...Object.entries(this.volumes).map(([volumeNumber, volume]) =>
        Object.assign(document.createElement("option"), {
          value: `volume${volumeNumber}`,
          textContent: `Volume ${volumeNumber}`,
          selected: currentVolume?.volumeNumber == volumeNumber,
        })
      )
    );

    // Add volume dropdown to navigation
    volumeButtonsDiv.appendChild(volumeSelect);

    const volumeButtons = [
      {
        id: "show-volume",
        text: "Volume",
        action: () => Interface.showVolumeSection("volume", this),
      },
      {
        id: "show-volume-links",
        text: "Links",
        action: () => Interface.showVolumeSection("links", this),
      },
      {
        id: "show-chapters",
        text: "Chapters",
        action: () => Interface.showVolumeSection("chapters", this),
      },
      {
        id: "show-weeks",
        text: "Weeks",
        action: () => Interface.showVolumeSection("weeks", this),
      },
      {
        id: "add-new-volume-link",
        text: "➕ Add a link",
        action: () => Interface.addNewVolumeLink(this),
        display: "none",
      },
      {
        id: "add-new-chapter",
        text: "➕ Add a chapter",
        action: () => Interface.addNewChapter(this),
        display: "none",
      },
      {
        id: "add-new-week",
        text: "➕ Add a week",
        action: () => Interface.addNewWeek(this),
        display: "none",
      },
    ];

    volumeButtonsDiv.append(
      ...volumeButtons.map(({ id, text, action, display }) =>
        Interface.createButton(id, text, action, display || "")
      )
    );

    // Set the Volume button as active by default
    const volumeButton = volumeButtonsDiv.querySelector("#kfbc-show-volume");
    if (volumeButton) {
      volumeButton.classList.add("active");
    }

    volumesDiv.appendChild(volumeButtonsDiv);

    const volumesContainer = Interface.createDiv("volumes-container");
    const volumesInnerContainer = Interface.createDiv();

    for (const [volumeNumber, volume] of Object.entries(this.volumes)) {
      const currentVolumeNumber =
        currentVolume !== null ? currentVolume.volumeNumber : volumeNumber;
      volumesInnerContainer.appendChild(
        volume.toHtml(this, currentVolumeNumber)
      );
    }

    volumesContainer.appendChild(volumesInnerContainer);
    volumesDiv.appendChild(volumesContainer);

    contentElement.appendChild(volumesDiv);

    // Add templates section.
    const templatesDiv = Interface.createDiv("templates", "none");

    const templateDiv = Interface.createDiv("add-new-template-container");
    templateDiv.appendChild(document.createTextNode("Template: "));
    const templatesListSelect = Object.assign(
      document.createElement("select"),
      {
        id: "kfbc-templates-list",
      }
    );

    templatesListSelect.append(
      ...Object.entries(this.templates).map(([templateName]) =>
        Object.assign(document.createElement("option"), {
          value: templateName.replaceAll(" ", ""),
          textContent: templateName,
        })
      )
    );
    templatesListSelect.addEventListener("input", () => {
      const templateKey = `kfbc-template-${templatesListSelect.value}`;
      const templateName =
        templatesListSelect.options[templatesListSelect.selectedIndex].text;
      const templateTables = document
        .getElementById("kfbc-template-tables")
        .getElementsByTagName("table");
      for (const templateTable of templateTables) {
        templateTable.style.display =
          templateTable.id === templateKey ? "table" : "none";
      }
    });
    templateDiv.appendChild(templatesListSelect);
    templateDiv.appendChild(
      Interface.createButton("add-new-template", "➕ Add a template", () => {
        Interface.addNewTemplate();
      })
    );
    templateDiv.appendChild(
      Interface.createButton(
        "remove-selected-template",
        "➖ Remove selected template",
        () => {
          Interface.removeSelectedTemplate();
        }
      )
    );
    templatesDiv.appendChild(templateDiv);

    const templateTablesDiv = Interface.createDiv("template-tables");

    const firstTemplateName = Object.keys(this.templates)[0];
    for (const [templateName, templateMarkdown] of Object.entries(
      this.templates
    )) {
      templateTablesDiv.appendChild(
        Template.toHtml(
          templateName,
          templateMarkdown,
          templateName === firstTemplateName,
          series
        )
      );
    }

    templatesDiv.appendChild(templateTablesDiv);

    contentElement.appendChild(templatesDiv);

    // Initialize keyboard navigation for all tables after content is built
    setTimeout(() => {
      TableNavigator.enableAllNavigation();
    }, 0);

    return contentElement;
  }

  /**
   * Saves book club information in JSON format.
   */
  download() {
    ErrorMessage.clear();

    if (!this.bookTitle) {
      ErrorMessage.error("Cannot save without a series title.");
      return;
    }

    try {
      const filename = this.bookTitle;
      const text = JSON.stringify(this, null, 2); // Pretty print JSON

      // Create and trigger download
      const element = Object.assign(document.createElement("a"), {
        href: `data:application/json;charset=utf-8,${encodeURIComponent(text)}`,
        download: `${filename}.json`,
        style: { display: "none" },
      });

      document.body.appendChild(element);
      element.click();
      document.body.removeChild(element);

      ErrorMessage.success("File downloaded successfully");
    } catch (error) {
      ErrorMessage.handleError(error, "Downloading series file");
    }
  }

  save() {
    ErrorMessage.clear();

    if (!this.bookTitle) {
      ErrorMessage.error("Cannot save without a series title.");
      return;
    }

    try {
      const bookList = document.getElementById("kfbc-book-list");
      if (!bookList) {
        throw new Error("Book list element not found");
      }

      const storageKey = `${storagePrefix}${this.bookTitle}`;
      const serialized = JSON.stringify(this);

      // Check if localStorage is available and has space
      if (typeof Storage === "undefined") {
        throw new Error("Local storage is not supported");
      }

      // Add a new entry to the dropdown list.
      const isNewSeries = bookList.selectedIndex === 0;
      if (isNewSeries) {
        let listAlreadyContainsBook = false;
        for (let i = 0; i < bookList.length; ++i) {
          if (bookList[i].value === this.bookTitle) {
            listAlreadyContainsBook = true;
            break;
          }
        }
        if (listAlreadyContainsBook) {
          const response = confirm(
            "There is already an entry for this book/series stored in the browser.  This entry will be replaced by the displayed book/series."
          );
          if (response) {
            bookList.value = this.bookTitle;
          } else {
            ErrorMessage.warning("Save to browser cancelled.");
            return;
          }
        }
      }

      const titleChanged =
        bookList.selectedIndex !== 0 && bookList.value !== this.bookTitle;

      // If the title changed, delete the old entry and update the book list.
      if (titleChanged) {
        this.deleteFromStorage(false);
      }

      // Save to localStorage
      localStorage.setItem(storageKey, serialized);

      if (titleChanged || isNewSeries) {
        // Add and select new book list entry
        bookList.appendChild(
          Object.assign(document.createElement("option"), {
            textContent: this.bookTitle,
          })
        );
        bookList.value = this.bookTitle;
      }

      ErrorMessage.success("Series saved successfully");
    } catch (error) {
      ErrorMessage.handleError(error, "Saving series");
    }
  }

  deleteFromStorage(clearValues) {
    ErrorMessage.clear();

    const bookList = document.getElementById("kfbc-book-list");

    if (!clearValues) {
      const response = confirm(
        `The entry ${bookList.value} will be deleted from the browser.`
      );
      if (!response) {
        ErrorMessage.set("Delete from browser cancelled.");
        return;
      }
    }

    localStorage.removeItem(`${storagePrefix}${bookList.value}`);

    bookList.remove(bookList.selectedIndex);
    bookList.selectedIndex = 0;
    if (clearValues) {
      loadFromFileText("{}");
      Interface.refreshButtons();
    }
  }
}
