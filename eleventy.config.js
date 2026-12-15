export default function (eleventyConfig) {
  eleventyConfig.addPassthroughCopy({ "src/assets/css": "assets/css" });
  eleventyConfig.addPassthroughCopy({ "src/assets/js": "assets/js" });
  eleventyConfig.addPassthroughCopy({ "src/assets/img": "assets/img" });

  const firstYear = 1775;
  const lastYear = new Date().getFullYear();
  eleventyConfig.addFilter("timelinePercent", (year) =>
    Math.round(((Math.min(year, lastYear) - firstYear) / (lastYear - firstYear)) * 10000) / 100
  );
  eleventyConfig.addGlobalData("timeline", () => {
    const ticks = [];
    for (let year = 1780; year <= lastYear; year += 10) ticks.push({ year, major: year % 50 === 0 });
    return { firstYear, lastYear, ticks };
  });

  return {
    dir: { input: "src", output: "_site", includes: "_includes", data: "_data" },
    templateFormats: ["njk"],
    htmlTemplateEngine: "njk"
  };
}
