/* eslint-disable no-unused-vars */

/* globals
  ErrorMessage,
  Interface,
  isDate
*/

// TODO: need template dropdowns to update when adding/deleting a template

class Template {
  static simulateButtonClick(buttonElement, title, body) {
    // Trigger the button click.
    buttonElement.click();

    // Set up a MutationObserver to watch for the created textarea.
    let observer = new MutationObserver((mutations) => {
      if (document.querySelector('textarea[id^="ember"].d-editor-input')) {
        // Disconnect the observer once the textarea is created.
        observer.disconnect();

        if (title !== null) {
          Template.copySubjectToReplyBox(title);
        }
        Template.copyTextToClipboardOrReplyBox(body);
      }
    });

    // Start observing changes in the body
    observer.observe(document.body, { childList: true, subtree: true });
  }

  static openButtonAndPopulate(title, body) {
    // If there is a textarea already, use it.
    if (Template.copyTextToClipboardOrReplyBox(body)) {
      Template.copySubjectToReplyBox(title);
      return;
    }

    // Open a new thread if possible.
    const newThreadButton = document.querySelector("#create-topic");
    if (newThreadButton !== null) {
      Template.simulateButtonClick(newThreadButton, title, body);
      return;
    }

    // Open a new reply if possible.
    const replyButton = document.querySelector(".reply-to-post");
    if (replyButton !== null) {
      Template.simulateButtonClick(replyButton, null, body);
      return;
    }
  }

  static copySubjectToReplyBox(template) {
    // If this is on a Discourse forum and there is an open post textbox, replace the subject with the template text.  Otherwise, do nothing.

    const discourseTopicTitleTextbox = document.querySelector("#reply-title");
    if (discourseTopicTitleTextbox === null) {
      return;
    }

    discourseTopicTitleTextbox.value = template;
  }

  static async copyTextToClipboardOrReplyBox(template) {
    // If this is on a Discourse forum and there is an open post textbox, replace its contents with the template text.  Otherwise, copy text to clipboard.

    try {
      const discourseTextArea = document.querySelector(
        'textarea[id^="ember"].d-editor-input'
      );

      if (discourseTextArea === null) {
        // Fallback for browsers without clipboard API
        if (!navigator.clipboard) {
          // Use fallback method for older browsers
          const textArea = document.createElement("textarea");
          textArea.value = template;
          document.body.appendChild(textArea);
          textArea.select();
          document.execCommand("copy");
          document.body.removeChild(textArea);
        } else {
          await navigator.clipboard.writeText(template);
        }
        return false;
      }

      discourseTextArea.value = template;
      discourseTextArea.dispatchEvent(new Event("input", { bubbles: true }));
      return true;
    } catch (error) {
      console.error("Failed to copy text:", error);
      ErrorMessage.handleError(error, "Copying text to clipboard");
      return false;
    }
  }

  static async copyVolumeThread(series) {
    try {
      // Clear clipboard first
      if (navigator.clipboard) {
        await navigator.clipboard.writeText("");
      }
      ErrorMessage.clear();

      const currentVolume = series.nextVolume();
      if (!currentVolume) {
        ErrorMessage.error(
          "Add the next volume and its first week's start date to copy template."
        );
        return;
      }

      let template = series.templates[currentVolume.volumeTemplate];
      if (!template) {
        ErrorMessage.error("A volume template needs to be selected first.");
        return;
      }

      const startDate = currentVolume.startDate();
      const replacements = {
        "{Book Title}": series.bookTitle,
        "{Book Image}": currentVolume.coverImage,
        "{Volume Number}": currentVolume.volumeNumber,
        "{Series Home Link}": `https://community.wanikani.com/t/${series.seriesHomeThread}`,
      };

      if (isDate(startDate)) {
        const dateObj = new Date(startDate);
        replacements["{Volume Start Date}"] = startDate;
        replacements["{Volume Start Timestamp}"] = `[date=${
          dateObj.toISOString().split("T")[0]
        } timezone="Japan"]`;
      }

      // Apply basic replacements
      Object.entries(replacements).forEach(([key, value]) => {
        template = template.replaceAll(key, value);
      });

      // Apply specialized formatting
      template = this.formatVolumeThreadJoin(template, series);
      template = this.formatVolumeThreadWhereToBuy(template);
      template = this.formatVolumeThreadReadingSchedule(
        template,
        currentVolume.weeks,
        currentVolume.chapters,
        series.shortDateFormat
      );
      template = this.formatVolumeThreadVocabularyList(template, currentVolume);
      template = this.formatVolumeThreadDiscussionRules(template);

      this.openButtonAndPopulate(
        `${series.bookTitle} Volume ${currentVolume.volumeNumber}`,
        template
      );
    } catch (error) {
      ErrorMessage.handleError(error, "Copying volume thread template");
    }
  }

