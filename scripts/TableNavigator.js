/* eslint-disable no-unused-vars */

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

    inputs.forEach(input => {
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
    if (!["ArrowUp", "ArrowDown"].includes(event.key)) return;

    const { target: currentInput } = event;
    const currentCell = currentInput.closest("td");
    const currentRow = currentInput.closest("tr");

    if (!currentCell || !currentRow) return;

    const columnIndex = Array.from(currentRow.cells).indexOf(currentCell);
    const targetRow = event.key === "ArrowUp" 
      ? currentRow.previousElementSibling 
      : currentRow.nextElementSibling;

    // Skip header rows for up navigation
    if (event.key === "ArrowUp" && targetRow?.tagName.toLowerCase() === "thead") return;
    if (!targetRow) return;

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
    document.querySelectorAll("table:not(.kfbc-navigation-enabled)")
      .forEach(table => this.enableNavigation(table));
  }

  static enableDataTables() {
    const selector = 'table[name="kfbc-chapters"]:not(.kfbc-navigation-enabled), table[name="kfbc-weeks"]:not(.kfbc-navigation-enabled)';
    document.querySelectorAll(selector)
      .forEach(table => this.enableNavigation(table));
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
    row.querySelectorAll("input:not([data-nav-enabled])")
      .forEach(input => {
        input.addEventListener("keydown", this.handleKeyDown);
        input.setAttribute("tabindex", input.getAttribute("tabindex") || "0");
        input.setAttribute("data-nav-enabled", "true");
      });
  }

  /**
   * Enables keyboard navigation for form inputs outside of tables.
   * @param {HTMLElement} container - Container element containing form inputs
   */
  static enableFormNavigation(container = document) {
    const inputs = container.querySelectorAll("input:not(table input)");

    inputs.forEach((input) => {
      // Skip if already has form navigation enabled
      if (input.hasAttribute("data-form-nav-enabled")) {
        return;
      }

      input.addEventListener("keydown", TableNavigator.handleFormKeyDown);
      input.setAttribute("data-form-nav-enabled", "true");

      if (!input.hasAttribute("tabindex")) {
        input.setAttribute("tabindex", "0");
      }
    });
  }

  /**
   * Handles keydown events for form navigation outside of tables.
   * @param {KeyboardEvent} event - The keyboard event
   */
  static handleFormKeyDown(event) {
    if (event.key !== "ArrowUp" && event.key !== "ArrowDown") {
      return; // Only handle up/down arrows
    }

    const currentInput = event.target;

    // Don't interfere with table navigation
    if (currentInput.closest("table")) {
      return;
    }

    // Get all form inputs in the same container
    const container = currentInput.closest("#kfbc-content") || document;
    const allInputs = Array.from(
      container.querySelectorAll("input:not(table input)")
    ).filter((input) => {
      // Only include visible inputs
      const style = getComputedStyle(input);
      return style.display !== "none" && style.visibility !== "hidden";
    });

    const currentIndex = allInputs.indexOf(currentInput);
    if (currentIndex === -1) return;

    let targetIndex;
    if (event.key === "ArrowUp") {
      targetIndex = currentIndex - 1;
    } else if (event.key === "ArrowDown") {
      targetIndex = currentIndex + 1;
    }

    // Wrap around if at boundaries
    if (targetIndex < 0) {
      targetIndex = allInputs.length - 1;
    } else if (targetIndex >= allInputs.length) {
      targetIndex = 0;
    }

    const targetInput = allInputs[targetIndex];
    if (targetInput) {
      event.preventDefault();
      targetInput.focus();

      // Select all text in the target input for easy editing
      if (
        targetInput.type === "text" ||
        targetInput.type === "number" ||
        targetInput.type === "url" ||
        targetInput.type === "email"
      ) {
        targetInput.select();
      }
    }
  }

  /**
   * Enables navigation for all form inputs and tables.
   */
  static enableAllNavigation() {
    TableNavigator.enableDataTables();
    TableNavigator.enableFormNavigation();
  }
}
