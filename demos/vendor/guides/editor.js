(function () {
  var data = JSON.parse(document.getElementById("guide-data").textContent);
  var sections = data.draft.sections || [];
  var urls = data.urls || {};
  var historyOpen = false;
  var saved = JSON.stringify(sections);

  function uid(prefix) {
    return prefix + "-" + Math.random().toString(16).slice(2, 10);
  }

  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (key) {
      if (key === "class") node.className = attrs[key];
      else if (key === "text") node.textContent = attrs[key];
      else node.setAttribute(key, attrs[key]);
    });
    (children || []).forEach(function (child) {
      if (child) node.append(child);
    });
    return node;
  }

  function button(label, className, onclick) {
    var node = el("button", { type: "button", class: className, text: label });
    node.addEventListener("click", onclick);
    return node;
  }

  function readForm() {
    var next = [];
    document.querySelectorAll("[data-section]").forEach(function (block) {
      var sectionIndex = Number(block.getAttribute("data-section"));
      var current = sections[sectionIndex] || {};
      var steps = [];
      block.querySelectorAll("[data-step]").forEach(function (card) {
        var title = card.querySelector(".step-title");
        var body = card.querySelector(".step-body");
        var image = card.querySelector(".step-image");
        steps.push({
          id: card.getAttribute("data-step-id") || uid("step"),
          n: card.getAttribute("data-step-n") || "",
          title: title ? title.value : "",
          instructionsHtml: body ? body.innerHTML : "",
          image: image && image.getAttribute("src")
            ? { src: image.getAttribute("src"), alt: image.getAttribute("alt") || "" }
            : null,
        });
      });
      var note = block.querySelector(".section-placeholder");
      next.push({
        id: current.id,
        title: (block.querySelector(".section-title") || {}).value || current.title || "",
        placeholder: note ? note.value : (current.placeholder || ""),
        steps: steps,
      });
    });
    sections = next;
  }

  function move(list, index, dir) {
    var target = index + dir;
    if (target < 0 || target >= list.length) return list;
    var copy = list.slice();
    var item = copy.splice(index, 1)[0];
    copy.splice(target, 0, item);
    return copy;
  }

  function renumber(section) {
    var count = 0;
    section.steps.forEach(function (step) {
      if (section.id === "use" || step.n) {
        count += 1;
        step.n = String(count);
      }
    });
  }

  function paintHistory() {
    var box = document.getElementById("history");
    box.hidden = !historyOpen;
    box.innerHTML = "";
    if (!historyOpen) return;
    var entries = data.history || [];
    if (!entries.length) {
      box.append(el("p", { class: "muted", text: "No published versions yet." }));
      return;
    }
    entries.forEach(function (entry) {
      var row = el("div", { class: "history-row" });
      var when = entry.publishedAt ? entry.publishedAt.replace("T", " ").slice(0, 16) : "Earlier";
      row.append(el("span", { text: when + (entry.publishedBy ? " · " + entry.publishedBy : "") }));
      row.append(button("Restore", "text-btn", function () {
        readForm();
        sections = JSON.parse(JSON.stringify(entry.sections || []));
        paint();
      }));
      box.append(row);
    });
  }

  function markDirty() {
    var slot = document.getElementById("unsaved");
    if (!slot) return;
    readForm();
    var changed = JSON.stringify(sections) !== saved;
    slot.textContent = changed ? "Unsaved changes" : "No unsaved changes";
  }

  function paint() {
    var root = document.getElementById("sections");
    root.innerHTML = "";
    sections.forEach(function (section, sectionIndex) {
      var block = el("section", { class: "edit-section", "data-section": String(sectionIndex) });
      var head = el("div", { class: "edit-section-head" });
      var title = el("input", { class: "section-title", value: section.title || "", "aria-label": "Section title" });
      head.append(title);
      head.append(button("↑", "icon-btn", function () {
        readForm();
        sections = move(sections, sectionIndex, -1);
        paint();
      }));
      head.append(button("↓", "icon-btn", function () {
        readForm();
        sections = move(sections, sectionIndex, 1);
        paint();
      }));
      block.append(head);
      if (!section.steps.length) {
        block.append(el("p", { class: "placeholder", text: section.placeholder || data.placeholder || "Add steps for this section." }));
        var note = el("textarea", {
          class: "section-placeholder",
          "aria-label": "Section note",
          placeholder: "Paste or type the steps here. Hidden from vendors while empty.",
        });
        note.value = section.placeholder || "";
        note.addEventListener("input", markDirty);
        block.append(note);
      }
      (section.steps || []).forEach(function (step, stepIndex) {
        var card = el("article", {
          class: "edit-step",
          "data-step": String(stepIndex),
          "data-step-id": step.id || uid("step"),
          "data-step-n": step.n || "",
        });
        var tools = el("div", { class: "format-bar", role: "toolbar", "aria-label": "Formatting" });
        [["bold", "B"], ["italic", "I"], ["insertUnorderedList", "List"], ["link", "Link"]].forEach(function (pair) {
          tools.append(button(pair[1], "text-btn", function (event) {
            var body = event.currentTarget.closest(".edit-step").querySelector(".step-body");
            body.focus();
            if (pair[0] === "link") {
              var href = window.prompt("Link (http, https, or mailto)", "https://");
              if (!href) return;
              document.execCommand("createLink", false, href);
              return;
            }
            document.execCommand(pair[0], false, null);
          }));
        });
        var stepTitle = el("input", { class: "step-title", value: step.title || "", "aria-label": "Step title", placeholder: "Step title" });
        stepTitle.addEventListener("input", markDirty);
        var body = el("div", { class: "step-body", contenteditable: "true", role: "textbox", "aria-label": "Instructions" });
        body.addEventListener("input", markDirty);
        body.innerHTML = step.instructionsHtml || "";
        card.append(tools);
        card.append(el("label", { class: "field-label", text: "Step title" }));
        card.append(stepTitle);
        card.append(el("label", { class: "field-label", text: "Instructions" }));
        card.append(body);
        if (step.image && step.image.src) {
          card.append(el("img", { class: "step-image", src: step.image.src, alt: step.image.alt || "" }));
        } else {
          card.append(el("img", { class: "step-image", alt: "", hidden: "hidden" }));
        }
        var actions = el("div", { class: "step-actions" });
        actions.append(button("↑", "icon-btn", function () {
          readForm();
          sections[sectionIndex].steps = move(sections[sectionIndex].steps, stepIndex, -1);
          renumber(sections[sectionIndex]);
          paint();
        }));
        actions.append(button("↓", "icon-btn", function () {
          readForm();
          sections[sectionIndex].steps = move(sections[sectionIndex].steps, stepIndex, 1);
          renumber(sections[sectionIndex]);
          paint();
        }));
        actions.append(button("Duplicate", "text-btn", function () {
          readForm();
          var copy = JSON.parse(JSON.stringify(sections[sectionIndex].steps[stepIndex]));
          copy.id = uid("step");
          sections[sectionIndex].steps.splice(stepIndex + 1, 0, copy);
          renumber(sections[sectionIndex]);
          paint();
        }));
        actions.append(button("Remove", "text-btn", function () {
          readForm();
          sections[sectionIndex].steps.splice(stepIndex, 1);
          renumber(sections[sectionIndex]);
          paint();
        }));
        var file = el("input", { type: "file", accept: "image/png,image/jpeg,image/webp", "aria-label": "Replace image" });
        file.addEventListener("change", function () {
          var picked = file.files && file.files[0];
          if (!picked) return;
          var reader = new FileReader();
          reader.onload = function () {
            var bytes = new Uint8Array(reader.result);
            var binary = "";
            bytes.forEach(function (value) { binary += String.fromCharCode(value); });
            post(urls.image || "/api/guides/vendor/images", { data: btoa(binary) }).then(function (image) {
              readForm();
              sections[sectionIndex].steps[stepIndex].image = { src: image.url, alt: step.title || "Guide image" };
              paint();
            }).catch(function (error) {
              note(error.message);
            });
          };
          reader.readAsArrayBuffer(picked);
        });
        var replace = button("Replace image", "text-btn", function () { file.click(); });
        actions.append(replace);
        actions.append(file);
        card.append(actions);
        block.append(card);
      });
      root.append(block);
    });
    paintHistory();
  }

  function note(message) {
    document.getElementById("editor-note").textContent = message || "";
  }

  function post(url, body) {
    return fetch(url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body || {}),
    }).then(function (response) {
      return response.json().then(function (payload) {
        if (!response.ok) throw new Error(payload.message || "Could not save the guide.");
        return payload;
      });
    });
  }

  document.getElementById("history-toggle").addEventListener("click", function () {
    historyOpen = !historyOpen;
    paintHistory();
  });
  document.getElementById("add-step").addEventListener("click", function () {
    readForm();
    if (!sections.length) sections.push({ id: uid("section"), title: "Section", placeholder: "", steps: [] });
    var section = sections[sections.length - 1];
    var number = String((section.steps || []).length + 1);
    section.steps.push({ id: uid("step"), n: section.id === "use" ? number : "", title: "", instructionsHtml: "<p></p>", image: null });
    renumber(section);
    paint();
  });
  document.getElementById("add-section").addEventListener("click", function () {
    readForm();
    sections.push({ id: uid("section"), title: "New section", placeholder: "", steps: [] });
    paint();
  });
  document.getElementById("cancel").addEventListener("click", function () {
    post(urls.reset || "/api/guides/vendor/reset").then(function () {
      window.location.href = urls.done || "/admin-use?guide=vendor";
    }).catch(function (error) { note(error.message); });
  });
  document.getElementById("preview").addEventListener("click", function () {
    readForm();
    post(urls.preview || "/api/guides/vendor/preview", { sections: sections }).then(function (payload) {
      var frame = document.getElementById("preview-frame");
      frame.hidden = false;
      frame.srcdoc = "<!DOCTYPE html><html><head><link rel=\"stylesheet\" href=\"/guides/guide.css\"></head><body>" + payload.html + "</body></html>";
      note("Preview uses the draft. Vendors still see the published version.");
    }).catch(function (error) { note(error.message); });
  });
  document.getElementById("publish").addEventListener("click", function () {
    readForm();
    post(urls.publish || "/api/guides/vendor/publish", { sections: sections }).then(function () {
      window.location.href = urls.done || "/admin-use?guide=vendor";
    }).catch(function (error) { note(error.message); });
  });

  paint();
})();