  static async copyWeekThread(series) {
    try {
      // Clear clipboard first
      if (navigator.clipboard) {
        await navigator.clipboard.writeText("");
      }
      ErrorMessage.clear();

      let currentVolume = series.currentVolume();
      if (currentVolume === null) {
        ErrorMessage.error("Could not find current volume.");
        return;
      }

      // Determine the current week based on the date.  The week's start date should be between "today - 6 days" and "today + 6 days".
      let currentWeek = currentVolume.currentWeek();

      if (currentWeek === undefined) {
        // It's possible this is the first week of a new volume.
        currentVolume = series.nextVolume();
        currentWeek = currentVolume.currentWeek();
      }

      if (currentWeek === undefined) {
        ErrorMessage.error("Could not find current week.");
        return;
      }

      const weekChapters = Object.keys(currentVolume.chapters).filter(
        (chapterKey) => currentWeek.chapters.includes(chapterKey)
      );

      // If there are no chapters defined, get the chapter numbers from the week definition.
      if (weekChapters.length === 0) {
        weekChapters.push(...Object.values(currentWeek.chapters));
      }

      let template = series.templates[currentVolume.weeklyTemplate];
      if (undefined === template) {
        ErrorMessage.error("A weekly template needs to be selected first.");
        return;
      }

      let chaptersText = "";

      // TODO: Is this necessary?
      if (series.chapterNumberPrefix === null) {
        series.chapterNumberPrefix = "";
      }
      if (series.chapterNumberSuffix === null) {
        series.chapterNumberSuffix = "";
      }

      switch (weekChapters.length) {
        case 0:
          break;
        case 1:
          chaptersText =
            (series.chapterNumberPrefix === ""
              ? "Chapter "
              : series.chapterNumberPrefix) +
            weekChapters[0] +
            series.chapterNumberSuffix;
          // TODO: Handle this properly.
          const showTitle =
            0 < weekChapters.length &&
            0 < Object.keys(currentVolume.chapters).length &&
            currentVolume.chapters[weekChapters[0]].title !== "";
          if (showTitle) {
            chaptersText += `　${
              currentVolume.chapters[weekChapters[0]].title
            }`;
          }

          break;
        case 2:
          chaptersText =
            (series.chapterNumberPrefix === ""
              ? "Chapters "
              : series.chapterNumberPrefix) +
            weekChapters.join(" and ") +
            series.chapterNumberSuffix;
          break;
        default:
          chaptersText = `${
            series.chapterNumberPrefix === ""
              ? "Chapter "
              : series.chapterNumberPrefix
          }${weekChapters[0]}–${weekChapters[weekChapters.length - 1]}${
            series.chapterNumberSuffix
          }`;
      }
      template = template.replaceAll("{Chapters}", chaptersText.trim());

      template = template.replace("{Week Number}", currentWeek.number);
      template = template.replace("{Week Start Page}", currentWeek.startPage);
      template = template.replace("{Week End Page}", currentWeek.endPage);
      template = template.replace(
        "{Week Start Date}",
        Template.formatDate(currentWeek.startDate, series.shortDateFormat)
      );
      template = template.replace(
        "{Week Start Timestamp}",
        `[date=${
          new Date(currentWeek.startDate).toISOString().split("T")[0]
        } timezone="Japan"]`
      );

      Template.openButtonAndPopulate(null, template);
    } catch (error) {
      ErrorMessage.handleError(error, "Copying week thread template");
    }
  }

  static formatDate(unparsedDate, format) {
    const date = new Date(unparsedDate);
    const formatters = {
      YYYY: () => date.getFullYear(),
      YY: () => String(date.getFullYear()).slice(-2),
      MMMM: () => date.toLocaleString("default", { month: "long" }),
      MMM: () => date.toLocaleString("default", { month: "short" }),
      MM: () => String(date.getUTCMonth()).padStart(2, "0"),
      M: () => date.getUTCMonth(),
      DD: () => String(date.getUTCDate()).padStart(2, "0"),
      D: () => date.getUTCDate(),
    };

    return format.replace(/YYYY|YY|MMMM|MMM|MM|M|DD|D/g, (match) =>
      formatters[match]()
    );
  }

