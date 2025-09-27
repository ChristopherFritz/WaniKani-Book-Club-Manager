/* eslint-disable no-unused-vars */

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
      .map(validator => validator(value))
      .find(result => !result.isValid);
    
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
        textContent: message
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
    const validatorArray = Array.isArray(validators) ? validators : [validators];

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
