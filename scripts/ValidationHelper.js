/* eslint-disable no-unused-vars */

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
      inputElement.removeEventListener("input", inputElement._originalHandler);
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
