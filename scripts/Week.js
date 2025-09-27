/* eslint-disable no-unused-vars */

/* globals
  Interface
*/

class Week {
  constructor(weekNumber) {
    this.weekNumber = weekNumber.toString();
    this.number = weekNumber.toString();
    this.weekThread = "";
    this.startDate = "";
    this.chapters = "";
    this.startPage = "";
    this.endPage = "";
  }

  static fromJson(json) {
    let week = new Week(json.number);
    week.number = json.number;
    week.weekThread = json.weekThread;
    week.startDate = json.startDate;
    week.chapters = json.chapters;
    week.startPage = json.startPage;
    week.endPage = json.endPage;

    return week;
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
        (input) => Validators.presets.requiredNumber(input, { min: 1 }),
        { type: "text", required: true }
      )
    );
    tableRow.appendChild(numberCell);

    const threadCell = document.createElement("td");
    threadCell.appendChild(
      ValidationHelper.createValidatedInput(
        "week-thread",
        "weekThread",
        this.weekThread,
        this,
        this.syncValue,
        Validators.presets.optionalText,
        { type: "text", placeholder: "Thread ID or URL" }
      )
    );
    tableRow.appendChild(threadCell);

    const startDateCell = document.createElement("td");
    startDateCell.appendChild(
      ValidationHelper.createValidatedInput(
        "start-date",
        "startDate",
        this.startDate.substring(0, 10),
        this,
        this.syncValue,
        Validators.presets.date,
        { type: "date", required: true }
      )
    );
    tableRow.appendChild(startDateCell);

    const chaptersCell = document.createElement("td");
    chaptersCell.appendChild(
      ValidationHelper.createValidatedInput(
        "chapters",
        "chapters",
        this.chapters,
        this,
        this.syncValue,
        Validators.presets.optionalText,
        { type: "text", placeholder: "1,2,3 or 1-3" }
      )
    );
    tableRow.appendChild(chaptersCell);

    const startPageCell = document.createElement("td");
    startPageCell.appendChild(
      ValidationHelper.createValidatedInput(
        "start-page",
        "startPage",
        this.startPage,
        this,
        this.syncValue,
        (input) => Validators.presets.number(input, { min: 1 }),
        { type: "number", min: 1, placeholder: "1" }
      )
    );
    tableRow.appendChild(startPageCell);

    const endPageCell = document.createElement("td");
    endPageCell.appendChild(
      ValidationHelper.createValidatedInput(
        "end-page",
        "endPage",
        this.endPage,
        this,
        this.syncValue,
        (input) => Validators.presets.number(input, { min: 1 }),
        { type: "number", min: 1, placeholder: "10" }
      )
    );
    tableRow.appendChild(endPageCell);

    const removeCell = document.createElement("td");
    removeCell.textContent = "➖";
    removeCell.classList.add("kfbc-clickable");
    removeCell.addEventListener("click", () => {
      this.removeWeek(removeCell, series);
    });
    tableRow.appendChild(removeCell);

    // Enable keyboard navigation for this row
    TableNavigator.enableRowNavigation(tableRow);

    return tableRow;
  }

  removeWeek(element, series) {
    const selectedVolume = series.selectedVolume();
    const weekNumber = element.parentElement.dataset.number;
    if (weekNumber in selectedVolume.weeks) {
      delete selectedVolume.weeks[weekNumber];
    }
    element.parentElement.remove();
  }
}
