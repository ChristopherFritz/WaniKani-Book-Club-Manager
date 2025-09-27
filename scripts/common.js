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
        if (!object || typeof object !== 'object') {
          throw new Error('Invalid target object for sync handler');
        }

        if (!this.name) {
          throw new Error('Input element missing name attribute');
        }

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
          setTimeout(() => {
            try {
              this.classList.remove("kfbc-input-success");
            } catch (e) {
              // Element might have been removed from DOM
              console.warn('Could not remove success class - element may be removed');
            }
          }, 2000);
        }
      } catch (error) {
        console.error("Error updating value:", error);
        const errorMessage = error.message || "Failed to update value";
        
        if (typeof Validators !== 'undefined' && Validators.showError) {
          Validators.showError(this, errorMessage);
        } else {
          // Fallback error display
          this.style.borderColor = 'red';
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
        if (!object || typeof object !== 'object') {
          throw new Error('Invalid target object for checkbox sync handler');
        }

        if (!this.name) {
          throw new Error('Checkbox element missing name attribute');
        }

        if (typeof Validators !== 'undefined' && Validators.clearError) {
          Validators.clearError(this);
        }
        
        object[this.name] = this.checked;
      } catch (error) {
        console.error("Error updating checked state:", error);
        const errorMessage = error.message || "Failed to update checkbox";
        
        if (typeof Validators !== 'undefined' && Validators.showError) {
          Validators.showError(this, errorMessage);
        } else {
          // Fallback error display
          this.style.borderColor = 'red';
          this.title = errorMessage;
        }
      }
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
