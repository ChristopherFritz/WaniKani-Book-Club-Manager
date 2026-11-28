let series = new Series("");

// Setup event listeners using modern approach with error handling
const eventMappings = [
  {
    id: "kfbc-save-storage",
    handler: () => series.save(),
    description: "saving series",
  },
  {
    id: "kfbc-delete-storage",
    handler: () => series.deleteFromStorage(true),
    description: "deleting series",
  },
  {
    id: "kfbc-download-file",
    handler: () => series.download(),
    description: "downloading file",
  },
  {
    id: "kfbc-copy-volume-thread",
    handler: async () => await Template.copyVolumeThread(series),
    description: "copying volume thread",
    async: true,
  },
  {
    id: "kfbc-copy-sheets-macro",
    handler: async () => await Macro.copySheetsMacro(series),
    description: "copying sheets macro",
    async: true,
  },
  {
    id: "kfbc-copy-week-thread",
    handler: async () => await Template.copyWeekThread(series),
    description: "copying week thread",
    async: true,
  },
];

eventMappings.forEach(({ id, handler, description, async: isAsync }) => {
  const element = document.getElementById(id);
  if (!element) {
    console.warn(`Element with id "${id}" not found`);
    return;
  }

  element.addEventListener("click", async (event) => {
    try {
      event.preventDefault();

      if (isAsync) {
        await handler();
      } else {
        handler();
      }
    } catch (error) {
      ErrorMessage.handleError(error, description || "performing action");
    }
  });
});

document
  .getElementById("kfbc-book-list")
  .addEventListener("change", (event) => {
    try {
      loadFromStorage(event.target.value);
    } catch (error) {
      ErrorMessage.handleError(error, "switching to selected series");
    }
  });

Interface.showBookList();

// Load an empty book club.
loadFromFileText("{}");
