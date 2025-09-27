/* eslint-disable no-unused-vars */

/* globals
  Interface
*/

class Chapter {
  constructor(chapterNumber) {
    this.chapterNumber = chapterNumber.toString();
    this.number = chapterNumber.toString();
    this.title = "";
  }

  static fromJson(json) {
    let chapter = new Chapter(json.number);
    chapter.title = json.title;

    return chapter;
  }

  // Use shared sync utility
  syncValue(object, validator = null) {
    return SyncUtils.createSyncHandler(object, validator);
  }

  toHtml(series) {
    const tableRow = document.createElement("tr");
    tableRow.dataset.number = this.number;

    const numberCell = document.createElement("td");
    numberCell.appendChild(
      ValidationHelper.createValidatedInput(
        "number",
        "number",
        this.number,
        this,
        this.syncValue,
        Validators.presets.chapter,
        { type: "text", required: true }
      )
    );
    tableRow.appendChild(numberCell);

    const titleCell = document.createElement("td");
    titleCell.appendChild(
      ValidationHelper.createValidatedInput(
        "title",
        "title",
        this.title,
        this,
        this.syncValue,
        Validators.presets.optionalText,
        { type: "text", placeholder: "Chapter title (optional)" }
      )
    );
    tableRow.appendChild(titleCell);

    const removeCell = document.createElement("td");
    removeCell.textContent = "➖";
    removeCell.classList.add("kfbc-clickable");
    removeCell.addEventListener("click", () => {
      this.removeChapter(removeCell, series);
    });
    tableRow.appendChild(removeCell);

    // Enable keyboard navigation for this row
    TableNavigator.enableRowNavigation(tableRow);

    return tableRow;
  }

  removeChapter(element, series) {
    const selectedVolume = series.selectedVolume();
    const chapterNumber = element.parentElement.dataset.number;
    if (chapterNumber in selectedVolume.chapters) {
      delete selectedVolume.chapters[chapterNumber];
    }
    element.parentElement.remove();
  }
}
