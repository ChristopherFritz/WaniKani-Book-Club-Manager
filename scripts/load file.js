/* eslint-disable no-unused-vars */

/* globals
  ErrorMessage,
  FileReader,
  Interface,
  localStorage,
  Series,
  series,
  showVolumes,
  storagePrefix,
  Template
*/

// Ensure there is file API support.
if (!window.File || !window.FileReader || !window.FileList || !window.Blob) {
  ErrorMessage.set("File APIs are not fully supported.");
}

let dropZone = document.getElementsByTagName("body")[0];

// Show copy icon when dragging over.
dropZone.addEventListener("dragover", (e) => {
  e.stopPropagation();
  e.preventDefault();
  e.dataTransfer.dropEffect = "copy";
});

// Get the file data on drop.
dropZone.addEventListener("drop", (e) => {
  try {
    ErrorMessage.clear();

    e.stopPropagation();
    e.preventDefault();

    if (!e.dataTransfer || !e.dataTransfer.files) {
      ErrorMessage.error("File drop not supported or no files detected.");
      return;
    }

    if (e.dataTransfer.files.length === 0) {
      ErrorMessage.warning("No files were dropped.");
      return;
    }

    if (e.dataTransfer.files.length > 1) {
      ErrorMessage.error("Please drag only one file.");
      return;
    }

    // Get first dragged file.
    const file = e.dataTransfer.files[0];

    // Validate file size (limit to 10MB)
    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
      ErrorMessage.error("File is too large. Maximum size is 10MB.");
      return;
    }

    // Check file type - allow both .json files and files without extension
    const isJsonFile =
      file.type === "application/json" ||
      file.name.toLowerCase().endsWith(".json") ||
      file.type === "";

    if (!isJsonFile) {
      ErrorMessage.error("Please drag a JSON file.");
      return;
    }

    const reader = new FileReader();

    reader.addEventListener("load", (e2) => {
      try {
        loadFromFileText(e2.target.result);
        const bookList = document.getElementById("kfbc-book-list");
        if (bookList) {
          bookList.selectedIndex = 0;
        }
      } catch (error) {
        ErrorMessage.handleError(error, "Processing dropped file");
      }
    });

    reader.addEventListener("error", () => {
      ErrorMessage.error("Failed to read the dropped file.");
    });

    reader.readAsText(file);
  } catch (error) {
    ErrorMessage.handleError(error, "Handling file drop");
  }
});

function loadFromStorage(title) {
  try {
    ErrorMessage.clear();

    if (!title || title.trim() === "") {
      loadFromFileText("{}");
      return;
    }

    const fileText = localStorage.getItem(`${storagePrefix}${title}`);
    if (fileText == null) {
      ErrorMessage.warning(`No saved data found for "${title}"`);
      loadFromFileText("{}");
      return;
    }

    // eslint-disable-next-line no-global-assign, no-native-reassign
    series = Series.load(title);
    const currentVolume = series.currentVolume();
    // eslint-disable-next-line no-global-assign, no-native-reassign
    if (currentVolume !== null) {
      series.selectedVolumeNumber = currentVolume.volumeNumber;
    }

    const targetDiv = document.getElementById("kfbc-content");
    if (!targetDiv) {
      throw new Error("Content container not found");
    }

    const newContent = series.toHtml(series);
    // Ensure the new content is visible
    newContent.style.removeProperty("display");
    targetDiv.replaceWith(newContent);
    Interface.refreshButtons();

    // Initialize table and form navigation after loading
    setTimeout(() => {
      TableNavigator.enableAllNavigation();
    }, 0);

    ErrorMessage.success(`Loaded "${title}" successfully`);
  } catch (error) {
    ErrorMessage.handleError(error, `Loading "${title}" from storage`);
    // Fallback to empty state
    loadFromFileText("{}");
  }
}

function loadFromFileText(text) {
  try {
    ErrorMessage.clear();

    if (!text || typeof text !== "string") {
      throw new Error("Invalid file content");
    }

    let jsonData;
    try {
      jsonData = JSON.parse(text);
    } catch (parseError) {
      throw new Error(`Invalid JSON format: ${parseError.message}`);
    }

    // eslint-disable-next-line no-global-assign, no-native-reassign
    series = Series.fromJson(jsonData);

    const targetDiv = document.getElementById("kfbc-content");
    if (!targetDiv) {
      throw new Error("Content container not found");
    }

    const newContent = series.toHtml(series);
    // Ensure the new content is visible
    newContent.style.removeProperty("display");
    targetDiv.replaceWith(newContent);

    Interface.showSeriesSection("series");
    Interface.refreshButtons();

    // Initialize table and form navigation after loading
    setTimeout(() => {
      TableNavigator.enableAllNavigation();
    }, 0);

    if (jsonData && Object.keys(jsonData).length > 0) {
      ErrorMessage.success("File loaded successfully");
    }
  } catch (error) {
    ErrorMessage.handleError(error, "Loading file content");

    // Create minimal fallback series if JSON parsing completely fails
    try {
      // eslint-disable-next-line no-global-assign, no-native-reassign
      series = Series.fromJson({});
      const targetDiv = document.getElementById("kfbc-content");
      if (targetDiv) {
        const newContent = series.toHtml(series);
        // Ensure the new content is visible
        newContent.style.removeProperty("display");
        targetDiv.replaceWith(newContent);
      }
      Interface.refreshButtons();
    } catch (fallbackError) {
      console.error("Critical error during fallback:", fallbackError);
      ErrorMessage.error("Critical error occurred. Please refresh the page.");
    }
  }
}

