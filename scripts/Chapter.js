/* eslint-disable no-unused-vars */

/* globals
  Interface
*/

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
      EntityUtils.createRemoveCell(() => this.removeChapter(tableRow, series)),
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
