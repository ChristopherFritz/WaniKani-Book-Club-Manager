/* eslint-disable no-unused-vars */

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
        let newValue = this.value;

        if (validator) {
          const validatedValue = validator(newValue);
          if (validatedValue === null) return; // Validation failed
          newValue = validatedValue;
        }

        Validators.clearError(this);
        object[this.name] = newValue;

        if (validator) {
          this.classList.add("kfbc-input-success");
          setTimeout(() => this.classList.remove("kfbc-input-success"), 2000);
        }
      } catch (error) {
        console.error("Error updating value:", error);
        Validators.showError(this, "Failed to update value");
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
        Validators.clearError(this);
        object[this.name] = this.checked;
      } catch (error) {
        console.error("Error updating checked state:", error);
        Validators.showError(this, "Failed to update checkbox");
      }
    };
  }
}
