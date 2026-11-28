// ==UserScript==
// @name         Book Club Manager
// @version      2.0.0
// @description  Management tool for running a book club on a Discourse forum.
// @namespace    https://kurifuri.com/
// @license MIT
// @match        https://community.wanikani.com/*
// @match        https://forums.learnnatively.com/*
// @grant      GM_addStyle
// ==/UserScript==

(function () {
  ("use strict");

  // Embedded CSS styles
  GM_addStyle(`
body#kfbc-form {
  height: 100vh;
}

#kfbc-form select:not(#kfbc-volumes-list) {
  height: 1.5em;
}
#kfbc-form
  button:not(#kfbc-series-buttons button):not(#kfbc-volume-buttons button) {
  height: 1.7em;
}
#kfbc-form #kfbc-add-new-template-container button {
  margin-left: 4px;
}

#kfbc-form #kfbc-layout {
  display: grid;
  grid-template-columns: min-content auto;
  grid-template-rows: min-content auto;
  grid-column-gap: 0px;
  grid-row-gap: 0px;
}
#kfbc-form #kfbc-target {
  grid-area: 1 / 1 / 2 / 2;
}
#kfbc-form #kfbc-buttons {
  grid-area: 2 / 1 / 3 / 2;
}
#kfbc-form #kfbc-content {
  grid-area: 1 / 2 / 4 / 3;
  padding-left: 15px;
}

#kfbc-form #kfbc-buttons button {
  height: 2em;
  width: 100%;
  margin-bottom: 5px;
}

/* Top buttons styling */
#kfbc-form #kfbc-top-buttons button {
  height: 1.7em;
  font-size: 0.85em;
  padding: 0.2em 0.5em;
  white-space: nowrap;
}

#kfbc-form #kfbc-errors {
  flex: 1;
  min-width: 0;
}

#kfbc-form #kfbc-volumes {
  margin-top: 1em;
}
/* Removed - now handled by navigation-specific styles */

#kfbc-form #kfbc-templates {
  margin-top: 1em;
}
#kfbc-form #kfbc-template-tables {
  padding: 0 10px;
}
#kfbc-form #kfbc-add-new-template-container {
  margin-bottom: 3px;
}
#kfbc-form #kfbc-templates td {
  vertical-align: top;
}
#kfbc-form #kfbc-form summary:hover,
#kfbc-form .kfbc-clickable {
  cursor: pointer;
}

#kfbc-form label:after {
  content: ":";
}
#kfbc-form #kfbc-vocabulary label:after {
  content: "";
}

/* Website icons */

#kfbc-form .kfbc-favicon {
  background-size: 16px;
  background-repeat: no-repeat;
  background-position: left;
  min-height: 16px;
  padding-left: 20px;
}

#kfbc-form .kfbc-favicon.kfbc-amazon {
  background-image: url("https://www.amazon.com/favicon.ico");
}
#kfbc-form .kfbc-favicon.kfbc-book-walker {
  background-image: url("https://bookwalker.jp/favicon.ico");
}
#kfbc-form .kfbc-favicon.kfbc-cd-japan {
  background-image: url("https://www.cdjapan.co.jp/favicon.ico");
}
#kfbc-form .kfbc-favicon.kobo,
.kfbc-favicon.kfbc-rakuten {
  background-image: url("https://www.rakuten.com/favicon.ico");
}
#kfbc-form .kfbc-favicon.kfbc-natively {
  background-image: url("https://d1sbtzet6n43nd.cloudfront.net/favicon_io/favicon-32x32.35341b5780fe.png");
}
#kfbc-form .kfbc-favicon.kfbc-pixiv {
  background-image: url("https://www.pixiv.net/favicon.ico");
}
#kfbc-form .kfbc-favicon.kfbc-yahoo {
  background-image: url("https://www.yahoo.co.jp/favicon.ico");
}

#kfbc-form #kfbc-show-volume-links {
  display: none;
}

#kfbc-form #kfbc-book-list {
  width: auto;
  min-width: 220px;
}

textarea[name="kfbc-template-markdown"] {
  width: 100%;
}

#kfbc-form table[name="kfbc-chapters"] td:nth-child(3) {
  text-align: center;
}

/* Validation error styles */
#kfbc-form .kfbc-input-error {
  border-color: #dc3545 !important;
  background-color: var(--d-button-default-bg-color) !important;
  box-shadow: 0 0 0 0.2rem rgba(220, 53, 69, 0.25);
}

#kfbc-form .kfbc-error-message {
  display: block;
  color: #dc3545;
  font-size: 0.875em;
  margin-top: 0.25rem;
  margin-bottom: 0.5rem;
}

#kfbc-form .kfbc-input-success {
  border-color: #28a745 !important;
  background-color: var(--d-button-default-bg-color);
}

/* Table navigation styles */
#kfbc-form input:focus {
  border-color: #007bff;
  background-color: var(--d-button-default-bg-color) !important;
  outline: none;
}

#kfbc-form table input {
  transition: border-color 0.15s ease-in-out, box-shadow 0.15s ease-in-out,
    background-color 0.15s ease-in-out;
}

/* Enhanced table navigation indication */
#kfbc-form table.kfbc-navigation-enabled {
  position: relative;
}

#kfbc-form table.kfbc-navigation-enabled::before {
  content: "⬆️⬇️ Use arrow keys to navigate";
  position: absolute;
  top: -1.5em;
  right: 0;
  font-size: 0.75em;
  color: #666;
  opacity: 0;
  transition: opacity 0.3s ease;
}

#kfbc-form table.kfbc-navigation-enabled:hover::before {
  opacity: 1;
}

/* Discourse/WaniKani-specific styles */
#kfbc-form {
  background-color: var(--blend-primary-secondary-5);
  border: thin solid var(--primary-300);
  border-left-width: 5px;
  padding: 5px 18px;
  margin-bottom: 14px;
}

/* =========================================
   MODERN NAVIGATION DESIGN SYSTEM
   ========================================= */

/* Navigation Container */
#kfbc-form .kfbc-navigation-container {
  margin-bottom: 1.5rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  border-radius: 8px;
  overflow: hidden;
  background: white;
}

/* Primary Navigation (Series Level) */
#kfbc-form #kfbc-series-buttons {
  display: flex;
  justify-content: flex-start;
  background: var(--primary-very-low);
  border-bottom: 3px solid var(--primary-300);
  margin: 0;
  position: relative;
}

#kfbc-form #kfbc-series-buttons::before {
  content: "";
  position: absolute;
  bottom: -3px;
  left: 0;
  right: 0;
  height: 3px;
  background: var(--primary-300);
  z-index: 1;
}

#kfbc-form #kfbc-series-buttons button {
  background: transparent;
  border: none;
  padding: 16px 24px;
  margin: 0;
  font-weight: 600;
  font-size: 1rem;
  color: #495057;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  cursor: pointer;
  position: relative;
  flex: none;
  text-align: center;
  border-radius: 0;
  letter-spacing: 0.5px;
}

#kfbc-form #kfbc-series-buttons button::before {
  content: "";
  position: absolute;
  top: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 0;
  height: 4px;
  background: var(--primary-300);
  transition: width 0.3s ease;
  z-index: 2;
}

#kfbc-form #kfbc-series-buttons button:hover {
  color: var(--primary-300);
  transform: translateY(-1px);
}

#kfbc-form #kfbc-series-buttons button:hover::before {
  width: 60%;
}

#kfbc-form #kfbc-series-buttons button.active {
  background: var(--primary-300);
  color: white;
  transform: translateY(-2px);
  z-index: 3;
}

#kfbc-form #kfbc-series-buttons button.active::before {
  width: 100%;
  background: rgba(255, 255, 255, 0.3);
}

/* Dropdown Navigation Styles */
#kfbc-form .kfbc-dropdown {
  position: relative;
  flex: none;
}

#kfbc-form .kfbc-dropdown-button {
  display: flex !important;
  align-items: center;
  justify-content: center;
  position: relative;
  width: auto;
  padding-right: 45px !important;
}

#kfbc-form .kfbc-dropdown-arrow {
  position: absolute;
  right: 15px;
  top: 50%;
  transform: translateY(-50%);
  font-size: 0.8rem;
  transition: transform 0.3s ease;
  cursor: pointer;
  padding: 4px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.2);
}

#kfbc-form .kfbc-dropdown-arrow:hover {
  background: rgba(255, 255, 255, 0.3);
  transform: translateY(-50%) scale(1.1);
}

#kfbc-form .kfbc-dropdown-menu {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  background: white;
  border: 1px solid #dee2e6;
  border-radius: 0 0 8px 8px;
  z-index: 1000;
  display: none;
  overflow: hidden;
}

#kfbc-form .kfbc-dropdown-item {
  width: 100%;
  padding: 12px 20px;
  border: none;
  background: white;
  color: #495057;
  font-weight: 500;
  font-size: 0.95rem;
  text-align: left;
  cursor: pointer;
  transition: all 0.2s ease;
  border-bottom: 1px solid var(--primary-very-low);
}

#kfbc-form .kfbc-dropdown-item:last-child {
  border-bottom: none;
}

#kfbc-form .kfbc-dropdown-item:hover {
  background: #20c997;
  color: white;
  transform: translateX(4px);
}

#kfbc-form .kfbc-dropdown-item:active {
  transform: translateX(2px);
}

/* Secondary Navigation (Volume Level) */
#kfbc-form #kfbc-volume-buttons {
  display: flex;
  align-items: center;
  background: var(--primary-very-low);
  border-top: 1px solid var(--primary-300);
  padding: 12px 16px;
  gap: 12px;
  flex-wrap: wrap;
  min-height: 60px;
}

/* Volume Dropdown - Modern Input Style */
#kfbc-form #kfbc-volume-buttons #kfbc-volumes-list {
  background: white;
  border: 2px solid #e9ecef;
  border-radius: 8px;
  padding: 8px 16px;
  font-size: 0.95rem;
  font-weight: 500;
  color: #495057;
  min-width: 140px;
  height: 40px;
  transition: all 0.3s ease;
}

#kfbc-form #kfbc-volume-buttons #kfbc-volumes-list:hover {
  border-color: var(--primary-300);
}

#kfbc-form #kfbc-volume-buttons #kfbc-volumes-list:focus {
  outline: none;
  border-color: var(--primary-300);
}

/* Navigation Buttons - Modern Pill Style */
#kfbc-form #kfbc-volume-buttons button:not([id*="add-"]) {
  background: rgba(0, 123, 255, 0.1);
  border: 2px solid transparent;
  padding: 8px 16px;
  margin: 0;
  font-weight: 500;
  font-size: 0.9rem;
  color: var(--primary-300);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  cursor: pointer;
  border-radius: 20px;
  white-space: nowrap;
  position: relative;
  overflow: hidden;
}

#kfbc-form #kfbc-volume-buttons button:not([id*="add-"])::before {
  content: "";
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: rgba(255, 255, 255, 0.2);
}

#kfbc-form #kfbc-volume-buttons button:not([id*="add-"]):hover {
  background: rgba(0, 123, 255, 0.15);
  border-color: var(--primary-300);
  transform: translateY(-2px);
}

#kfbc-form #kfbc-volume-buttons button:not([id*="add-"]):hover::before {
  left: 100%;
}

#kfbc-form #kfbc-volume-buttons button.active:not([id*="add-"]) {
  background: var(--primary-300);
  color: white;
  border-color: var(--primary-300);
  transform: translateY(-2px);
}

/* Removed - Add Volume button moved to dropdown */

/* Contextual Action Buttons */
#kfbc-form #kfbc-volume-buttons button[id*="add-"] {
  background: #fd7e14;
  color: white;
  font-weight: 500;
  border: none;
  padding: 8px 16px;
  border-radius: 18px;
  transition: all 0.3s ease;
}

#kfbc-form #kfbc-volume-buttons button[id*="add-"]:hover {
  background: #dc3545;
  transform: translateY(-2px);
}

/* Enhanced Focus States */
#kfbc-form #kfbc-series-buttons button:focus,
#kfbc-form #kfbc-volume-buttons button:focus,
#kfbc-form #kfbc-volume-buttons select:focus {
  outline: none;
  box-shadow: 0 0 0 3px rgba(0, 123, 255, 0.25);
  z-index: 10;
}

/* Responsive Design */
@media (max-width: 768px) {
  #kfbc-form #kfbc-series-buttons {
    flex-wrap: wrap;
  }

  #kfbc-form #kfbc-series-buttons button {
    flex: none;
    font-size: 0.9rem;
    padding: 14px 16px;
  }

  #kfbc-form #kfbc-volume-buttons {
    flex-direction: column;
    align-items: stretch;
    gap: 8px;
  }

  #kfbc-form #kfbc-volume-buttons #kfbc-volumes-list {
    width: 100%;
    margin-bottom: 8px;
  }

  #kfbc-form #kfbc-volume-buttons button {
    width: 100%;
    justify-content: center;
  }

  /* Removed - Add Volume button moved to dropdown */
}

@media (max-width: 480px) {
  #kfbc-form #kfbc-series-buttons button {
    flex: none;
    font-size: 0.85rem;
    padding: 12px 14px;
  }

  #kfbc-form .kfbc-dropdown {
    flex: none;
  }

  #kfbc-form .kfbc-dropdown-menu {
    left: 0;
    right: 0;
  }
}

/* Disabled States */
#kfbc-form #kfbc-series-buttons button:disabled,
#kfbc-form #kfbc-volume-buttons button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
  transform: none !important;
}

#kfbc-form #kfbc-series-buttons button:disabled:hover,
#kfbc-form #kfbc-volume-buttons button:disabled:hover {
  background: transparent;
  transform: none;
}

/* Thread Link Emoji Overlay */
#kfbc-form .kfbc-thread-input-wrapper {
  position: relative;
  display: inline-block;
  width: 100%;
}

#kfbc-form .kfbc-thread-input-wrapper input {
  padding-right: 35px; /* Make room for the emoji */
  width: 100%;
}

#kfbc-form .kfbc-thread-link-emoji {
  position: absolute;
  right: 8px;
  top: 50%;
  transform: translateY(-50%);
  font-size: 1.2rem;
  cursor: pointer;
  user-select: none;
  transition: transform 0.2s ease, opacity 0.2s ease;
  opacity: 0.7;
  display: none; /* Hidden by default */
}

#kfbc-form .kfbc-thread-link-emoji.visible {
  display: block;
}

#kfbc-form .kfbc-thread-link-emoji:hover {
  opacity: 1;
  transform: translateY(-50%) scale(1.1);
}
`);

  // Grid CSS
  GM_addStyle(`
/* https://cssgrid-generator.netlify.app/ */

/* Series Grid */

#kfbc-form #kfbc-series {
    display: grid;
    grid-template-columns: repeat(5, fit-content(10em));
    grid-template-rows: repeat(5, 1fr);
    grid-gap: 5px;
    margin-top: 5px;
}

#kfbc-form #kfbc-series label {text-align: right;}

#kfbc-form #kfbc-series *:nth-child(1) { grid-area: 1 / 1 / 2 / 2; }
#kfbc-form #kfbc-series *:nth-child(2) { grid-area: 1 / 2 / 2 / 4; }
#kfbc-form #kfbc-series *:nth-child(3) { grid-area: 1 / 4 / 2 / 5; }
#kfbc-form #kfbc-series *:nth-child(4) { grid-area: 1 / 5 / 2 / 6; }
#kfbc-form #kfbc-series *:nth-child(5) { grid-area: 2 / 1 / 3 / 2; }
#kfbc-form #kfbc-series *:nth-child(6) { grid-area: 2 / 2 / 3 / 6; }
#kfbc-form #kfbc-series *:nth-child(7) { grid-area: 3 / 1 / 4 / 2; }
#kfbc-form #kfbc-series *:nth-child(8) { grid-area: 3 / 2 / 4 / 6; }
#kfbc-form #kfbc-series *:nth-child(9) { grid-area: 4 / 1 / 5 / 2; }
#kfbc-form #kfbc-series *:nth-child(10) { grid-area: 4 / 2 / 5 / 3; }
#kfbc-form #kfbc-series *:nth-child(11) { grid-area: 4 / 3 / 5 / 5; }
#kfbc-form #kfbc-series *:nth-child(12) { grid-area: 4 / 5 / 5 / 6; }
#kfbc-form #kfbc-series *:nth-child(13) { grid-area: 5 / 1 / 6 / 2; }
#kfbc-form #kfbc-series *:nth-child(14) { grid-area: 5 / 2 / 6 / 3; }
#kfbc-form #kfbc-series *:nth-child(15) { grid-area: 5 / 3 / 6 / 5; }
#kfbc-form #kfbc-series *:nth-child(16) { grid-area: 5 / 5 / 6 / 6; }


#kfbc-form .kfbc-volume-container>div
{
    margin: 5px 0;
}


/* Volume Grid */

#kfbc-form .kfbc-volume-container>div[name="kfbc-volume"] {
    display: grid;
    grid-template-columns: max-content max-content;
    grid-gap: 5px;
}

#kfbc-form .kfbc-volume-container>div[name="kfbc-volume"] input {
    width: 500px;
}
#kfbc-form .kfbc-volume-container>div[name="kfbc-volume"] select {
    width: 300px;
}



/* Chapters Section */

#kfbc-form table[name="kfbc-chapters"] input#kfbc-number {
    width: 5em;
}
#kfbc-form table[name="kfbc-chapters"] input#kfbc-title {
    width: 30em;
}


/* Weeks Grid */

#kfbc-form table[name="kfbc-weeks"] input#kfbc-number {
    width: 5em;
}
#kfbc-form table[name="kfbc-weeks"] input#kfbc-week-thread {
    width: 5em;
}
#kfbc-form table[name="kfbc-weeks"] input#kfbc-start-date {
    width: 10em;
}
#kfbc-form table[name="kfbc-weeks"] input#kfbc-chapters {
    width: 7em;
}
#kfbc-form table[name="kfbc-weeks"] input#kfbc-start-page {
    width: 7em;
}
#kfbc-form table[name="kfbc-weeks"] input#kfbc-end-page {
    width: 7em;
}
`);

  // Modal CSS
  GM_addStyle(`
#kfbc-modal-blocker {
    position: fixed;
    top: 100vh;
    right: 0;
    bottom: 0;
    left: 0;
    opacity: 0;
    overflow: auto;
    padding-top: 150px;
}

#kfbc-modal-blocker.kfbc-open {
    top: 0;
    opacity: 1;
}

.modal {
    background: #FFF;
    position: relative;
    overflow: hidden;
    min-height: 200px;
    width: 600px;
    border: solid thin black;
    margin: 0 auto;
    padding: 0 20px;
    display: flex;
    flex-direction: column;
}

.kfbc-modal-title {
    text-align: center;
    margin-top: 0;
}

#kfbc-close-modal {
    color: #FFF;
    background: #D00;
    font-weight: bold;
    font-size: 1em;
    border: solid thin black;
    border-width: 0 0 1px 1px;
    position: absolute;
    top: 0;
    right: 0;
}
`);

  // MARK: Series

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
          ? EntityUtils.mapEntities(
              json.volumes,
              Volume.fromJson,
              "volumeNumber"
            )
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
          if (!soonest) {
            return volume;
          }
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
      const seriesHomeThreadInput = ValidationHelper.createValidatedInput(
        "series-home-thread",
        "seriesHomeThread",
        this.seriesHomeThread,
        this,
        this.syncValue,
        Validators.presets.optionalText,
        { placeholder: "Thread ID or URL" }
      );
      seriesDiv.appendChild(
        Interface.addThreadLinkOverlay(seriesHomeThreadInput)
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
          href: `data:application/json;charset=utf-8,${encodeURIComponent(
            text
          )}`,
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

  let series = new Series("");

  // MARK: Common

  const storagePrefix = "wkbcm_";

  /**
   * Checks to see if an object is a date.
   * @param {*} date The object to check.
   * @returns True if the object is a date.
   */
  function isDate(date) {
    return new Date(date) !== "Invalid Date" && !isNaN(new Date(date));
  }

  /**
   * Shared synchronization utilities to eliminate code duplication across classes
   */
  class SyncUtils {
    /**
     * Creates a sync handler function for form inputs
     * @param {Object} object - Target object to update
     * @param {Function} validator - Optional validator function
     * @returns {Function} Event handler function
     */
    static createSyncHandler(object, validator = null) {
      return function () {
        try {
          if (!object || typeof object !== "object") {
            throw new Error("Invalid target object for sync handler");
          }

          if (!this.name) {
            throw new Error("Input element missing name attribute");
          }

          let newValue = this.value;

          if (validator) {
            const validatedValue = validator(newValue);
            if (validatedValue === null) {
              // Validation failed
              return;
            }
            newValue = validatedValue;
          }

          Validators.clearError(this);
          object[this.name] = newValue;

          if (validator) {
            this.classList.add("kfbc-input-success");
            setTimeout(() => {
              try {
                this.classList.remove("kfbc-input-success");
              } catch (e) {
                // Element might have been removed from DOM
                console.warn(
                  "Could not remove success class - element may be removed"
                );
              }
            }, 2000);
          }
        } catch (error) {
          console.error("Error updating value:", error);
          const errorMessage = error.message || "Failed to update value";

          if (typeof Validators !== "undefined" && Validators.showError) {
            Validators.showError(this, errorMessage);
          } else {
            // Fallback error display
            this.style.borderColor = "red";
            this.title = errorMessage;
          }
        }
      };
    }

    /**
     * Creates a debounced sync handler
     * @param {Object} object - Target object to update
     * @param {Function} validator - Optional validator function
     * @param {number} delay - Debounce delay in milliseconds
     * @returns {Function} Debounced event handler
     */
    static createDebouncedSyncHandler(object, validator = null, delay = 300) {
      const syncHandler = this.createSyncHandler(object, validator);
      return Validators.debounce(syncHandler, delay);
    }

    /**
     * Creates a sync handler for checkboxes
     * @param {Object} object - Target object to update
     * @returns {Function} Event handler function
     */
    static createCheckboxSyncHandler(object) {
      return function () {
        try {
          if (!object || typeof object !== "object") {
            throw new Error("Invalid target object for checkbox sync handler");
          }

          if (!this.name) {
            throw new Error("Checkbox element missing name attribute");
          }

          if (typeof Validators !== "undefined" && Validators.clearError) {
            Validators.clearError(this);
          }

          object[this.name] = this.checked;
        } catch (error) {
          console.error("Error updating checked state:", error);
          const errorMessage = error.message || "Failed to update checkbox";

          if (typeof Validators !== "undefined" && Validators.showError) {
            Validators.showError(this, errorMessage);
          } else {
            // Fallback error display
            this.style.borderColor = "red";
            this.title = errorMessage;
          }
        }
      };
    }
  }

  /**
   * Auto-row functionality for tables
   */
  class AutoRowManager {
    /**
     * Sets up auto-row functionality for a table
     * @param {HTMLElement} table - Table element
     * @param {Object} options - Configuration options
     */
    static setupAutoRows(table, options = {}) {
      const { createNewRow, getNextRowData, series, entityType } = options;

      table.addEventListener("input", (e) => {
        this.handleInput(e, table, {
          createNewRow,
          getNextRowData,
          series,
          entityType,
        });
      });

      table.addEventListener("keydown", (e) => {
        this.handleKeydown(e, table, {
          createNewRow,
          getNextRowData,
          series,
          entityType,
        });
      });
    }

    /**
     * Handles input events for auto-row creation
     */
    static handleInput(event, table, options) {
      const input = event.target;
      if (!input.value.trim()) {
        return;
      }

      const row = input.closest("tr");
      const tbody = table.querySelector("tbody");
      const lastRow = tbody.lastElementChild;

      // Only add new row if this is the last row and it has data
      if (row === lastRow) {
        this.addNewRow(table, options);
      }
    }

    /**
     * Handles keyboard events for auto-row creation
     */
    static handleKeydown(event, table, options) {
      const input = event.target;
      const row = input.closest("tr");
      const tbody = table.querySelector("tbody");
      const lastRow = tbody.lastElementChild;

      // Handle down arrow or tab on last row
      if (
        (event.key === "ArrowDown" || event.key === "Tab") &&
        row === lastRow
      ) {
        const inputs = Array.from(row.querySelectorAll("input"));
        const isLastInput =
          event.key === "Tab" && input === inputs[inputs.length - 1];
        const isDownArrow = event.key === "ArrowDown";

        if (isLastInput || isDownArrow) {
          event.preventDefault();
          this.addNewRow(table, options);

          // Focus on the first input of the new row
          setTimeout(() => {
            const newLastRow = tbody.lastElementChild;
            const firstInput = newLastRow.querySelector("input");
            if (firstInput) firstInput.focus();
          }, 10);
        }
      }
    }

    /**
     * Adds a new row to the table
     */
    static addNewRow(table, options) {
      const { createNewRow, getNextRowData, series, entityType } = options;
      const tbody = table.querySelector("tbody");
      const nextRowData = getNextRowData(tbody, series, entityType);

      if (nextRowData) {
        const newRow = createNewRow(nextRowData, series);
        tbody.appendChild(newRow);
      }
    }

    /**
     * Gets data for the next chapter row
     */
    static getNextChapterData(tbody, series) {
      const rows = Array.from(tbody.querySelectorAll("tr"));
      let lastChapterNumber = 0;

      // Find the highest chapter number
      rows.forEach((row) => {
        const numberInput = row.querySelector('input[name="number"]');
        if (numberInput && numberInput.value) {
          const num = parseInt(numberInput.value);
          if (!isNaN(num) && num > lastChapterNumber) {
            lastChapterNumber = num;
          }
        }
      });

      return { chapterNumber: lastChapterNumber + 1 };
    }

    /**
     * Gets data for the next week row
     */
    static getNextWeekData(tbody, series) {
      const rows = Array.from(tbody.querySelectorAll("tr"));
      let lastWeekNumber = 0;
      let lastDate = null;

      // Find the highest week number and latest date
      rows.forEach((row) => {
        const numberInput = row.querySelector('input[name="number"]');
        const dateInput = row.querySelector('input[name="startDate"]');

        if (numberInput && numberInput.value) {
          const num = parseInt(numberInput.value);
          if (!isNaN(num) && num > lastWeekNumber) {
            lastWeekNumber = num;
          }
        }

        if (dateInput && dateInput.value) {
          lastDate = new Date(dateInput.value);
        }
      });

      // Calculate next week's date (7 days later)
      let nextDate = "";
      if (lastDate && !isNaN(lastDate.getTime())) {
        const nextWeekDate = new Date(
          lastDate.getTime() + 7 * 24 * 60 * 60 * 1000
        );
        nextDate = nextWeekDate.toISOString().substring(0, 10);
      }

      return {
        weekNumber: lastWeekNumber + 1,
        startDate: nextDate,
      };
    }
  }

  /**
   * Shared entity utilities to reduce class boilerplate
   */
  class EntityUtils {
    /**
     * Generic fromJson method that works with any constructor
     * @param {Function} Constructor - Class constructor
     * @param {Object} json - JSON data
     * @param {Object} customProcessors - Custom field processors
     * @returns {Object} New instance
     */
    static fromJson(Constructor, json, customProcessors = {}) {
      const processedData = { ...json };

      // Apply any custom processing for specific fields
      Object.entries(customProcessors).forEach(([field, processor]) => {
        if (json[field]) {
          processedData[field] = processor(json[field]);
        }
      });

      return new Constructor(processedData);
    }

    /**
     * Maps a collection of JSON objects to entity instances
     * @param {Object} entitiesObj - Object containing entity JSON data
     * @param {Function} fromJsonMethod - Method to convert JSON to entity
     * @param {string} keyField - Field to use as key in result object
     * @returns {Object} Mapped entities object
     */
    static mapEntities(entitiesObj, fromJsonMethod, keyField) {
      const result = {};
      Object.entries(entitiesObj || {}).forEach(([, entityJson]) => {
        const entity = fromJsonMethod(entityJson);
        result[entity[keyField]] = entity;
      });
      return result;
    }

    /**
     * Creates table cells with input fields in a more streamlined way
     * @param {Object} config - Cell configuration
     * @returns {HTMLElement} Table cell element
     */
    static createInputCell(config) {
      const cell = document.createElement("td");
      cell.appendChild(
        ValidationHelper.createValidatedInput(
          config.id,
          config.name,
          config.value,
          config.object,
          config.syncMethod,
          config.validator,
          config.options
        )
      );
      return cell;
    }

    /**
     * Creates a remove button cell
     * @param {Function} removeHandler - Function to call when clicked
     * @returns {HTMLElement} Table cell with remove button
     */
    static createRemoveCell(removeHandler) {
      const cell = Object.assign(document.createElement("td"), {
        textContent: "➖",
        className: "kfbc-clickable",
      });
      cell.addEventListener("click", removeHandler);
      return cell;
    }
  }

  // MARK: Validators

  /**
   * Common validation utilities and debouncing functionality for form inputs.
   */
  class Validators {
    /**
     * Creates a debounced version of a function.
     * @param {Function} func - Function to debounce
     * @param {number} delay - Delay in milliseconds
     * @returns {Function} Debounced function
     */
    static debounce(func, delay = 300) {
      let timeoutId;
      return function (...args) {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => func.apply(this, args), delay);
      };
    }

    /**
     * Validates that a value is not empty.
     * @param {*} value - Value to validate
     * @returns {Object} Validation result with isValid and message
     */
    static required(value) {
      const isValid =
        value !== null && value !== undefined && String(value).trim() !== "";
      return {
        isValid,
        message: isValid ? "" : "This field is required",
      };
    }

    /**
     * Validates that a value is a valid number.
     * @param {*} value - Value to validate
     * @param {Object} options - Validation options (min, max)
     * @returns {Object} Validation result
     */
    static number(value, options = {}) {
      if (value === "" || value === null || value === undefined) {
        return { isValid: true, message: "" }; // Allow empty values
      }

      const num = Number(value);
      if (isNaN(num)) {
        return {
          isValid: false,
          message: "Please enter a valid number",
        };
      }

      if (options.min !== undefined && num < options.min) {
        return {
          isValid: false,
          message: `Value must be at least ${options.min}`,
        };
      }

      if (options.max !== undefined && num > options.max) {
        return {
          isValid: false,
          message: `Value must be at most ${options.max}`,
        };
      }

      return { isValid: true, message: "" };
    }

    /**
     * Validates that a value is a valid date.
     * @param {*} value - Value to validate
     * @returns {Object} Validation result
     */
    static date(value) {
      if (value === "" || value === null || value === undefined) {
        return { isValid: true, message: "" }; // Allow empty values
      }

      const date = new Date(value);
      const isValid = !isNaN(date.getTime()) && value !== "";

      return {
        isValid,
        message: isValid ? "" : "Please enter a valid date",
      };
    }

    /**
     * Validates that a string has a maximum length.
     * @param {*} value - Value to validate
     * @param {number} maxLength - Maximum allowed length
     * @returns {Object} Validation result
     */
    static maxLength(value, maxLength) {
      if (value === null || value === undefined) {
        return { isValid: true, message: "" };
      }

      const length = String(value).length;
      const isValid = length <= maxLength;

      return {
        isValid,
        message: isValid
          ? ""
          : `Maximum length is ${maxLength} characters (current: ${length})`,
      };
    }

    /**
     * Validates that a value is a valid URL.
     * @param {*} value - Value to validate
     * @returns {Object} Validation result
     */
    static url(value) {
      if (value === "" || value === null || value === undefined) {
        return { isValid: true, message: "" }; // Allow empty values
      }

      try {
        new URL(value);
        return { isValid: true, message: "" };
      } catch {
        return {
          isValid: false,
          message: "Please enter a valid URL",
        };
      }
    }

    /**
     * Validates that a string matches a pattern.
     * @param {*} value - Value to validate
     * @param {RegExp} pattern - Regular expression pattern
     * @param {string} message - Custom error message
     * @returns {Object} Validation result
     */
    static pattern(value, pattern, message = "Invalid format") {
      if (value === "" || value === null || value === undefined) {
        return { isValid: true, message: "" }; // Allow empty values
      }

      const isValid = pattern.test(String(value));
      return {
        isValid,
        message: isValid ? "" : message,
      };
    }

    /**
     * Combines multiple validators for a single value.
     * @param {*} value - Value to validate
     * @param {Array} validators - Array of validator functions
     * @returns {Object} Combined validation result
     */
    static combine(value, validators) {
      const invalidResult = validators
        .map((validator) => validator(value))
        .find((result) => !result.isValid);

      return invalidResult || { isValid: true, message: "" };
    }

    /**
     * Shows validation error on an input element.
     * @param {HTMLElement} inputElement - Input element to show error on
     * @param {string} message - Error message to display
     */
    static showError(inputElement, message) {
      inputElement.classList.add("kfbc-input-error");
      inputElement.setAttribute("title", message);

      // Remove existing error message
      inputElement.parentNode.querySelector(".kfbc-error-message")?.remove();

      // Add new error message if provided
      if (message) {
        const errorSpan = Object.assign(document.createElement("span"), {
          className: "kfbc-error-message",
          textContent: message,
        });
        inputElement.parentNode.appendChild(errorSpan);
      }
    }

    /**
     * Clears validation error from an input element.
     * @param {HTMLElement} inputElement - Input element to clear error from
     */
    static clearError(inputElement) {
      inputElement.classList.remove("kfbc-input-error");
      inputElement.removeAttribute("title");
      inputElement.parentNode.querySelector(".kfbc-error-message")?.remove();
    }

    /**
     * Creates a validation function that can be used with sync methods.
     * @param {Array|Function} validators - Single validator or array of validators
     * @param {HTMLElement} inputElement - Input element for error display
     * @returns {Function} Validation function
     */
    static createValidator(validators, inputElement) {
      const validatorArray = Array.isArray(validators)
        ? validators
        : [validators];

      return (value) => {
        const result = this.combine(value, validatorArray);

        if (result.isValid) {
          this.clearError(inputElement);
          return value;
        } else {
          this.showError(inputElement, result.message);
          return null;
        }
      };
    }

    /**
     * Creates common validators for different field types.
     */
    static presets = {
      /**
       * Validator for required text fields
       */
      requiredText: (inputElement) =>
        Validators.createValidator(
          [Validators.required, (value) => Validators.maxLength(value, 500)],
          inputElement
        ),

      /**
       * Validator for optional text fields
       */
      optionalText: (inputElement) =>
        Validators.createValidator(
          [(value) => Validators.maxLength(value, 500)],
          inputElement
        ),

      /**
       * Validator for numbers
       */
      number: (inputElement, options = {}) =>
        Validators.createValidator(
          [(value) => Validators.number(value, options)],
          inputElement
        ),

      /**
       * Validator for required numbers
       */
      requiredNumber: (inputElement, options = {}) =>
        Validators.createValidator(
          [Validators.required, (value) => Validators.number(value, options)],
          inputElement
        ),

      /**
       * Validator for dates
       */
      date: (inputElement) =>
        Validators.createValidator([Validators.date], inputElement),

      /**
       * Validator for URLs
       */
      url: (inputElement) =>
        Validators.createValidator([Validators.url], inputElement),

      /**
       * Validator for chapter numbers (can be numeric or text like "Epilogue")
       */
      chapter: (inputElement) =>
        Validators.createValidator(
          [Validators.required, (value) => Validators.maxLength(value, 50)],
          inputElement
        ),
    };
  }

  // MARK: Validation Helper

  /**
   * Helper functions for setting up input validation
   */
  class ValidationHelper {
    /**
     * Sets up validation on an input element created by Interface.createInput
     * @param {HTMLElement} inputElement - The input element to add validation to
     * @param {Object} object - The object that will be updated
     * @param {Function} syncMethod - The sync method (syncValue, syncValueDebounced, etc)
     * @param {Function} validator - The validator function
     * @returns {HTMLElement} The input element with validation set up
     */
    static setupValidation(inputElement, object, syncMethod, validator) {
      // Remove the existing event listener if it exists
      if (inputElement._originalHandler) {
        inputElement.removeEventListener(
          "input",
          inputElement._originalHandler
        );
      }

      // Add the new listener with validation
      const validatedHandler = syncMethod.call(object, object, validator);
      inputElement.addEventListener("input", validatedHandler);

      return inputElement;
    }

    /**
     * Creates a validated text input
     * @param {string} id - Input ID
     * @param {string} name - Input name
     * @param {*} value - Initial value
     * @param {Object} object - Object to sync with
     * @param {Function} syncMethod - Sync method to use
     * @param {Function} validatorPreset - Validator preset function (from Validators.presets)
     * @param {Object} options - Additional input options
     * @returns {HTMLElement} Configured input element
     */
    static createValidatedInput(
      id,
      name,
      value,
      object,
      syncMethod,
      validatorPreset,
      options = {}
    ) {
      const input = Interface.createInput(
        id,
        name,
        value,
        null,
        options.type || "text",
        options
      );

      // Create the validator function by calling the preset with the input element
      const validator = validatorPreset(input);

      return ValidationHelper.setupValidation(
        input,
        object,
        syncMethod,
        validator
      );
    }
  }

  // MARK: Table Navigator

  /**
   * Table navigation utilities for keyboard navigation between table cells.
   */
  class TableNavigator {
    /**
     * Enables keyboard navigation for a table.
     * @param {HTMLTableElement} table - The table element to enable navigation for
     */
    static enableNavigation(table) {
      const inputs = table.querySelectorAll("input:not([data-nav-enabled])");

      inputs.forEach((input) => {
        input.addEventListener("keydown", this.handleKeyDown);
        input.setAttribute("tabindex", input.getAttribute("tabindex") || "0");
        input.setAttribute("data-nav-enabled", "true");
      });

      table.classList.add("kfbc-navigation-enabled");
    }

    /**
     * Handles keydown events for table navigation.
     * @param {KeyboardEvent} event - The keyboard event
     */
    static handleKeyDown(event) {
      if (!["ArrowUp", "ArrowDown"].includes(event.key)) {
        return;
      }

      const { target: currentInput } = event;
      const currentCell = currentInput.closest("td");
      const currentRow = currentInput.closest("tr");

      if (!currentCell || !currentRow) {
        return;
      }

      const columnIndex = Array.from(currentRow.cells).indexOf(currentCell);
      const targetRow =
        event.key === "ArrowUp"
          ? currentRow.previousElementSibling
          : currentRow.nextElementSibling;

      // Skip header rows for up navigation
      if (
        event.key === "ArrowUp" &&
        targetRow?.tagName.toLowerCase() === "thead"
      ) {
        return;
      }
      if (!targetRow) {
        return;
      }

      const targetCell = targetRow.cells[columnIndex];
      const targetInput = targetCell?.querySelector("input");

      if (targetInput) {
        event.preventDefault();
        targetInput.focus();

        if (["text", "number"].includes(targetInput.type)) {
          targetInput.select();
        }
      }
    }

    /**
     * Enables navigation for all tables in the document.
     */
    static enableAllTables() {
      document
        .querySelectorAll("table:not(.kfbc-navigation-enabled)")
        .forEach((table) => this.enableNavigation(table));
    }

    static enableDataTables() {
      const selector =
        'table[name="kfbc-chapters"]:not(.kfbc-navigation-enabled), table[name="kfbc-weeks"]:not(.kfbc-navigation-enabled)';
      document
        .querySelectorAll(selector)
        .forEach((table) => this.enableNavigation(table));
    }

    /**
     * Re-enables navigation after dynamic content changes.
     * Call this method after adding new rows to tables.
     */
    static refreshNavigation() {
      TableNavigator.enableDataTables();
    }

    /**
     * Adds navigation to a specific newly created table row.
     * @param {HTMLTableRowElement} row - The newly created table row
     */
    static enableRowNavigation(row) {
      row.querySelectorAll("input:not([data-nav-enabled])").forEach((input) => {
        input.addEventListener("keydown", this.handleKeyDown);
        input.setAttribute("tabindex", input.getAttribute("tabindex") || "0");
        input.setAttribute("data-nav-enabled", "true");
      });
    }

    /**
     * Enables navigation for all tables.
     */
    static enableAllNavigation() {
      TableNavigator.enableDataTables();
    }
  }

  // MARK: Interface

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

    /**
     * Wraps an input element with a thread link emoji overlay
     * @param {HTMLInputElement} inputElement - The input element to wrap
     * @returns {HTMLElement} Wrapper div containing the input and link emoji
     */
    static addThreadLinkOverlay(inputElement) {
      const wrapper = document.createElement("div");
      wrapper.className = "kfbc-thread-input-wrapper";

      const linkEmoji = document.createElement("a");
      linkEmoji.className = "kfbc-thread-link-emoji";
      linkEmoji.textContent = "🔗";
      linkEmoji.title = "Open thread";
      linkEmoji.href = "#"; // Default href

      // Update emoji visibility and href based on input value
      const updateLinkEmoji = () => {
        const threadValue = inputElement.value.trim();

        if (threadValue) {
          linkEmoji.classList.add("visible");

          // Extract thread ID from URL or use the value directly
          let threadId = threadValue;

          // If it's a URL, try to extract the thread ID
          if (threadValue.includes("/")) {
            const match = threadValue.match(/\/t\/[^\/]*\/(\d+)/);
            if (match) {
              threadId = match[1];
            } else {
              // Try to get the last segment that looks like a number
              const segments = threadValue.split("/").filter((s) => s.trim());
              const lastSegment = segments[segments.length - 1];
              if (/^\d+$/.test(lastSegment)) {
                threadId = lastSegment;
              }
            }
          }

          // Set the href to the thread URL using the current domain
          const currentOrigin = window.location.origin;
          linkEmoji.href = `${currentOrigin}/t/wkbc/${threadId}/`;
        } else {
          linkEmoji.classList.remove("visible");
          linkEmoji.href = "#";
        }
      };

      // Listen for input changes to update visibility and href
      inputElement.addEventListener("input", updateLinkEmoji);

      // Initial update
      updateLinkEmoji();

      wrapper.appendChild(inputElement);
      wrapper.appendChild(linkEmoji);

      return wrapper;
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
        wrapper.appendChild(
          this.createLabel(labelConfig.for, labelConfig.text)
        );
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
          this.createButton(
            config.id,
            config.text,
            config.action,
            config.display
          )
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
        const sectionElement = volumes.querySelector(
          `div[id="kfbc-${section}"]`
        );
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
        ...["kfbc-add-new-volume-link"].map((id) =>
          document.getElementById(id)
        ),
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
        chapters: { display: "block" },
        weeks: { display: "block" },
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

      const volumesContainer = document.getElementById(
        "kfbc-volumes-container"
      );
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

  // MARK: Chapter

  class Chapter {
    constructor(data = {}) {
      this.chapterNumber = (data.number || data.chapterNumber || "").toString();
      this.number = this.chapterNumber;
      this.title = data.title || "";
    }

    static fromJson(json) {
      return EntityUtils.fromJson(Chapter, json);
    }

    // Use shared sync utility
    syncValue(object, validator = null) {
      return SyncUtils.createSyncHandler(object, validator);
    }

    toHtml(series) {
      const tableRow = document.createElement("tr");
      tableRow.dataset.number = this.number;

      // Create cells using utility method
      const cells = [
        EntityUtils.createInputCell({
          id: "number",
          name: "number",
          value: this.number,
          object: this,
          syncMethod: this.syncValue,
          validator: Validators.presets.chapter,
          options: { type: "text", required: true },
        }),
        EntityUtils.createInputCell({
          id: "title",
          name: "title",
          value: this.title,
          object: this,
          syncMethod: this.syncValue,
          validator: Validators.presets.optionalText,
          options: { type: "text", placeholder: "Chapter title (optional)" },
        }),
        EntityUtils.createRemoveCell(() =>
          this.removeChapter(tableRow, series)
        ),
      ];

      cells.forEach((cell) => tableRow.appendChild(cell));
      TableNavigator.enableRowNavigation(tableRow);

      return tableRow;
    }

    removeChapter(tableRow, series) {
      const selectedVolume = series.selectedVolume();
      const chapterNumber = tableRow.dataset.number;
      if (chapterNumber in selectedVolume.chapters) {
        delete selectedVolume.chapters[chapterNumber];
      }
      tableRow.remove();
    }
  }

  // MARK: Error Message

  class ErrorMessage {
    static errorTypes = {
      ERROR: "error",
      WARNING: "warning",
      INFO: "info",
      SUCCESS: "success",
    };

    static set(message, type = this.errorTypes.ERROR) {
      try {
        const errorElement = document.getElementById("kfbc-errors");
        if (!errorElement) {
          console.error("Error display element not found");
          return;
        }

        if (message !== "") {
          const prefixes = {
            [this.errorTypes.ERROR]: "Error: ",
            [this.errorTypes.WARNING]: "Warning: ",
            [this.errorTypes.INFO]: "Info: ",
            [this.errorTypes.SUCCESS]: "Success: ",
          };
          message = `${
            prefixes[type] || prefixes[this.errorTypes.ERROR]
          }${message}`;
        }

        errorElement.textContent = message;

        // Add appropriate CSS classes for styling
        errorElement.className = `kfbc-message kfbc-message-${type}`;

        // Auto-clear success messages after 5 seconds
        if (type === this.errorTypes.SUCCESS) {
          setTimeout(() => this.clear(), 5000);
        }
      } catch (error) {
        console.error("Failed to set error message:", error);
      }
    }

    static clear() {
      try {
        const errorElement = document.getElementById("kfbc-errors");
        if (errorElement) {
          errorElement.textContent = "";
          errorElement.className = "";
        }
      } catch (error) {
        console.error("Failed to clear error message:", error);
      }
    }

    static success(message) {
      this.set(message, this.errorTypes.SUCCESS);
    }

    static warning(message) {
      this.set(message, this.errorTypes.WARNING);
    }

    static info(message) {
      this.set(message, this.errorTypes.INFO);
    }

    static error(message) {
      this.set(message, this.errorTypes.ERROR);
    }

    /**
     * Handles and displays errors from async operations
     * @param {Error} error - The error object
     * @param {string} context - Context where the error occurred
     */
    static handleError(error, context = "Unknown operation") {
      const message = error?.message || "An unknown error occurred";
      console.error(`Error in ${context}:`, error);
      this.error(`${context}: ${message}`);
    }

    /**
     * Safely executes an async operation with error handling
     * @param {Function} operation - Async function to execute
     * @param {string} context - Context description for error reporting
     * @returns {Promise} The operation result or null if failed
     */
    static async safeExecute(operation, context = "Operation") {
      try {
        const result = await operation();
        return result;
      } catch (error) {
        this.handleError(error, context);
        return null;
      }
    }
  }

  // MARK: Macro

  // TODO: Handle error when there is no "currentVolume" due to no dates set in the weeks.

  class Macro {
    // TODO: Support different templates for the guidelines sheet.
    // TODO: Lock the guidelines sheet.
    // TODO: Support an option for whether or not to include the title row.

    static async copySheetsMacro(series) {
      try {
        // Clear clipboard first
        if (navigator.clipboard) {
          await navigator.clipboard.writeText("");
        }
        ErrorMessage.clear();

        const currentVolume = series.nextVolume();
        if (!currentVolume) {
          ErrorMessage.error("No volume available for macro generation.");
          return;
        }

        const macroSections = [
          `var workbook = SpreadsheetApp.getActive();

// Delete existing sheets except for the first sheet
var sheets = workbook.getSheets();
for (i = 1; i < sheets.length; i++) {
  workbook.deleteSheet(sheets[i]);
}
sheets[0].setName('Remove Me');`,

          // Generate chapter sheets
          ...Object.entries(currentVolume.chapters).map(
            ([chapterKey, chapter]) => {
              const prefix = series.chapterNumberPrefix ?? "Chapter ";
              const chapterNumber = `${prefix}${chapterKey}${series.chapterNumberSuffix}`;
              return this.insertChapterSheet(
                chapter,
                chapterNumber,
                series.vocabularySheet
              );
            }
          ),

          this.insertGuidelinesSheet(),

          `// Remove the initial sheet.
workbook.deleteSheet(SpreadsheetApp.getActive().getSheetByName('Remove Me'));`,
        ];

        const macroCode = macroSections.join("\n\n");

        // Copy to clipboard
        if (navigator.clipboard) {
          await navigator.clipboard.writeText(macroCode);
        } else {
          // Fallback for older browsers
          const textArea = document.createElement("textarea");
          textArea.value = macroCode;
          document.body.appendChild(textArea);
          textArea.select();
          document.execCommand("copy");
          document.body.removeChild(textArea);
        }

        console.log(macroCode);
        ErrorMessage.success("Macro copied to clipboard successfully");
      } catch (error) {
        ErrorMessage.handleError(error, "Generating sheets macro");
      }
    }

    static insertChapterSheet(chapter, chapterNumber, vocabularySheet) {
      const escapedTitle = chapter.title.replaceAll("'", "\\'");
      const sections = [
        `chapterSheet = workbook.insertSheet('${chapterNumber}');

// Remove excess columns and set widths
chapterSheet.deleteColumns(6, 21);
chapterSheet.setColumnWidth(1, 120);
chapterSheet.setColumnWidth(2, 150);
chapterSheet.setColumnWidth(3, 350);
chapterSheet.setColumnWidth(4, 50);
chapterSheet.setColumnWidth(5, 570);

var currentRow = 1;`,
      ];

      if (vocabularySheet.showTitleRow) {
        sections.push(`// Header row with chapter number and title
chapterSheet.getRange('A1:E1').mergeAcross();
chapterSheet.setRowHeight(1, 40);
chapterSheet.getRange(1, 1)
  .setValue('　${chapterNumber} ${escapedTitle}')
  .setFontSize(18)
  .setFontWeight("bold")
  .setVerticalAlignment('middle');
currentRow++;`);
      }

      sections.push(`// Freeze header and populate values
chapterSheet.setFrozenRows(currentRow);

const headers = ['Vocab (Kanji)', 'Vocab (Kana)', 'Meaning', 'Page #', 'Notes'];
headers.forEach((header, i) => {
  chapterSheet.getRange(currentRow, i + 1).setValue(header);
});

// Format header row
chapterSheet.getRange(currentRow, 1, 1, 5)
  .setBorder(true, true, true, true, true, true, '#000000', SpreadsheetApp.BorderStyle.SOLID)
  .setFontWeight("bold")
  .setHorizontalAlignment('center');

// Set font defaults
chapterSheet.getRange(currentRow, 1, chapterSheet.getMaxRows() - currentRow, 2)
  .setFontSize(12)
  .setFontFamily('Zen Kaku Gothic New');`);

      const firstRow = vocabularySheet.showTitleRow ? 3 : 2;
      const lastRow = 1000;

      if (vocabularySheet.useBanding) {
        sections.push(this.insertBanding(firstRow - 1, firstRow));
      }

      sections.push(
        this.insertConditionalFormatting(firstRow, lastRow, vocabularySheet)
      );

      return sections.join("\n\n");
    }

    static insertBanding(firstRow, lastRow) {
      let banding = "";
      // TODO: Properly handle column letters.
      banding += `

chapterSheet.getRange('A${firstRow}:E${lastRow}')
  .applyRowBanding(SpreadsheetApp.BandingTheme.LIGHT_GREY)
`;

      return banding;
    }

    static insertConditionalFormatting(firstRow, lastRow, vocabularySheet) {
      let conditionalFormatting = "";
      conditionalFormatting += `
var conditionalFormatRules = chapterSheet.getConditionalFormatRules();
`;
      // TODO: Allow selecting which conditional formatting to use.
      if (vocabularySheet.colorUnsureUnknown) {
        // use unknown and unsure row colors
        conditionalFormatting +=
          Macro.insertUnsureAndUnknownConditionalFormatting(firstRow, lastRow);
      }
      if (vocabularySheet.colorPageNumbers) {
        // use pastel page numbers
        conditionalFormatting +=
          Macro.insertPastelPageNumbersConditionalFormatting(firstRow, lastRow);
      }
      conditionalFormatting += `
chapterSheet.setConditionalFormatRules(conditionalFormatRules);
`;

      return conditionalFormatting;
    }

    static insertUnsureAndUnknownConditionalFormatting(firstRow, lastRow) {
      // TODO: Find a better way to handle column letters.
      let kanjiColumn = "A";
      let kanaColumn = "B";
      let englishColumn = "C";
      let pageColumn = "D";
      let notesColumn = "E";

      return `
conditionalFormatRules.push(SpreadsheetApp.newConditionalFormatRule()
  .setRanges([chapterSheet.getRange('${kanjiColumn}${firstRow}:${notesColumn}${lastRow}')])
  .whenFormulaSatisfied('=AND(ISTEXT($${kanaColumn}${firstRow}),ISBLANK($${englishColumn}${firstRow}),ISNUMBER($${pageColumn}${firstRow}))')
  .setBackground('#E06666')
  .build());
conditionalFormatRules.push(SpreadsheetApp.newConditionalFormatRule()
  .setRanges([chapterSheet.getRange('${kanjiColumn}${firstRow}:${notesColumn}${lastRow}')])
  .whenFormulaSatisfied('=SEARCH("unsure",$${notesColumn}${firstRow},1)')
  .setBackground('#FFD966')
  .build());
conditionalFormatRules.push(SpreadsheetApp.newConditionalFormatRule()
  .setRanges([chapterSheet.getRange('${kanjiColumn}${firstRow}:${notesColumn}${lastRow}')])
  .whenFormulaSatisfied('=AND(ISTEXT($${kanjiColumn}${firstRow}),ISBLANK($${kanaColumn}${firstRow}),ISNUMBER($${pageColumn}${firstRow}))')
  .setBackground('#E06666')
  .build());
`;
    }

    static insertPastelPageNumbersConditionalFormatting(firstRow, lastRow) {
      return `
conditionalFormatRules.push(SpreadsheetApp.newConditionalFormatRule()
  .setRanges([chapterSheet.getRange('D${firstRow}:D${lastRow}')])
  .whenCellEmpty()
  .build());

conditionalFormatRules.push(SpreadsheetApp.newConditionalFormatRule()
  .setRanges([chapterSheet.getRange('D${firstRow}:D${lastRow}')])
  .whenFormulaSatisfied('=MOD(count(unique($D$${firstRow}:D${firstRow})),6)=1')
  .setBackground('#F4CCCC')
  .build());

conditionalFormatRules.push(SpreadsheetApp.newConditionalFormatRule()
  .setRanges([chapterSheet.getRange('D${firstRow}:D${lastRow}')])
  .whenFormulaSatisfied('=MOD(count(unique($D$${firstRow}:D${firstRow})),6)=2')
  .setBackground('#FCE5CD')
  .build());

conditionalFormatRules.push(SpreadsheetApp.newConditionalFormatRule()
  .setRanges([chapterSheet.getRange('D${firstRow}:D${lastRow}')])
  .whenFormulaSatisfied('=MOD(count(unique($D$${firstRow}:D${firstRow})),6)=3')
  .setBackground('#FFF2CC')
  .build());

conditionalFormatRules.push(SpreadsheetApp.newConditionalFormatRule()
  .setRanges([chapterSheet.getRange('D${firstRow}:D${lastRow}')])
  .whenFormulaSatisfied('=MOD(count(unique($D$${firstRow}:D${firstRow})),6)=4')
  .setBackground('#D9EAD3')
  .build());

conditionalFormatRules.push(SpreadsheetApp.newConditionalFormatRule()
  .setRanges([chapterSheet.getRange('D${firstRow}:D${lastRow}')])
  .whenFormulaSatisfied('=MOD(count(unique($D$${firstRow}:D${firstRow})),6)=5')
  .setBackground('#D0E0E3')
  .build());

conditionalFormatRules.push(SpreadsheetApp.newConditionalFormatRule()
  .setRanges([chapterSheet.getRange('D${firstRow}:D${lastRow}')])
  .whenFormulaSatisfied('=MOD(count(unique($D$${firstRow}:D${firstRow})),6)=0')
  .setBackground('#D9D2E9')
  .build());
`;
    }

    static insertGuidelinesSheet() {
      let guidelinesSheetMacroCode = `
// Create the guidelines sheet.
guidelinesSheet = workbook.insertSheet('Guidelines', 1);

// Remove excess colums and rows.
guidelinesSheet.deleteColumns(2, 25);
guidelinesSheet.deleteRows(12, 989);

guidelinesSheet.setColumnWidth(1, 1212);
guidelinesSheet.getRange(1, 1, 9, 1).setFontSize(11);
guidelinesSheet.getRange(1, 1, 11, 1).setWrapStrategy(SpreadsheetApp.WrapStrategy.WRAP);

// Populate guidelines.

guidelinesSheet.getRange(1, 1).setRichTextValue(SpreadsheetApp.newRichTextValue()
  .setText('How to contribute to this vocab sheet\\n\\nThe more people contribute to the vocab sheet, the more helpful it is for everyone, so please don’t feel shy about adding to it!\\n\\nPlease read these guidelines carefully before you start adding words so that the vocab sheet remains easy for everyone to read and use.')
  .setTextStyle(0, 37, SpreadsheetApp.newTextStyle().setBold(true).setUnderline(true).build())
  .setTextStyle(169, 208, SpreadsheetApp.newTextStyle().setBold(true).build())
  .setTextStyle(208, 214, SpreadsheetApp.newTextStyle().setBold(true).setUnderline(true).build())
  .build());

guidelinesSheet.getRange(3, 1).setRichTextValue(SpreadsheetApp.newRichTextValue()
  .setText('When to add an entry\\nIf you are reasonably confident of the word itself and the appropriate meanings or translation within the context, go for it!\\n\\nIf you are unsure of a word’s meaning, feel free to add it to the vocab sheet, but type "Unsure" into the Notes column. This will automatically highlight the row in yellow to alert folks that the word may require attention. Similarly, if you’ve tried hard but still cannot find the meaning or the reading of a word, feel free to add it without a definition/reading, and put in the page number where the word was found. This will automatically highlight the word in red to alert folks that this word requires extra attention.*\\n\\nTry not to add the same word more than once in a given week’s reading.')
  .setTextStyle(0, 20, SpreadsheetApp.newTextStyle().setBold(true).setUnderline(true).build())
  .setTextStyle(148, 185, SpreadsheetApp.newTextStyle().setBold(true).build())
  .setTextStyle(313, 319, SpreadsheetApp.newTextStyle().setBold(true).setForegroundColor('#fbbc04').build())
  .setTextStyle(612, 616, SpreadsheetApp.newTextStyle().setBold(true).setForegroundColor('#ea4335').build())
  .build());

guidelinesSheet.getRange(5, 1).setRichTextValue(SpreadsheetApp.newRichTextValue()
  .setText('What to add\\n\\nPlease add all words in dictionary form.\\nFor example, if the book uses 行きます, please enter 行く. If the book uses 寒かった, please enter 寒い.\\n\\nIn the \\'kana\\' column, please enter the kana used in the book.\\n\\nIn General: Grammar is not vocabulary and should NOT be included in this list.  Please use the forums to ask/post grammar related questions.')
  .setTextStyle(0, 11, SpreadsheetApp.newTextStyle().setBold(true).setUnderline(true).build())
  .setTextStyle(37, 52, SpreadsheetApp.newTextStyle().setBold(true).build())
  .setTextStyle(211, 351, SpreadsheetApp.newTextStyle().setBold(true).setItalic(true).build())
  .build());

guidelinesSheet.getRange(7, 1).setRichTextValue(SpreadsheetApp.newRichTextValue()
  .setText('How to define words\\n\\nTo keep things consistent, please use definitions from Jisho or a similar JP > EN dictionary.\\n\\nPlease only include the relevant meanings for the context, and remove alternative spellings (e.g. keep only "colour" or "color", not both).\\n\\nFor clarity\\'s sake, there should never be enough meanings that it wraps onto a second line; remove meanings to keep the length to one column-width maximum. If there is no way around a longer definition wrapping onto a second line, that is acceptable. Just keep it reasonable.')
  .setTextStyle(0, 19, SpreadsheetApp.newTextStyle().setBold(true).setUnderline(true).build())
  .setTextStyle(123, 157, SpreadsheetApp.newTextStyle().setBold(true).build())
  .setTextStyle(179, 207, SpreadsheetApp.newTextStyle().setBold(true).build())
  .setTextStyle(368, 411, SpreadsheetApp.newTextStyle().setBold(true).build())
  .build());

guidelinesSheet.getRange(9, 1).setRichTextValue(SpreadsheetApp.newRichTextValue()
  .setText('General Tips\\n\\nUse the notes column to add helpful or interesting information, such as if the word used in the book is colloquial, or from a particular dialect.\\n\\nDouble-click into a cell before pasting to enter unformatted text.')
  .setTextStyle(0, 14, SpreadsheetApp.newTextStyle().setBold(true).setUnderline(true).build())
  .setTextStyle(161, 173, SpreadsheetApp.newTextStyle().setBold(true).build())
  .build());

guidelinesSheet.getRange(11, 1).setRichTextValue(SpreadsheetApp.newRichTextValue()
  .setText('*Note: If you are having problems with this function, or you simply don\\'t want this kind of formatting in the sheet, you can duplicate the unformatted sheet instead! This will mean that any cell highlights for entries requiring extra attention will have to be highlighted manually.\\n\\nIf the function is not working as intended, please make a post describing the issue in the Tips for Running a WaniKani Book Club on the forums!')
  .setTextStyle(1, 5, SpreadsheetApp.newTextStyle().setBold(true).setUnderline(true).build())
  .setTextStyle(244, 283, SpreadsheetApp.newTextStyle().setBold(true).build())
  .setTextStyle(374, 411, SpreadsheetApp.newTextStyle().setForegroundColor('#1155cc').setUnderline(true).build())
  .build());

var protection = guidelinesSheet
  .protect()
  .setDescription('Guidelines');
`;

      return guidelinesSheetMacroCode;
    }
  }

  // MARK: Template

  // TODO: need template dropdowns to update when adding/deleting a template

  class Template {
    static simulateButtonClick(buttonElement, title, body) {
      // Trigger the button click.
      buttonElement.click();

      // Set up a MutationObserver to watch for the created textarea.
      let observer = new MutationObserver((mutations) => {
        if (document.querySelector('textarea[id^="ember"].d-editor-input')) {
          // Disconnect the observer once the textarea is created.
          observer.disconnect();

          if (title !== null) {
            Template.copySubjectToReplyBox(title);
          }
          Template.copyTextToClipboardOrReplyBox(body);
        }
      });

      // Start observing changes in the body
      observer.observe(document.body, { childList: true, subtree: true });
    }

    static openButtonAndPopulate(title, body) {
      // If there is a textarea already, use it.
      if (Template.copyTextToClipboardOrReplyBox(body)) {
        Template.copySubjectToReplyBox(title);
        return;
      }

      // Open a new thread if possible.
      const newThreadButton = document.querySelector("#create-topic");
      if (newThreadButton !== null) {
        Template.simulateButtonClick(newThreadButton, title, body);
        return;
      }

      // Open a new reply if possible.
      const replyButton = document.querySelector(".reply-to-post");
      if (replyButton !== null) {
        Template.simulateButtonClick(replyButton, null, body);
        return;
      }
    }

    static copySubjectToReplyBox(template) {
      // If this is on a Discourse forum and there is an open post textbox, replace the subject with the template text.  Otherwise, do nothing.

      const discourseTopicTitleTextbox = document.querySelector("#reply-title");
      if (discourseTopicTitleTextbox === null) {
        return;
      }

      discourseTopicTitleTextbox.value = template;
    }

    static async copyTextToClipboardOrReplyBox(template) {
      // If this is on a Discourse forum and there is an open post textbox, replace its contents with the template text.  Otherwise, copy text to clipboard.

      try {
        const discourseTextArea = document.querySelector(
          'textarea[id^="ember"].d-editor-input'
        );

        if (discourseTextArea === null) {
          // Fallback for browsers without clipboard API
          if (!navigator.clipboard) {
            // Use fallback method for older browsers
            const textArea = document.createElement("textarea");
            textArea.value = template;
            document.body.appendChild(textArea);
            textArea.select();
            document.execCommand("copy");
            document.body.removeChild(textArea);
          } else {
            await navigator.clipboard.writeText(template);
          }
          return false;
        }

        discourseTextArea.value = template;
        discourseTextArea.dispatchEvent(new Event("input", { bubbles: true }));
        return true;
      } catch (error) {
        console.error("Failed to copy text:", error);
        ErrorMessage.handleError(error, "Copying text to clipboard");
        return false;
      }
    }

    static async copyVolumeThread(series) {
      try {
        // Clear clipboard first
        if (navigator.clipboard) {
          await navigator.clipboard.writeText("");
        }
        ErrorMessage.clear();

        const currentVolume = series.nextVolume();
        if (!currentVolume) {
          ErrorMessage.error(
            "Add the next volume and its first week's start date to copy template."
          );
          return;
        }

        let template = series.templates[currentVolume.volumeTemplate];
        if (!template) {
          ErrorMessage.error("A volume template needs to be selected first.");
          return;
        }

        const startDate = currentVolume.startDate();
        const replacements = {
          "{Book Title}": series.bookTitle,
          "{Book Image}": currentVolume.coverImage,
          "{Volume Number}": currentVolume.volumeNumber,
          "{Series Home Link}": `https://community.wanikani.com/t/${series.seriesHomeThread}`,
        };

        if (isDate(startDate)) {
          const dateObj = new Date(startDate);
          replacements["{Volume Start Date}"] = startDate;
          replacements["{Volume Start Timestamp}"] = `[date=${
            dateObj.toISOString().split("T")[0]
          } timezone="Japan"]`;
        }

        // Apply basic replacements
        Object.entries(replacements).forEach(([key, value]) => {
          template = template.replaceAll(key, value);
        });

        // Apply specialized formatting
        template = this.formatVolumeThreadJoin(template, series);
        template = this.formatVolumeThreadWhereToBuy(template);
        template = this.formatVolumeThreadReadingSchedule(
          template,
          currentVolume.weeks,
          currentVolume.chapters,
          series.shortDateFormat
        );
        template = this.formatVolumeThreadVocabularyList(
          template,
          currentVolume
        );
        template = this.formatVolumeThreadDiscussionRules(template);

        this.openButtonAndPopulate(
          `${series.bookTitle} Volume ${currentVolume.volumeNumber}`,
          template
        );
      } catch (error) {
        ErrorMessage.handleError(error, "Copying volume thread template");
      }
    }

    static async copyWeekThread(series) {
      try {
        // Clear clipboard first
        if (navigator.clipboard) {
          await navigator.clipboard.writeText("");
        }
        ErrorMessage.clear();

        let currentVolume = series.currentVolume();
        if (currentVolume === null) {
          ErrorMessage.error("Could not find current volume.");
          return;
        }

        // Determine the current week based on the date.  The week's start date should be between "today - 6 days" and "today + 6 days".
        let currentWeek = currentVolume.currentWeek();

        if (currentWeek === undefined) {
          // It's possible this is the first week of a new volume.
          currentVolume = series.nextVolume();
          currentWeek = currentVolume.currentWeek();
        }

        if (currentWeek === undefined) {
          ErrorMessage.error("Could not find current week.");
          return;
        }

        const weekChapters = Object.keys(currentVolume.chapters).filter(
          (chapterKey) => currentWeek.chapters.includes(chapterKey)
        );

        // If there are no chapters defined, get the chapter numbers from the week definition.
        if (weekChapters.length === 0) {
          weekChapters.push(...Object.values(currentWeek.chapters));
        }

        let template = series.templates[currentVolume.weeklyTemplate];
        if (undefined === template) {
          ErrorMessage.error("A weekly template needs to be selected first.");
          return;
        }

        let chaptersText = "";

        // TODO: Is this necessary?
        if (series.chapterNumberPrefix === null) {
          series.chapterNumberPrefix = "";
        }
        if (series.chapterNumberSuffix === null) {
          series.chapterNumberSuffix = "";
        }

        switch (weekChapters.length) {
          case 0:
            break;
          case 1:
            chaptersText =
              (series.chapterNumberPrefix === ""
                ? "Chapter "
                : series.chapterNumberPrefix) +
              weekChapters[0] +
              series.chapterNumberSuffix;
            // TODO: Handle this properly.
            const showTitle =
              0 < weekChapters.length &&
              0 < Object.keys(currentVolume.chapters).length &&
              currentVolume.chapters[weekChapters[0]].title !== "";
            if (showTitle) {
              chaptersText += `　${
                currentVolume.chapters[weekChapters[0]].title
              }`;
            }

            break;
          case 2:
            chaptersText =
              (series.chapterNumberPrefix === ""
                ? "Chapters "
                : series.chapterNumberPrefix) +
              weekChapters.join(" and ") +
              series.chapterNumberSuffix;
            break;
          default:
            chaptersText = `${
              series.chapterNumberPrefix === ""
                ? "Chapter "
                : series.chapterNumberPrefix
            }${weekChapters[0]}–${weekChapters[weekChapters.length - 1]}${
              series.chapterNumberSuffix
            }`;
        }
        template = template.replaceAll("{Chapters}", chaptersText.trim());

        template = template.replace("{Week Number}", currentWeek.number);
        template = template.replace("{Week Start Page}", currentWeek.startPage);
        template = template.replace("{Week End Page}", currentWeek.endPage);
        template = template.replace(
          "{Week Start Date}",
          Template.formatDate(currentWeek.startDate, series.shortDateFormat)
        );
        template = template.replace(
          "{Week Start Timestamp}",
          `[date=${
            new Date(currentWeek.startDate).toISOString().split("T")[0]
          } timezone="Japan"]`
        );

        Template.openButtonAndPopulate(null, template);
      } catch (error) {
        ErrorMessage.handleError(error, "Copying week thread template");
      }
    }

    static formatDate(unparsedDate, format) {
      const date = new Date(unparsedDate);
      const formatters = {
        YYYY: () => date.getFullYear(),
        YY: () => String(date.getFullYear()).slice(-2),
        MMMM: () => date.toLocaleString("default", { month: "long" }),
        MMM: () => date.toLocaleString("default", { month: "short" }),
        MM: () => String(date.getUTCMonth()).padStart(2, "0"),
        M: () => date.getUTCMonth(),
        DD: () => String(date.getUTCDate()).padStart(2, "0"),
        D: () => date.getUTCDate(),
      };

      return format.replace(/YYYY|YY|MMMM|MMM|MM|M|DD|D/g, (match) =>
        formatters[match]()
      );
    }

    static formatVolumeThreadJoin(template, series) {
      const clubMap = {
        abbc: { name: "Absolute Beginner", id: "34698" },
        bbc: { name: "Beginner", id: "19766" },
        ibc: { name: "Intermediate Book", id: "18908" },
        ibc: { name: "Intermediate Manga", id: "65187" },
        abc: { name: "Advanced", id: "44685" },
      };

      const club = clubMap[series.bookClub] || { name: "Unknown", id: "" };

      return template
        .replace("{Club Level}", club.name)
        .replace("{Club Link}", `https://community.wanikani.com/t/${club.id}`);
    }

    static formatVolumeThreadWhereToBuy(template) {
      return template;
    }

    static formatVolumeThreadReadingSchedule(
      template,
      weeks,
      chapters,
      shortDateFormat
    ) {
      const regex = /{Week}(.*){\/Week}/i;
      const weekTemplate = template.match(regex);

      if (weekTemplate === null) {
        return template;
      }

      let weekMarkdown = "";

      for (const [weekKey, currentWeek] of Object.entries(weeks)) {
        const weekChapters = Object.entries(chapters)
          .filter(([chapterKey]) =>
            currentWeek.chapters
              .replace(" ", "")
              .split(",")
              .includes(chapterKey)
          )
          .map(([chapterKey, chapter]) => {
            const prefix = isNaN(chapterKey) ? "" : "Ch ";
            return `${prefix}${chapterKey} ${chapter.title}`.trim();
          });
        // TODO: If chapters are not set up, get chapters from the week.

        // TODO: If there are no chapter titles, should the delimiter be ", " instead?
        // TODO: Support Start Page and End Page.

        weekMarkdown += `${weekTemplate[1]
          .replace("{Week Number}", weekKey)
          .replace(
            "{Week Start Date}",
            Template.formatDate(currentWeek.startDate, shortDateFormat)
          )
          .replace("{Start Page}", currentWeek.startPage)
          .replace("{End Page}", currentWeek.endPage)
          .replace("{Week Chapters}", weekChapters.join("<br/>"))
          .replace(
            "{Page Count}",
            currentWeek.endPage - currentWeek.startPage + 1
          )}\n`;
        // TODO: Separate {Chapters} (volume) and {Chapters} (weekly).
      }

      return template.replace(weekTemplate[0], weekMarkdown.trim());
    }

    static formatVolumeThreadVocabularyList(template, currentVolume) {
      return template.replace(
        "{Vocabulary List}",
        currentVolume.vocabularyList
      );
    }

    static formatVolumeThreadDiscussionRules(template) {
      return template;
    }

    static toHtml(templateName, templateMarkdown, show, series) {
      const templateTableTable = document.createElement("table");
      templateTableTable.id = `kfbc-template-${templateName.replaceAll(
        " ",
        ""
      )}`;
      // Show the first template.
      if (!show) {
        templateTableTable.style.display = "none";
      }

      templateTableTable.classList.add("kfbc-template-table");

      // TODO: Replace the column group with styling via CSS.
      const columnGroup = document.createElement("colgroup");
      const nameColumn = document.createElement("col");
      nameColumn.style.width = "10em";
      columnGroup.appendChild(nameColumn);
      const markdownColumn = document.createElement("col");
      markdownColumn.style.width = "50em";
      columnGroup.appendChild(markdownColumn);
      templateTableTable.appendChild(columnGroup);

      const nameRow = Object.assign(document.createElement("tr"), {
        innerHTML: "",
      });

      const nameLabelCell = document.createElement("td");
      nameLabelCell.appendChild(
        Interface.createLabel("templateName", "Template name")
      );

      const nameValueCell = document.createElement("td");
      nameValueCell.appendChild(
        Object.assign(document.createElement("span"), {
          name: "kfbc-template-name",
          textContent: templateName,
        })
      );

      nameRow.append(nameLabelCell, nameValueCell);
      templateTableTable.appendChild(nameRow);

      const markdownRow = document.createElement("tr");
      const markdownLabelCell = document.createElement("td");
      markdownLabelCell.appendChild(
        Interface.createLabel("template-markdown", "Template markdown")
      );

      const markdownValueCell = document.createElement("td");
      const markdownTextArea = Object.assign(
        document.createElement("textarea"),
        {
          name: "kfbc-template-markdown",
          rows: 10,
          cols: 100,
          textContent: templateMarkdown,
        }
      );

      // Sync updates back to the series object.
      markdownTextArea.addEventListener("input", (e) => {
        series.templates[templateName] = e.target.value;
      });

      markdownValueCell.appendChild(markdownTextArea);
      markdownRow.append(markdownLabelCell, markdownValueCell);
      templateTableTable.appendChild(markdownRow);
      return templateTableTable;
    }
  }

  // MARK: Volume

  class Volume {
    constructor(data = {}) {
      this.volumeNumber = data.volumeNumber?.toString() ?? "";
      this.volumeHomeThread = data.volumeHomeThread ?? "";
      this.coverImage = data.coverImage ?? "";
      this.vocabularyList = data.vocabularyList ?? "";
      this.volumeTemplate = data.volumeTemplate ?? "";
      this.weeklyTemplate = data.weeklyTemplate ?? "";
      this.chapters = data.chapters ?? {};
      this.weeks = data.weeks ?? {};
    }

    static fromJson(json) {
      return EntityUtils.fromJson(Volume, json, {
        chapters: (chapters) =>
          EntityUtils.mapEntities(chapters, Chapter.fromJson, "chapterNumber"),
        weeks: (weeks) =>
          EntityUtils.mapEntities(weeks, Week.fromJson, "weekNumber"),
      });
    }

    currentWeek() {
      const today = new Date();
      const sixDays = 6 * 24 * 60 * 60 * 1000;
      const oldestDate = new Date(today.getTime() - sixDays);
      const newestDate = new Date(today.getTime() + sixDays);

      return Object.values(this.weeks).find((week) => {
        const weekDate = new Date(Date.parse(week.startDate));
        return weekDate > oldestDate && weekDate < newestDate;
      });
    }

    startDate() {
      const sortedWeekKeys = Object.keys(this.weeks).sort();
      return sortedWeekKeys.length > 0
        ? this.weeks[sortedWeekKeys[0]].startDate
        : undefined;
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
      const volumeHomeThreadInput = ValidationHelper.createValidatedInput(
        "volume-home-thread",
        "volumeHomeThread",
        this.volumeHomeThread,
        this,
        this.syncValue,
        Validators.presets.optionalText,
        { placeholder: "Thread ID or URL" }
      );
      volumeDetailsDiv.appendChild(
        Interface.addThreadLinkOverlay(volumeHomeThreadInput)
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
          { type: "url", placeholder: "![image|...", debounce: true }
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

      chaptersHeaderRow.append(
        ...["Number", "Title", "Remove"].map((headerText) =>
          Object.assign(document.createElement("th"), {
            textContent: headerText,
          })
        )
      );

      chaptersTableHead.appendChild(chaptersHeaderRow);
      chaptersTable.appendChild(chaptersTableHead);

      const chaptersTableBody = document.createElement("tbody");

      // Add existing chapters
      for (const [chapterNumber, chapter] of Object.entries(this.chapters)) {
        chaptersTableBody.appendChild(chapter.toHtml(series));
      }

      // Add initial empty row if no chapters exist
      if (Object.keys(this.chapters).length === 0) {
        const initialChapter = new Chapter({ chapterNumber: 1 });
        this.chapters[1] = initialChapter;
        chaptersTableBody.appendChild(initialChapter.toHtml(series));
      }

      chaptersTable.appendChild(chaptersTableBody);

      // Setup auto-row functionality
      AutoRowManager.setupAutoRows(chaptersTable, {
        createNewRow: (data, series) => {
          const selectedVolume = series.selectedVolume();
          const newChapter = new Chapter(data);
          selectedVolume.chapters[data.chapterNumber] = newChapter;
          return newChapter.toHtml(series);
        },
        getNextRowData: AutoRowManager.getNextChapterData,
        series: series,
        entityType: "chapter",
      });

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

      weeksHeaderRow.append(
        ...weekHeaders.map((headerText) =>
          Object.assign(document.createElement("th"), {
            textContent: headerText,
          })
        )
      );

      weeksTableHead.appendChild(weeksHeaderRow);
      weeksTable.appendChild(weeksTableHead);

      const weeksTableBody = document.createElement("tbody");

      // Add existing weeks
      for (const [weekNumber, week] of Object.entries(this.weeks)) {
        weeksTableBody.appendChild(week.toHtml(series));
      }

      // Add initial empty row if no weeks exist
      if (Object.keys(this.weeks).length === 0) {
        const initialWeek = new Week({ weekNumber: 1 });
        this.weeks[1] = initialWeek;
        weeksTableBody.appendChild(initialWeek.toHtml(series));
      }

      weeksTable.appendChild(weeksTableBody);

      // Setup auto-row functionality
      AutoRowManager.setupAutoRows(weeksTable, {
        createNewRow: (data, series) => {
          const selectedVolume = series.selectedVolume();
          const newWeek = new Week(data);
          selectedVolume.weeks[data.weekNumber] = newWeek;
          return newWeek.toHtml(series);
        },
        getNextRowData: AutoRowManager.getNextWeekData,
        series: series,
        entityType: "week",
      });

      weeksDiv.appendChild(weeksTable);
      volumeDiv.appendChild(weeksDiv);

      return volumeDiv;
    }
  }

  // MARK: Week

  class Week {
    constructor(data = {}) {
      this.weekNumber = (data.number || data.weekNumber || "").toString();
      this.number = this.weekNumber;
      this.weekThread = data.weekThread || "";
      this.startDate = data.startDate || "";
      this.chapters = data.chapters || "";
      this.startPage = data.startPage || "";
      this.endPage = data.endPage || "";
    }

    static fromJson(json) {
      return EntityUtils.fromJson(Week, json);
    }

    // Use shared sync utility
    syncValue(object, validator = null) {
      return SyncUtils.createSyncHandler(object, validator);
    }

    toHtml(series) {
      const tableRow = document.createElement("tr");
      tableRow.dataset.number = this.number;

      // Define cell configurations
      const cellConfigs = [
        {
          id: "number",
          name: "number",
          value: this.number,
          validator: (input) =>
            Validators.presets.requiredNumber(input, { min: 1 }),
          options: { type: "text", required: true },
        },
        {
          id: "week-thread",
          name: "weekThread",
          value: this.weekThread,
          validator: Validators.presets.optionalText,
          options: { type: "text", placeholder: "Thread ID or URL" },
        },
        {
          id: "start-date",
          name: "startDate",
          value: this.startDate.substring(0, 10),
          validator: Validators.presets.date,
          options: { type: "date", required: true },
        },
        {
          id: "chapters",
          name: "chapters",
          value: this.chapters,
          validator: Validators.presets.optionalText,
          options: { type: "text", placeholder: "1,2,3 or 1-3" },
        },
        {
          id: "start-page",
          name: "startPage",
          value: this.startPage,
          validator: (input) => Validators.presets.number(input, { min: 1 }),
          options: { type: "number", min: 1, placeholder: "1" },
        },
        {
          id: "end-page",
          name: "endPage",
          value: this.endPage,
          validator: (input) => Validators.presets.number(input, { min: 1 }),
          options: { type: "number", min: 1, placeholder: "10" },
        },
      ];

      // Create input cells
      cellConfigs.forEach((config) => {
        tableRow.appendChild(
          EntityUtils.createInputCell({
            ...config,
            object: this,
            syncMethod: this.syncValue,
          })
        );
      });

      // Add remove cell
      tableRow.appendChild(
        EntityUtils.createRemoveCell(() => this.removeWeek(tableRow, series))
      );
      TableNavigator.enableRowNavigation(tableRow);

      return tableRow;
    }

    removeWeek(row, series) {
      const selectedVolume = series.selectedVolume();
      const weekNumber = row.dataset.number;
      if (weekNumber in selectedVolume.weeks) {
        delete selectedVolume.weeks[weekNumber];
      }
      row.remove();
    }
  }

  // MARK: Load File

  // Ensure there is file API support.
  if (!window.File || !window.FileReader || !window.FileList || !window.Blob) {
    ErrorMessage.set("File APIs are not fully supported.");
  }

  let dropZone = document.getElementsByTagName("body")[0];

  // Show copy icon when dragging over.
  dropZone.addEventListener("dragover", (e) => {
    e.stopPropagation();
    e.preventDefault();
    e.dataTransfer.dropEffect = "copy";
  });

  // Get the file data on drop.
  dropZone.addEventListener("drop", (e) => {
    try {
      ErrorMessage.clear();

      e.stopPropagation();
      e.preventDefault();

      if (!e.dataTransfer || !e.dataTransfer.files) {
        ErrorMessage.error("File drop not supported or no files detected.");
        return;
      }

      if (e.dataTransfer.files.length === 0) {
        ErrorMessage.warning("No files were dropped.");
        return;
      }

      if (e.dataTransfer.files.length > 1) {
        ErrorMessage.error("Please drag only one file.");
        return;
      }

      // Get first dragged file.
      const file = e.dataTransfer.files[0];

      // Validate file size (limit to 10MB)
      const maxSize = 10 * 1024 * 1024; // 10MB
      if (file.size > maxSize) {
        ErrorMessage.error("File is too large. Maximum size is 10MB.");
        return;
      }

      // Check file type - allow both .json files and files without extension
      const isJsonFile =
        file.type === "application/json" ||
        file.name.toLowerCase().endsWith(".json") ||
        file.type === "";

      if (!isJsonFile) {
        ErrorMessage.error("Please drag a JSON file.");
        return;
      }

      const reader = new FileReader();

      reader.addEventListener("load", (e2) => {
        try {
          loadFromFileText(e2.target.result);
          const bookList = document.getElementById("kfbc-book-list");
          if (bookList) {
            bookList.selectedIndex = 0;
          }
        } catch (error) {
          ErrorMessage.handleError(error, "Processing dropped file");
        }
      });

      reader.addEventListener("error", () => {
        ErrorMessage.error("Failed to read the dropped file.");
      });

      reader.readAsText(file);
    } catch (error) {
      ErrorMessage.handleError(error, "Handling file drop");
    }
  });

  function loadFromStorage(title) {
    try {
      ErrorMessage.clear();

      if (!title || title.trim() === "") {
        loadFromFileText("{}");
        return;
      }

      const fileText = localStorage.getItem(`${storagePrefix}${title}`);
      if (fileText == null) {
        ErrorMessage.warning(`No saved data found for "${title}"`);
        loadFromFileText("{}");
        return;
      }

      series = Series.load(title);
      const currentVolume = series.currentVolume();
      if (currentVolume !== null) {
        series.selectedVolumeNumber = currentVolume.volumeNumber;
      }

      const targetDiv = document.getElementById("kfbc-content");
      if (!targetDiv) {
        throw new Error("Content container not found");
      }

      const newContent = series.toHtml(series);
      // Ensure the new content is visible
      newContent.style.removeProperty("display");
      targetDiv.replaceWith(newContent);
      Interface.refreshButtons();

      // Initialize table and form navigation after loading
      setTimeout(() => {
        TableNavigator.enableAllNavigation();
      }, 0);

      ErrorMessage.success(`Loaded "${title}" successfully`);
    } catch (error) {
      ErrorMessage.handleError(error, `Loading "${title}" from storage`);
      // Fallback to empty state
      loadFromFileText("{}");
    }
  }

  function loadFromFileText(text) {
    try {
      ErrorMessage.clear();

      if (!text || typeof text !== "string") {
        throw new Error("Invalid file content");
      }

      let jsonData;
      try {
        jsonData = JSON.parse(text);
      } catch (parseError) {
        throw new Error(`Invalid JSON format: ${parseError.message}`);
      }

      series = Series.fromJson(jsonData);

      const targetDiv = document.getElementById("kfbc-content");
      if (!targetDiv) {
        throw new Error("Content container not found");
      }

      const newContent = series.toHtml(series);
      // Ensure the new content is visible
      newContent.style.removeProperty("display");
      targetDiv.replaceWith(newContent);

      Interface.showSeriesSection("series");
      Interface.refreshButtons();

      // Initialize table and form navigation after loading
      setTimeout(() => {
        TableNavigator.enableAllNavigation();
      }, 0);

      if (jsonData && Object.keys(jsonData).length > 0) {
        ErrorMessage.success("File loaded successfully");
      }
    } catch (error) {
      ErrorMessage.handleError(error, "Loading file content");

      // Create minimal fallback series if JSON parsing completely fails
      try {
        series = Series.fromJson({});
        const targetDiv = document.getElementById("kfbc-content");
        if (targetDiv) {
          const newContent = series.toHtml(series);
          // Ensure the new content is visible
          newContent.style.removeProperty("display");
          targetDiv.replaceWith(newContent);
        }
        Interface.refreshButtons();
      } catch (fallbackError) {
        console.error("Critical error during fallback:", fallbackError);
        ErrorMessage.error("Critical error occurred. Please refresh the page.");
      }
    }
  }

  function addTemplateListItem(templateName, selectItem) {
    const templatesList = document.getElementById("kfbc-templates-list");

    templatesList.appendChild(
      Object.assign(document.createElement("option"), {
        selected: selectItem || false,
        textContent: templateName,
        value: templateName.replaceAll(" ", ""),
      })
    );
  }

  function addTemplateTable(templateName, templateText, isFirstTemplate) {
    series.templates[templateName] = templateText;
    const templateTables = document.getElementById("kfbc-template-tables");
    templateTables.appendChild(
      Template.toHtml(templateName, templateText, true, series)
    );
  }

  // Hide all templates except for the one to show.
  function displayTemplate(templateList) {
    const templates = document.getElementsByClassName("kfbc-template-table");
    for (const element of templates) {
      if (`kfbc-template-${templateList.value}` === element.id) {
        element.style.removeProperty("display");
      } else {
        element.style.display = "none";
      }
    }
  }

  function addVolumeToList(volumesList, volumeNumber, selectVolume) {
    volumesList.appendChild(
      Object.assign(document.createElement("option"), {
        selected: selectVolume || false,
        textContent: `Volume ${volumeNumber}`,
        value: `volume${volumeNumber}`,
      })
    );
  }

  function addLink(address, volumeContainer) {
    volumeContainer = volumeContainer || Interface.currentVolume();

    const tableBodyElement = volumeContainer.querySelector(
      'div[name="kfbc-links"]>table[name="kfbc-links"]>tbody'
    );

    let url;
    try {
      url = new URL(address);
    } catch (error) {
      ErrorMessage.error(`Invalid URL: ${address}`);
      return;
    }

    const siteConfigs = {
      "www.amazon.co.jp": {
        name: "Amazon",
        tokens: {
          "Purchase Physical": /\/dp\/([0-9][^/]*)/,
          "Purchase Digital": /\/dp\/([A-z][^/]*)/,
        },
      },
      "bookwalker.jp": {
        name: "Book Walker",
        tokens: { "Purchase Digital": /\/([^/]*)/ },
      },
      "www.cdjapan.co.jp": {
        name: "CD Japan",
        tokens: { "Purchase Physical": /\/product\/([^/]*)/ },
      },
      "www.kobo.com": {
        name: "Kobo",
        tokens: { "Purchase Digital": /\/ebook\/([^/]*)/ },
      },
      "books.rakuten.co.jp": {
        name: "Rakuten",
        tokens: {
          "Purchase Physical": /\/rb\/([^/]*)/,
          "Purchase Digital": /\/rk\/([^/]*)/,
        },
      },
      "comic.pixiv.net": {
        name: "Pixiv",
        tokens: { "Purchase Digital": /\/store\/variants\/([^/]*)/ },
      },
      "ebookjapan.yahoo.co.jp": {
        name: "Yahoo",
        tokens: { "Purchase Physical": /\/books\/([^/]*\/[^/]*)/ },
      },
      "learnnatively.com": {
        name: "Natively",
        tokens: { Book: /\/book\/([^/]*)/, Series: /\/series\/([^/]*)/ },
      },
    };

    const siteConfig = siteConfigs[url.hostname] || {
      name: `Unknown (${url.hostname})`,
      tokens: {},
    };

    // Find matching token type
    const tokenType =
      Object.entries(siteConfig.tokens).find(([, pattern]) =>
        url.pathname.match(pattern)
      )?.[0] || "Unknown";

    const rowElement = document.createElement("tr");

    // Link cell
    const linkCell = Object.assign(document.createElement("td"), {
      className: `kfbc-favicon kfbc-${siteConfig.name
        .toLowerCase()
        .replace(" ", "-")}`,
    });

    const linkElement = Object.assign(document.createElement("a"), {
      href: address,
      textContent: siteConfig.name,
    });

    linkCell.appendChild(linkElement);

    // Type cell
    const typeCell = Object.assign(document.createElement("td"), {
      textContent: tokenType,
    });

    // Remove cell
    const removeCell = document.createElement("td");
    const removeSpan = Object.assign(document.createElement("span"), {
      className: "kfbc-clickable",
      textContent: "➖",
    });
    removeSpan.addEventListener("click", () =>
      Interface.removeVolumeLink(removeSpan)
    );
    removeCell.appendChild(removeSpan);

    rowElement.append(linkCell, typeCell, removeCell);
    tableBodyElement.appendChild(rowElement);
  }

  function loadLinks(links, volumeContainer) {
    return;

    // const linksList = addLinksList(volumeContainer).firstChild

    // for (let address of links) {
    // addLink(address, volumeContainer)
    // }
  }

  const iconId = "kf-bc-icon";
  const formId = "kfbc-form";
  const closedIcon = "📓";
  const openIcon = "📖";

  // Also call event on page load
  addBookClubManagerIcon();

  // Add a button to the right of .title-wrapper > h1 to add a book club based on current page
  function addBookClubManagerIcon() {
    const iconList = document.querySelector('[id^="ember"] nav ul');

    const listItem = document.createElement("li");
    listItem.id = iconId;
    listItem.style.fontSize = "16px";
    listItem.style.cursor = "pointer";
    listItem.textContent = closedIcon;
    listItem.addEventListener("click", () => {
      showHideBookClubManager();
    });
    iconList.append(listItem);
  }

  function showHideBookClubManager() {
    const initialStatus = document.getElementById(iconId).textContent;
    if (initialStatus === closedIcon) {
      showBookClubManager();
    } else {
      hideBookClubManager();
    }
  }

  function showBookClubManager() {
    document.getElementById(iconId).textContent = openIcon;

    let popup = document.createElement("div");
    popup.id = formId;
    popup.innerHTML = `
<div style="display: flex; gap: 1rem; margin-block: 1rem; height: 2rem;">
  <div>Series: <select id="kfbc-book-list"><option hidden disabled selected value>Select Book/Series</option></select></div>
  <div id="kfbc-errors"></div>
</div>

<div id="kfbc-layout">

  <div id="kfbc-target"></div>

  <div id="kfbc-buttons">
    <button class="btn btn-icon-text btn-primary create" id="kfbc-save-storage" disabled>💾&nbsp;Save&nbsp;to&nbsp;Browser</button>
    <button class="btn btn-icon-text btn-primary create" id="kfbc-download-file" disabled>💾&nbsp;Save&nbsp;to&nbsp;File</button>
    <button class="btn btn-icon-text btn-primary create" id="kfbc-delete-storage" disabled>❌&nbsp;Delete&nbsp;from&nbsp;Browser</button>
    <button class="btn btn-icon-text btn-primary create" id="kfbc-load-file">📁&nbsp;Load&nbsp;from&nbsp;File</button>
    <br/>
    <br/>
    <button class="btn btn-icon-text btn-primary create" id="kfbc-copy-sheets-macro" disabled style="height: 2em;">📋&nbsp;Copy&nbsp;Sheets&nbsp;Macro</button>
    <button class="btn btn-icon-text btn-primary create" id="kfbc-copy-volume-thread" disabled style="height: 2em;">📋&nbsp;Create&nbsp;Volume&nbsp;Thread</button>
    <button class="btn btn-icon-text btn-primary create" id="kfbc-copy-week-thread" disabled style="height: 2em;">📋&nbsp;Create&nbsp;Week&nbsp;Post</button>
  </div>

  <div id="kfbc-content" style="display: none;"></div>
   <!-- TODO: Support removing a volume. -->

</div>
`;

    // Display book club manager.
    document.querySelector("#main-container").append(popup);

    // --- Begin copied from local file. -------------------- //
    series = new Series("");

    document.getElementById("kfbc-save-storage").onclick = function () {
      series.save();
    };
    document.getElementById("kfbc-delete-storage").onclick = function () {
      series.deleteFromStorage(true);
    };
    document.getElementById("kfbc-download-file").onclick = function () {
      series.download();
    };
    /*document.getElementById("kfbc-load-file").onclick = async () => {
      const fileHandle = await showOpenFilePicker.call(undefined, {
        types: [{ description: "JSON files", accept: { "json/*": [".json"] } }],
        multiple: false,
      });
      //const data = JSON.parse(await (await fileHandle[0].getFile()).text())
      const data = await (await fileHandle[0].getFile()).text();
      console.log(data);
      loadFromFileText(data);
    };*/

    document.getElementById("kfbc-copy-volume-thread").onclick = function () {
      Template.copyVolumeThread(series);
    };
    document.getElementById("kfbc-copy-sheets-macro").onclick = function () {
      Macro.copySheetsMacro(series);
    };
    document.getElementById("kfbc-copy-week-thread").onclick = function () {
      Template.copyWeekThread(series);
    };

    document.getElementById("kfbc-book-list").onchange = function () {
      loadFromStorage(this.value);
    };

    Interface.showBookList();

    // Load an empty book club.
    loadFromFileText("{}");
    // --- End copied from local file. ---------------------- //
  }

  function hideBookClubManager() {
    const popUp = document.getElementById(formId);
    popUp.parentElement.removeChild(popUp);
    document.getElementById(iconId).textContent = closedIcon;
  }

  /*setTimeout(() => {
    InterfaceNavigationEnhancements.initializeNavigation();
  }, 200);*/
})();
