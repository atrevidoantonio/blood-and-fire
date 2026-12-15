const built = new Date();

export default {
  title: "Letters of Blood and Fire",
  subtitle: "The Bloody Foundations of America",
  url: "https://atrevidoantonio.github.io",
  description:
    "Interactive maps, timelines, and primary records documenting U.S. military campaigns, federal expropriation, land cessions, the Indian boarding school system, and federal dams and pipelines on Indian land.",
  built,
  builtLabel: built.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" }),
  year: built.getUTCFullYear(),
  substack: "https://adefuncteconomist.substack.com/"
};
