# Letters of Blood and Fire

Source for [Letters of Blood and Fire]([https://atrevidoantonio.github.io](https://bloodandfire.org/)), the hub for the data sites on the United States and Indigenous nations.

Built with [Eleventy](https://www.11ty.dev/) and deployed to GitHub Pages by GitHub Actions on every push to `main` and weekly, so the search index stays current with the data sites.

```sh
npm install
npm run serve   # http://localhost:8080
npm run build   # writes _site/
```

Content lives in `src/_data` (projects, landmarks, figures, writing) and `src/_includes/partials/sources.njk`. The search index is built from the live data files of each site by `src/_data/searchRecords.js`.
