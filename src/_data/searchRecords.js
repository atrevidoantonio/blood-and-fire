import vm from "node:vm";

const base = "https://atrevidoantonio.github.io";

const stateNames = {
  AL: "Alabama", AK: "Alaska", AZ: "Arizona", AR: "Arkansas", CA: "California", CO: "Colorado",
  CT: "Connecticut", DE: "Delaware", DC: "District of Columbia", FL: "Florida", GA: "Georgia",
  HI: "Hawaii", ID: "Idaho", IL: "Illinois", IN: "Indiana", IA: "Iowa", KS: "Kansas",
  KY: "Kentucky", LA: "Louisiana", ME: "Maine", MD: "Maryland", MA: "Massachusetts",
  MI: "Michigan", MN: "Minnesota", MS: "Mississippi", MO: "Missouri", MT: "Montana",
  NE: "Nebraska", NV: "Nevada", NH: "New Hampshire", NJ: "New Jersey", NM: "New Mexico",
  NY: "New York", NC: "North Carolina", ND: "North Dakota", OH: "Ohio", OK: "Oklahoma",
  OR: "Oregon", PA: "Pennsylvania", RI: "Rhode Island", SC: "South Carolina", SD: "South Dakota",
  TN: "Tennessee", TX: "Texas", UT: "Utah", VT: "Vermont", VA: "Virginia", WA: "Washington",
  WV: "West Virginia", WI: "Wisconsin", WY: "Wyoming"
};

async function fetchText(path) {
  const response = await fetch(base + path);
  if (!response.ok) throw new Error(`Search index: ${path} returned ${response.status}`);
  return response.text();
}

function evaluateScript(code) {
  const context = { window: {} };
  vm.runInNewContext(code, context, { timeout: 5000 });
  return context.window;
}

function isoDate(year, month, day) {
  if (!year) return "";
  return [year, month, day].filter(Boolean).map((part, index) => (index ? String(part).padStart(2, "0") : part)).join("-");
}

export default async function () {
  const records = [];

  const engagements = evaluateScript(await fetchText("/indian-wars-history/data/engagements.js")).DATA.engagements;
  for (const engagement of engagements) {
    const nations = (engagement.na || []).flatMap(([nation, bands]) => [nation, ...(bands || [])]);
    records.push({
      k: "engagement",
      t: (engagement.cn || engagement.p || "").replace(/\.$/, ""),
      d: isoDate(engagement.y, engagement.m, engagement.d),
      p: engagement.cn ? engagement.p : "",
      s: engagement.st || "",
      n: nations,
      u: `${base}/indian-wars-history/#e-${engagement.id}`
    });
  }

  const treaties = evaluateScript(await fetchText("/indian-treaty-history/data/treaties.js")).TREATIES;
  for (const treaty of treaties) {
    records.push({
      k: "treaty",
      t: `Treaty with the ${(treaty.n || []).join(", ")}`,
      d: treaty.d || "",
      p: treaty.p ? `Signed at ${treaty.p}` : "",
      s: stateNames[treaty.s] || treaty.s || "",
      n: treaty.n || [],
      u: `${base}/indian-treaty-history/#${treaty.id}`
    });
  }

  const cessions = evaluateScript(await fetchText("/indian-treaty-history/data/cessions.js")).CESSIONS;
  for (const [royceNumber, cession] of Object.entries(cessions)) {
    records.push({
      k: "cession",
      t: `Royce cession ${royceNumber}`,
      d: (cession.d || [])[0] || "",
      p: (cession.nat || "").replace(/;\s*/g, ", "),
      s: (cession.st || "").split(/;\s*/).filter(Boolean).map((code) => stateNames[code] || code).join(", "),
      n: cession.now || [],
      u: `${base}/indian-treaty-history/#area-${royceNumber}`
    });
  }

  const schoolsPage = await fetchText("/indian-boarding-schools/");
  const schoolsJson = schoolsPage.match(/<script type="application\/json" id="d-schools">([\s\S]*?)<\/script>/);
  if (!schoolsJson) throw new Error("Search index: school records not found on the boarding schools page");
  const nationVocabulary = ["Apache", "Arapaho", "Arikara", "Assiniboine", "Bannock", "Blackfeet", "Caddo", "Cherokee",
    "Cheyenne", "Chickasaw", "Chippewa", "Choctaw", "Comanche", "Creek", "Crow", "Dakota", "Delaware", "Hidatsa", "Ho-Chunk",
    "Hopi", "Iowa", "Kickapoo", "Kiowa", "Klamath", "Lakota", "Mandan", "Menominee", "Miami", "Modoc", "Mohawk", "Muscogee",
    "Navajo", "Nez Perce", "Ojibwa", "Ojibwe", "Omaha", "Oneida", "Osage", "Oto", "Ottawa", "Paiute", "Pawnee", "Pima",
    "Ponca", "Potawatomi", "Pueblo", "Sac and Fox", "Seminole", "Seneca", "Shawnee", "Shoshone", "Sioux", "Tohono O'odham",
    "Ute", "Winnebago", "Wyandotte", "Yakama", "Yankton", "Yuma", "Zuni"];
  for (const school of JSON.parse(schoolsJson[1])) {
    const history = school.g || "";
    const nations = nationVocabulary.filter((nation) => new RegExp(`\\b${nation}\\b`, "i").test(history));
    const closing = school.o ? "present" : school.e || "";
    records.push({
      k: "school",
      t: school.n,
      d: school.s ? [school.s, closing].filter(Boolean).join("–") : "",
      p: school.l || "",
      s: school.st || "",
      n: nations,
      a: school.v || "",
      u: `${base}/indian-boarding-schools/#overview`
    });
  }

  const cases = evaluateScript(await fetchText("/baaja/data/cases.js")).CASES;
  for (const item of cases) {
    records.push({
      k: "case",
      t: item.title || item.name,
      d: item.years ? `${item.years[0]}–${item.years[1] || "present"}` : "",
      p: item.card || "",
      s: "",
      n: [item.nation, ...(item.reservations || [])].filter(Boolean),
      u: `${base}/baaja/#${item.id}`
    });
  }

  return records;
}
