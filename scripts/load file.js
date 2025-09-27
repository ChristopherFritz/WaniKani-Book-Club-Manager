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
  ErrorMessage.clear();

  e.stopPropagation();
  e.preventDefault();

  if (e.dataTransfer.files.length !== 1) {
    ErrorMessage.set("Please drag only one file.");
    return;
  }

  // Get first dragged file.
  let file = e.dataTransfer.files[0];

  if (!file.type.match("application/json")) {
    ErrorMessage.set("Please drag a JSON file.");
    return;
  }

  let reader = new FileReader();

  reader.onload = function (e2) {
    loadFromFileText(e2.target.result);
    const bookList = document.getElementById("kfbc-book-list");
    bookList.selectedIndex = 0;
  };

  reader.readAsText(file);
});

function loadFromStorage(title) {
  const fileText = localStorage.getItem(`${storagePrefix}${title}`);

  if (fileText == null) {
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
  targetDiv.replaceWith(series.toHtml(series));

  Interface.refreshButtons();

  // Initialize table and form navigation after loading
  setTimeout(() => {
    TableNavigator.enableAllNavigation();
  }, 0);
}

function loadFromFileText(text) {
  // eslint-disable-next-line no-global-assign, no-native-reassign
  series = Series.fromJson(JSON.parse(text));

  const targetDiv = document.getElementById("kfbc-content");
  targetDiv.replaceWith(series.toHtml(series));

  document.getElementById("kfbc-content").style.removeProperty("display");

  Interface.showSeriesSection("series");
  Interface.refreshButtons();

  // Initialize table and form navigation after loading
  setTimeout(() => {
    TableNavigator.enableAllNavigation();
  }, 0);
}

function addTemplateListItem(templateName, selectItem) {
  const templatesList = document.getElementById("kfbc-templates-list");

  const templateListItem = document.createElement("option");

  if (selectItem) {
    templateListItem.selected = true;
  }

  templateListItem.textContent = templateName;
  templateListItem.value = templateName.replaceAll(" ", "");
  templatesList.appendChild(templateListItem);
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
  Array.from(templates).forEach(function (element) {
    if (`kfbc-template-${templateList.value}` === element.id) {
      element.style.removeProperty("display");
    } else {
      element.style.display = "none";
    }
  });
}

function addVolumeToList(volumesList, volumeNumber, selectVolume) {
  const volumeListItem = document.createElement("option");

  if (selectVolume) {
    volumeListItem.selected = true;
  }

  volumeListItem.textContent = `Volume ${volumeNumber}`;
  volumeListItem.value = `volume${volumeNumber}`;
  volumesList.appendChild(volumeListItem);
}

function addLink(address, volumeContainer) {
  volumeContainer = volumeContainer || Interface.currentVolume();

  const tableBodyElement = volumeContainer.querySelector(
    'div[name="kfbc-links"]>table[name="kfbc-links"]>tbody'
  );

  const url = new URL(address);
  
  const siteConfigs = {
    "www.amazon.co.jp": {
      name: "Amazon",
      tokens: {
        "Purchase Physical": /\/dp\/([0-9][^/]*)/,
        "Purchase Digital": /\/dp\/([A-z][^/]*)/
      }
    },
    "bookwalker.jp": {
      name: "Book Walker", 
      tokens: { "Purchase Digital": /\/([^/]*)/ }
    },
    "www.cdjapan.co.jp": {
      name: "CD Japan",
      tokens: { "Purchase Physical": /\/product\/([^/]*)/ }
    },
    "www.kobo.com": {
      name: "Kobo",
      tokens: { "Purchase Digital": /\/ebook\/([^/]*)/ }
    },
    "books.rakuten.co.jp": {
      name: "Rakuten",
      tokens: {
        "Purchase Physical": /\/rb\/([^/]*)/,
        "Purchase Digital": /\/rk\/([^/]*)/
      }
    },
    "comic.pixiv.net": {
      name: "Pixiv",
      tokens: { "Purchase Digital": /\/store\/variants\/([^/]*)/ }
    },
    "ebookjapan.yahoo.co.jp": {
      name: "Yahoo",
      tokens: { "Purchase Physical": /\/books\/([^/]*\/[^/]*)/ }
    },
    "learnnatively.com": {
      name: "Natively",
      tokens: { Book: /\/book\/([^/]*)/, Series: /\/series\/([^/]*)/ }
    }
  };

  const siteConfig = siteConfigs[url.hostname] || { name: `Unknown (${url.hostname})`, tokens: {} };
  
  // Find matching token type
  const tokenType = Object.entries(siteConfig.tokens)
    .find(([, pattern]) => url.pathname.match(pattern))?.[0] || "Unknown";

  const rowElement = document.createElement("tr");
  
  // Link cell
  const linkCell = Object.assign(document.createElement("td"), {
    className: `kfbc-favicon kfbc-${siteConfig.name.toLowerCase().replace(" ", "-")}`
  });
  
  const linkElement = Object.assign(document.createElement("a"), {
    href: address,
    textContent: siteConfig.name
  });
  
  linkCell.appendChild(linkElement);
  
  // Type cell
  const typeCell = Object.assign(document.createElement("td"), {
    textContent: tokenType
  });
  
  // Remove cell
  const removeCell = document.createElement("td");
  const removeSpan = Object.assign(document.createElement("span"), {
    className: "kfbc-clickable",
    textContent: "➖",
    onclick: () => Interface.removeVolumeLink(removeSpan)
  });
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