  static formatVolumeThreadJoin(template, series) {
    const clubMap = {
      abbc: { name: "Absolute Beginner", id: "34698" },
      bbc: { name: "Beginner", id: "19766" },
      ibc: { name: "Intermediate Book", id: "18908" },
      ibc: { name: "Intermediate Manga", id: "65187" },
      abc: { name: "Advanced", id: "44685" },
    };

    const club = clubMap[series.bookClub] || { name: "Unknown", id: "" };

    return template
      .replace("{Club Level}", club.name)
      .replace("{Club Link}", `https://community.wanikani.com/t/${club.id}`);
  }

  static formatVolumeThreadWhereToBuy(template) {
    return template;
  }

  static formatVolumeThreadReadingSchedule(
    template,
    weeks,
    chapters,
    shortDateFormat
  ) {
    const regex = /{Week}(.*){\/Week}/i;
    const weekTemplate = template.match(regex);

    if (weekTemplate === null) {
      return template;
    }

    let weekMarkdown = "";

    for (const [weekKey, currentWeek] of Object.entries(weeks)) {
      const weekChapters = Object.entries(chapters)
        .filter(([chapterKey]) =>
          currentWeek.chapters.replace(" ", "").split(",").includes(chapterKey)
        )
        .map(([chapterKey, chapter]) => {
          const prefix = isNaN(chapterKey) ? "" : "Ch ";
          return `${prefix}${chapterKey} ${chapter.title}`.trim();
        });
      // TODO: If chapters are not set up, get chapters from the week.

      // TODO: If there are no chapter titles, should the delimiter be ", " instead?
      // TODO: Support Start Page and End Page.

      weekMarkdown += `${weekTemplate[1]
        .replace("{Week Number}", weekKey)
        .replace(
          "{Week Start Date}",
          Template.formatDate(currentWeek.startDate, shortDateFormat)
        )
        .replace("{Start Page}", currentWeek.startPage)
        .replace("{End Page}", currentWeek.endPage)
        .replace("{Week Chapters}", weekChapters.join("<br/>"))
        .replace(
          "{Page Count}",
          currentWeek.endPage - currentWeek.startPage + 1
        )}\n`;
      // TODO: Separate {Chapters} (volume) and {Chapters} (weekly).
    }

    return template.replace(weekTemplate[0], weekMarkdown.trim());
  }

  static formatVolumeThreadVocabularyList(template, currentVolume) {
    return template.replace("{Vocabulary List}", currentVolume.vocabularyList);
  }

  static formatVolumeThreadDiscussionRules(template) {
    return template;
  }

  static toHtml(templateName, templateMarkdown, show, series) {
    const templateTableTable = document.createElement("table");
    templateTableTable.id = `kfbc-template-${templateName.replaceAll(" ", "")}`;
    // Show the first template.
    if (!show) {
      templateTableTable.style.display = "none";
    }

    templateTableTable.classList.add("kfbc-template-table");

    // TODO: Replace the column group with styling via CSS.
    const columnGroup = document.createElement("colgroup");
    const nameColumn = document.createElement("col");
    nameColumn.style.width = "10em";
    columnGroup.appendChild(nameColumn);
    const markdownColumn = document.createElement("col");
    markdownColumn.style.width = "50em";
    columnGroup.appendChild(markdownColumn);
    templateTableTable.appendChild(columnGroup);

    const nameRow = Object.assign(document.createElement("tr"), {
      innerHTML: "",
    });

    const nameLabelCell = document.createElement("td");
    nameLabelCell.appendChild(
      Interface.createLabel("templateName", "Template name")
    );

    const nameValueCell = document.createElement("td");
    nameValueCell.appendChild(
      Object.assign(document.createElement("span"), {
        name: "kfbc-template-name",
        textContent: templateName,
      })
    );

    nameRow.append(nameLabelCell, nameValueCell);
    templateTableTable.appendChild(nameRow);

    const markdownRow = document.createElement("tr");
    const markdownLabelCell = document.createElement("td");
    markdownLabelCell.appendChild(
      Interface.createLabel("template-markdown", "Template markdown")
    );

    const markdownValueCell = document.createElement("td");
    const markdownTextArea = Object.assign(document.createElement("textarea"), {
      name: "kfbc-template-markdown",
      rows: 10,
      cols: 100,
      textContent: templateMarkdown,
    });

    // Sync updates back to the series object.
    markdownTextArea.addEventListener("input", (e) => {
      series.templates[templateName] = e.target.value;
    });

    markdownValueCell.appendChild(markdownTextArea);
    markdownRow.append(markdownLabelCell, markdownValueCell);
    templateTableTable.appendChild(markdownRow);
    return templateTableTable;
  }
}
