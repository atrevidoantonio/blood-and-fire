(function () {
  "use strict";

  /* Navigation */

  var navToggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-nav");
  if (navToggle && nav) {
    navToggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
      navToggle.textContent = open ? "Close" : "Menu";
    });
    nav.addEventListener("click", function (event) {
      if (event.target.tagName === "A" && nav.classList.contains("is-open")) navToggle.click();
    });
  }

  /* Chronology */

  var landmark = document.querySelector(".landmark");
  var eventWraps = Array.prototype.slice.call(document.querySelectorAll(".spine-event-wrap"));

  function placeEvents() {
    var container = document.querySelector(".spine-events");
    if (!container) return;
    var width = container.getBoundingClientRect().width;
    eventWraps.forEach(function (wrap) {
      wrap.classList.remove("flip");
      var button = wrap.querySelector(".spine-event");
      var left = wrap.offsetLeft;
      if (left + button.offsetWidth > width) wrap.classList.add("flip");
    });
  }

  function selectLandmark(wrap) {
    var button = wrap.querySelector(".spine-event");
    eventWraps.forEach(function (other) { other.classList.toggle("is-selected", other === wrap); });
    if (!landmark) return;
    var title = button.dataset.title;
    landmark.querySelector(".landmark-year").textContent = button.dataset.year;
    landmark.querySelector(".landmark-citation").textContent = button.dataset.citation;
    var heading = landmark.querySelector(".landmark-title");
    heading.textContent = "";
    if (button.dataset.italic === "true") {
      var emphasis = document.createElement("em");
      emphasis.textContent = title;
      heading.appendChild(emphasis);
    } else {
      heading.textContent = title;
    }
    landmark.querySelector(".landmark-summary").textContent = button.dataset.summary;
    landmark.querySelector(".landmark-link").href = button.dataset.href;
  }

  eventWraps.forEach(function (wrap) {
    wrap.querySelector(".spine-event").addEventListener("click", function () { selectLandmark(wrap); });
  });
  placeEvents();
  window.addEventListener("resize", placeEvents);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(placeEvents);

  /* Works filter */

  var filterButtons = Array.prototype.slice.call(document.querySelectorAll(".filter-button"));
  var works = Array.prototype.slice.call(document.querySelectorAll(".work"));

  filterButtons.forEach(function (button) {
    var key = button.dataset.filter;
    var count = key === "all" ? works.length : works.filter(function (work) { return work.dataset.category === key; }).length;
    if (key !== "all" && count === 0) { button.hidden = true; return; }
    var label = document.createElement("span");
    label.className = "filter-label";
    label.textContent = button.textContent;
    button.textContent = "";
    button.appendChild(label);
    var counter = document.createElement("span");
    counter.className = "filter-count";
    counter.textContent = count;
    button.appendChild(counter);
    button.setAttribute("aria-pressed", key === "all" ? "true" : "false");

    button.addEventListener("click", function () {
      filterButtons.forEach(function (other) {
        other.classList.toggle("is-active", other === button);
        other.setAttribute("aria-pressed", other === button ? "true" : "false");
      });
      works.forEach(function (work) { work.hidden = key !== "all" && work.dataset.category !== key; });
    });
  });

  /* Search */

  var input = document.getElementById("record-search");
  var status = document.getElementById("search-status");
  var resultsContainer = document.getElementById("search-results");
  if (!input) return;

  var collections = [
    { kind: "engagement", label: "Engagements", site: "America’s Longest War" },
    { kind: "treaty", label: "Treaties", site: "Treaties with Indigenous Nations" },
    { kind: "cession", label: "Land cessions", site: "Treaties with Indigenous Nations" },
    { kind: "school", label: "Boarding schools", site: "Indian Boarding Schools" },
    { kind: "case", label: "Land and water cases", site: "Legalized Larceny" }
  ];

  var aliasGroups = [
    ["sioux", "lakota"], ["sioux", "dakota"], ["sioux", "nakota"],
    ["lenape", "delaware"],
    ["ojibwe", "ojibwa", "chippewa", "anishinaabe"],
    ["odawa", "ottawa"],
    ["potawatomi", "pottawatomie", "pottawatomi"],
    ["ho-chunk", "winnebago"],
    ["haudenosaunee", "iroquois", "six nations"],
    ["muscogee", "creek"],
    ["meskwaki", "fox"],
    ["sauk", "sac"],
    ["tohono o'odham", "papago"],
    ["akimel o'odham", "pima"],
    ["dine", "navajo"],
    ["nimiipuu", "nez perce"],
    ["tsistsistas", "cheyenne"],
    ["apsaalooke", "crow"],
    ["numunuu", "comanche"],
    ["inde", "apache"],
    ["sahnish", "arikara"],
    ["blackfeet", "blackfoot", "piegan", "pikuni"],
    ["wyandot", "wyandotte", "huron"],
    ["menominee", "menomonee"]
  ];

  var stateCodes = {
    al: "alabama", ak: "alaska", az: "arizona", ar: "arkansas", ca: "california", co: "colorado", ct: "connecticut",
    de: "delaware", fl: "florida", ga: "georgia", id: "idaho", il: "illinois", "in": "indiana", ia: "iowa",
    ks: "kansas", ky: "kentucky", la: "louisiana", me: "maine", md: "maryland", ma: "massachusetts", mi: "michigan",
    mn: "minnesota", ms: "mississippi", mo: "missouri", mt: "montana", ne: "nebraska", nv: "nevada",
    nh: "new hampshire", nj: "new jersey", nm: "new mexico", ny: "new york", nc: "north carolina",
    nd: "north dakota", oh: "ohio", ok: "oklahoma", or: "oregon", pa: "pennsylvania", ri: "rhode island",
    sc: "south carolina", sd: "south dakota", tn: "tennessee", tx: "texas", ut: "utah", vt: "vermont",
    va: "virginia", wa: "washington", wv: "west virginia", wi: "wisconsin", wy: "wyoming"
  };

  var suggestions = ["Oglala", "Nez Perce", "Sand Creek", "Cherokee", "Minnesota", "Carlisle", "Standing Rock", "Apache"];

  var records = null;
  var loading = null;
  var expanded = {};
  var lastQuery = "";

  function normalize(text) {
    return String(text || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()
      .replace(/[’‘`]/g, "'").replace(/[^a-z0-9' -]+/g, " ").replace(/\s+/g, " ").trim();
  }

  function loadIndex() {
    if (loading) return loading;
    status.textContent = "Loading the record";
    loading = fetch("/assets/search-index.json")
      .then(function (response) { if (!response.ok) throw new Error(response.status); return response.json(); })
      .then(function (data) {
        records = data.map(function (record) {
          record.titleKey = normalize(record.t);
          record.key = normalize([record.t, record.p, record.s, record.a].concat(record.n).join(" "));
          return record;
        });
        status.textContent = records.length.toLocaleString("en-US") + " records";
        return records;
      })
      .catch(function () {
        status.textContent = "The search index could not be loaded.";
        loading = null;
      });
    return loading;
  }

  function variantsFor(query) {
    var variants = stateCodes[query] ? [] : [query];
    var padded = " " + query + " ";
    aliasGroups.forEach(function (group) {
      var normalizedGroup = group.map(normalize);
      normalizedGroup.forEach(function (term) {
        if (padded.indexOf(" " + term + " ") === -1) return;
        normalizedGroup.forEach(function (other) {
          if (other !== term) variants.push(padded.replace(" " + term + " ", " " + other + " ").trim());
        });
      });
    });
    if (stateCodes[query]) variants.push(stateCodes[query]);
    if (!variants.length) variants.push(query);
    return variants;
  }

  function containsAllWords(haystack, phrase) {
    var padded = " " + haystack + " ";
    return phrase.split(" ").every(function (word) {
      return word.length < 3 ? padded.indexOf(" " + word + " ") !== -1 : haystack.indexOf(word) !== -1;
    });
  }

  function score(record, variants) {
    var best = 0;
    variants.forEach(function (variant, index) {
      var bonus = index === 0 ? 1 : 0;
      if (record.titleKey.indexOf(variant) !== -1) best = Math.max(best, 4 + bonus);
      else if (record.key.indexOf(variant) !== -1) best = Math.max(best, 3 + bonus);
      else if (containsAllWords(record.key, variant)) best = Math.max(best, 1 + bonus);
    });
    return best;
  }

  var monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

  function formatDate(value) {
    var match = /^(\d{4})(?:-(\d{1,2}))?(?:-(\d{1,2}))?$/.exec(value || "");
    if (!match) return value || "";
    if (!match[2]) return match[1];
    var month = monthNames[parseInt(match[2], 10) - 1];
    return match[3] ? month + " " + parseInt(match[3], 10) + ", " + match[1] : month + " " + match[1];
  }

  function sortKey(record) { var match = /\d{4}/.exec(record.d || ""); return match ? parseInt(match[0], 10) : 9999; }

  function element(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function renderResult(record) {
    var item = element("li", "result");
    var link = element("a");
    link.href = record.u;
    link.appendChild(element("span", "result-title", record.t));
    var meta = [formatDate(record.d)];
    if (record.p) meta.push(record.p);
    if (record.s && (record.p || "").indexOf(record.s) === -1) meta.push(record.s);
    if (record.n && record.n.length && (record.k === "engagement" || record.k === "case")) meta.push(record.n.slice(0, 4).join(", "));
    meta = meta.filter(Boolean);
    link.appendChild(element("span", "result-meta", meta.join(". ")));
    item.appendChild(link);
    return item;
  }

  function render(query) {
    resultsContainer.textContent = "";
    if (!query) {
      status.textContent = records ? records.length.toLocaleString("en-US") + " records" : "";
      return;
    }
    var variants = variantsFor(query);
    var groups = {};
    var total = 0;
    records.forEach(function (record) {
      var value = score(record, variants);
      if (!value) return;
      (groups[record.k] = groups[record.k] || []).push({ record: record, score: value });
      total += 1;
    });

    if (!total) {
      status.textContent = "Nothing in the record matches “" + input.value.trim() + "”.";
      return;
    }
    status.textContent = total.toLocaleString("en-US") + (total === 1 ? " record" : " records") + " for “" + input.value.trim() + "”";

    collections.forEach(function (collection) {
      var matches = groups[collection.kind];
      if (!matches) return;
      matches.sort(function (a, b) { return b.score - a.score || sortKey(a.record) - sortKey(b.record); });

      var group = element("section", "result-group");
      var heading = element("h3", null, collection.label);
      heading.appendChild(element("span", "result-group-count", matches.length.toLocaleString("en-US")));
      group.appendChild(heading);
      group.appendChild(element("span", "result-group-site", collection.site));

      var list = element("ol", "result-list");
      var limit = expanded[collection.kind] ? Math.min(matches.length, 250) : 6;
      matches.slice(0, limit).forEach(function (match) {
        list.appendChild(renderResult(match.record));
      });
      group.appendChild(list);

      if (matches.length > limit) {
        var more = element("button", "result-more", expanded[collection.kind]
          ? (matches.length - limit).toLocaleString("en-US") + " more on the site"
          : "Show all " + matches.length.toLocaleString("en-US"));
        more.type = "button";
        if (expanded[collection.kind]) more.disabled = true;
        more.addEventListener("click", function () { expanded[collection.kind] = true; render(lastQuery); });
        group.appendChild(more);
      }
      resultsContainer.appendChild(group);
    });
  }

  var timer = null;
  function onInput() {
    clearTimeout(timer);
    timer = setTimeout(function () {
      var query = normalize(input.value);
      if (query !== lastQuery) expanded = {};
      lastQuery = query;
      if (query.length && query.length < 2) { resultsContainer.textContent = ""; return; }
      loadIndex().then(function () { if (records) render(lastQuery); });
      var url = new URL(window.location.href);
      if (query) url.searchParams.set("q", input.value.trim()); else url.searchParams.delete("q");
      history.replaceState(null, "", url.pathname + url.search + url.hash);
    }, 140);
  }

  input.addEventListener("input", onInput);
  input.addEventListener("focus", loadIndex, { once: true });

  var suggestionRow = element("p", "search-suggestions");
  suggestionRow.appendChild(element("span", null, "Try"));
  suggestions.forEach(function (term) {
    var button = element("button", null, term);
    button.type = "button";
    button.addEventListener("click", function () { input.value = term; onInput(); input.focus(); });
    suggestionRow.appendChild(button);
  });
  input.closest("form").appendChild(suggestionRow);

  var initial = new URLSearchParams(window.location.search).get("q");
  if (initial) { input.value = initial; onInput(); }
})();
