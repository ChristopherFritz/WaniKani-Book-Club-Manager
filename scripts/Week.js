/* eslint-disable no-unused-vars */

/* globals
  Interface
*/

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