function addTemplateListItem(templateName, selectItem) {
  const templatesList = document.getElementById("kfbc-templates-list");

  templatesList.appendChild(
    Object.assign(document.createElement("option"), {
      selected: selectItem || false,
      textContent: templateName,
      value: templateName.replaceAll(" ", ""),
    })
  );
}

function addTemplateTable(templateName, templateText, isFirstTemplate) {
  series.templates[templateName] = templateText;
  const templateTables = document.getElementById("kfbc-template-tables");
  templateTables.appendChild(
    Template.toHtml(templateName, templateText, true, series)
  );
}

// Hide all templates except for the one to show.
function displayTemplate(templateList) {
  const templates = document.getElementsByClassName("kfbc-template-table");
  for (const element of templates) {
    if (`kfbc-template-${templateList.value}` === element.id) {
      element.style.removeProperty("display");
    } else {
      element.style.display = "none";
    }
  }
}

function addVolumeToList(volumesList, volumeNumber, selectVolume) {
  volumesList.appendChild(
    Object.assign(document.createElement("option"), {
      selected: selectVolume || false,
      textContent: `Volume ${volumeNumber}`,
      value: `volume${volumeNumber}`,
    })
  );
}

function addLink(address, volumeContainer) {
  volumeContainer = volumeContainer || Interface.currentVolume();

  const tableBodyElement = volumeContainer.querySelector(
    'div[name="kfbc-links"]>table[name="kfbc-links"]>tbody'
  );

  let url;
  try {
    url = new URL(address);
  } catch (error) {
    ErrorMessage.error(`Invalid URL: ${address}`);
    return;
  }

  const siteConfigs = {
    "www.amazon.co.jp": {
      name: "Amazon",
      tokens: {
        "Purchase Physical": /\/dp\/([0-9][^/]*)/,
        "Purchase Digital": /\/dp\/([A-z][^/]*)/,
      },
    },
    "bookwalker.jp": {
      name: "Book Walker",
      tokens: { "Purchase Digital": /\/([^/]*)/ },
    },
    "www.cdjapan.co.jp": {
      name: "CD Japan",
      tokens: { "Purchase Physical": /\/product\/([^/]*)/ },
    },
    "www.kobo.com": {
      name: "Kobo",
      tokens: { "Purchase Digital": /\/ebook\/([^/]*)/ },
    },
    "books.rakuten.co.jp": {
      name: "Rakuten",
      tokens: {
        "Purchase Physical": /\/rb\/([^/]*)/,
        "Purchase Digital": /\/rk\/([^/]*)/,
      },
    },
    "comic.pixiv.net": {
      name: "Pixiv",
      tokens: { "Purchase Digital": /\/store\/variants\/([^/]*)/ },
    },
    "ebookjapan.yahoo.co.jp": {
      name: "Yahoo",
      tokens: { "Purchase Physical": /\/books\/([^/]*\/[^/]*)/ },
    },
    "learnnatively.com": {
      name: "Natively",
      tokens: { Book: /\/book\/([^/]*)/, Series: /\/series\/([^/]*)/ },
    },
  };

  const siteConfig = siteConfigs[url.hostname] || {
    name: `Unknown (${url.hostname})`,
    tokens: {},
  };

  // Find matching token type
  const tokenType =
    Object.entries(siteConfig.tokens).find(([, pattern]) =>
      url.pathname.match(pattern)
    )?.[0] || "Unknown";

  const rowElement = document.createElement("tr");

  // Link cell
  const linkCell = Object.assign(document.createElement("td"), {
    className: `kfbc-favicon kfbc-${siteConfig.name
      .toLowerCase()
      .replace(" ", "-")}`,
  });

  const linkElement = Object.assign(document.createElement("a"), {
    href: address,
    textContent: siteConfig.name,
  });

  linkCell.appendChild(linkElement);

  // Type cell
  const typeCell = Object.assign(document.createElement("td"), {
    textContent: tokenType,
  });

  // Remove cell
  const removeCell = document.createElement("td");
  const removeSpan = Object.assign(document.createElement("span"), {
    className: "kfbc-clickable",
    textContent: "➖",
  });
  removeSpan.addEventListener("click", () =>
    Interface.removeVolumeLink(removeSpan)
  );
  removeCell.appendChild(removeSpan);

  rowElement.append(linkCell, typeCell, removeCell);
  tableBodyElement.appendChild(rowElement);
}

function loadLinks(links, volumeContainer) {
  return;

  // const linksList = addLinksList(volumeContainer).firstChild

  // for (let address of links) {
  // addLink(address, volumeContainer)
  // }
}
