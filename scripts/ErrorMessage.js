/* eslint-disable no-unused-vars */

class ErrorMessage {
  static errorTypes = {
    ERROR: 'error',
    WARNING: 'warning', 
    INFO: 'info',
    SUCCESS: 'success'
  };

  static set(message, type = this.errorTypes.ERROR) {
    try {
      const errorElement = document.getElementById('kfbc-errors');
      if (!errorElement) {
        console.error('Error display element not found');
        return;
      }

      if (message !== '') {
        const prefixes = {
          [this.errorTypes.ERROR]: 'Error: ',
          [this.errorTypes.WARNING]: 'Warning: ',
          [this.errorTypes.INFO]: 'Info: ',
          [this.errorTypes.SUCCESS]: 'Success: '
        };
        message = `${prefixes[type] || prefixes[this.errorTypes.ERROR]}${message}`;
      }

      errorElement.textContent = message;
      
      // Add appropriate CSS classes for styling
      errorElement.className = `kfbc-message kfbc-message-${type}`;
      
      // Auto-clear success messages after 5 seconds
      if (type === this.errorTypes.SUCCESS) {
        setTimeout(() => this.clear(), 5000);
      }
    } catch (error) {
      console.error('Failed to set error message:', error);
    }
  }

  static clear() {
    try {
      const errorElement = document.getElementById('kfbc-errors');
      if (errorElement) {
        errorElement.textContent = '';
        errorElement.className = '';
      }
    } catch (error) {
      console.error('Failed to clear error message:', error);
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
  static handleError(error, context = 'Unknown operation') {
    const message = error?.message || 'An unknown error occurred';
    console.error(`Error in ${context}:`, error);
    this.error(`${context}: ${message}`);
  }

  /**
   * Safely executes an async operation with error handling
   * @param {Function} operation - Async function to execute
   * @param {string} context - Context description for error reporting
   * @returns {Promise} The operation result or null if failed
   */
  static async safeExecute(operation, context = 'Operation') {
    try {
      const result = await operation();
      return result;
    } catch (error) {
      this.handleError(error, context);
      return null;
    }
  }
}
