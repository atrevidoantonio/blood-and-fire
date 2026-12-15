const built = new Date();

export default {
  title: "Letters of Blood and Fire",
  subtitle: "The Bloody Foundations of America",
  url: "https://atrevidoantonio.github.io",
  description:
    "Interactive maps, timelines, visuals, and primary records detailing the invasion of Indigenous lands by Europeans and their descendants.",
  built,
  builtLabel: built.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" }),
  year: built.getUTCFullYear(),
  substack: "https://adefuncteconomist.substack.com/"
};
