/* eslint-disable no-unused-vars */

/* globals
  Chapter,
  Interface,
  Week
*/

class Volume {
  constructor(volumeNumber) {
    this.volumeNumber = volumeNumber.toString();
    this.volumeHomeThread = "";
    this.coverImage = "";
    this.vocabularyList = "";
    this.volumeTemplate = "";
    this.weeklyTemplate = "";
    // this.links = []
    this.chapters = {};
    this.weeks = {};
  }

  static fromJson(json) {
    const volume = new Volume(json.volumeNumber);
    
    Object.assign(volume, {
      volumeHomeThread: json.volumeHomeThread,
      coverImage: json.coverImage,
      vocabularyList: json.vocabularyList,
      volumeTemplate: json.volumeTemplate,
      weeklyTemplate: json.weeklyTemplate
    });

    // Process chapters and weeks
    Object.entries(json.chapters || {}).forEach(([, chapterJson]) => {
      const chapter = Chapter.fromJson(chapterJson);
      volume.chapters[chapter.chapterNumber] = chapter;
    });

    Object.entries(json.weeks || {}).forEach(([, weekJson]) => {
      const week = Week.fromJson(weekJson);
      volume.weeks[week.weekNumber] = week;
    });

    return volume;
  }

  currentWeek() {
    const today = new Date();
    const sixDays = 6 * 24 * 60 * 60 * 1000;
    const oldestDate = new Date(today.getTime() - sixDays);
    const newestDate = new Date(today.getTime() + sixDays);

    return Object.values(this.weeks).find(week => {
      const weekDate = new Date(Date.parse(week.startDate));
      return weekDate > oldestDate && weekDate < newestDate;
    });
  }

  startDate() {
    const sortedWeekKeys = Object.keys(this.weeks).sort();
    return sortedWeekKeys.length > 0 ? this.weeks[sortedWeekKeys[0]].startDate : undefined;
  }

  // Use shared sync utilities
  syncValue(object, validator = null) {
    return SyncUtils.createSyncHandler(object, validator);
  }

  syncValueDebounced(object, validator = null, delay = 300) {
    return SyncUtils.createDebouncedSyncHandler(object, validator, delay);
  }

  toHtml(series, currentVolumeNumber) {
    const volumeDiv = Interface.createDiv(`volume${this.volumeNumber}`);
    volumeDiv.classList.add("kfbc-volume-container");
    // Hide if not the current volume.
    if (this.volumeNumber != currentVolumeNumber) {
      volumeDiv.style.display = "none";
    }

    const volumeDetailsDiv = Interface.createDiv();
    volumeDetailsDiv.setAttribute("name", "kfbc-volume");
    volumeDetailsDiv.style.display = "grid";

    volumeDetailsDiv.appendChild(
      Interface.createLabel("volume-number", "Volume Number")
    );
    volumeDetailsDiv.appendChild(
      ValidationHelper.createValidatedInput(
        "volume-number",
        "volumeNumber",
        this.volumeNumber,
        this,
        this.syncValue,
        (input) => Validators.presets.requiredNumber(input, { min: 1 }),
        { type: "text", required: true }
      )
    );

    volumeDetailsDiv.appendChild(
      Interface.createLabel("volume-home-thread", "Thread")
    );
    volumeDetailsDiv.appendChild(
      ValidationHelper.createValidatedInput(
        "volume-home-thread",
        "volumeHomeThread",
        this.volumeHomeThread,
        this,
        this.syncValue,
        Validators.presets.optionalText,
        { placeholder: "Thread ID or URL" }
      )
    );

    volumeDetailsDiv.appendChild(
      Interface.createLabel("cover-image", "Cover Image")
    );
    volumeDetailsDiv.appendChild(
      ValidationHelper.createValidatedInput(
        "cover-image",
        "coverImage",
        this.coverImage,
        this,
        this.syncValueDebounced,
        Validators.presets.url,
        { type: "url", placeholder: "https://...", debounce: true }
      )
    );

    volumeDetailsDiv.appendChild(
      Interface.createLabel("vocabulary-list", "Vocabulary List")
    );
    volumeDetailsDiv.appendChild(
      ValidationHelper.createValidatedInput(
        "vocabulary-list",
        "vocabularyList",
        this.vocabularyList,
        this,
        this.syncValueDebounced,
        Validators.presets.url,
        { type: "url", placeholder: "https://...", debounce: true }
      )
    );

    volumeDetailsDiv.appendChild(
      Interface.createLabel("volume-template", "Volume Template")
    );
    const volumeTemplates = series.templatesToHtml(
      "volume-template",
      "volumeTemplate",
      this.volumeTemplate
    );
    volumeTemplates.addEventListener("change", this.syncValue(this));
    volumeDetailsDiv.appendChild(volumeTemplates);

    volumeDetailsDiv.appendChild(
      Interface.createLabel("weekly-template", "Weekly Template")
    );
    const weeklyTemplates = series.templatesToHtml(
      "weekly-template",
      "weeklyTemplate",
      this.weeklyTemplate
    );
    weeklyTemplates.addEventListener("change", this.syncValue(this));
    volumeDetailsDiv.appendChild(weeklyTemplates);

    volumeDiv.appendChild(volumeDetailsDiv);

    // TODO: Add links section.

    // Chapters
    const chaptersDiv = Interface.createDiv();
    chaptersDiv.setAttribute("name", "kfbc-chapters");
    chaptersDiv.style.display = "none";
    const chaptersTable = document.createElement("table");
    chaptersTable.setAttribute("name", "kfbc-chapters");

    const chaptersTableHead = document.createElement("thead");

    const chaptersHeaderRow = document.createElement("tr");
    const chapterHeaders = ["Number", "Title", "Remove"];
    chapterHeaders.forEach((headerText) => {
      const headerElement = document.createElement("th");
      headerElement.textContent = headerText;
      chaptersHeaderRow.appendChild(headerElement);
    });
    chaptersTableHead.append(chaptersHeaderRow);
    chaptersTable.appendChild(chaptersTableHead);

    const chaptersTableBody = document.createElement("tbody");
    for (const [chapterNumber, chapter] of Object.entries(this.chapters)) {
      chaptersTableBody.appendChild(chapter.toHtml(series));
    }
    chaptersTable.appendChild(chaptersTableBody);
    chaptersDiv.appendChild(chaptersTable);
    volumeDiv.appendChild(chaptersDiv);

    // Weeks
    const weeksDiv = Interface.createDiv();
    weeksDiv.setAttribute("name", "kfbc-weeks");
    weeksDiv.style.display = "none";
    const weeksTable = document.createElement("table");
    weeksTable.setAttribute("name", "kfbc-weeks");

    const weeksTableHead = document.createElement("thead");

    const weeksHeaderRow = document.createElement("tr");
    const weekHeaders = [
      "Week",
      "Thread",
      "Start Date",
      "Chapters",
      "Start Page",
      "End Page",
      "Remove",
    ];
    weekHeaders.forEach((headerText) => {
      const headerElement = document.createElement("th");
      headerElement.textContent = headerText;
      weeksHeaderRow.appendChild(headerElement);
    });
    weeksTableHead.appendChild(weeksHeaderRow);
    weeksTable.appendChild(weeksTableHead);

    const weeksTableBody = document.createElement("tbody");
    for (const [weekNumber, week] of Object.entries(this.weeks)) {
      weeksTableBody.appendChild(week.toHtml(series));
    }
    weeksTable.appendChild(weeksTableBody);
    weeksDiv.appendChild(weeksTable);
    volumeDiv.appendChild(weeksDiv);

    return volumeDiv;
  }
}
