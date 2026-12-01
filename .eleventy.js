import * as sass from "sass"
import fs from "node:fs"

export default function (eleventyConfig) {
  // Compile SCSS -> CSS before every build (and every --serve rebuild).
  // Only write when the output actually changed, so --serve doesn't loop.
  eleventyConfig.on("eleventy.before", () => {
    const out = "assets/css/style.css"
    const css = sass.compile("assets/scss/style.scss", { style: "compressed" }).css
    let prev = ""
    try {
      prev = fs.readFileSync(out, "utf8")
    } catch {}
    if (css !== prev) {
      fs.mkdirSync("assets/css", { recursive: true })
      fs.writeFileSync(out, css)
    }
  })
  // Rebuild when a .scss file changes (during `eleventy --serve`).
  eleventyConfig.addWatchTarget("./assets/scss/")

  // Inline a Simple Icons logo by slug (see _data/skillIcons.json), drawn in currentColor.
  // Returns "" for unknown/missing slugs so skills without an icon render as plain text.
  const iconCache = new Map()
  eleventyConfig.addFilter("simpleIcon", (slug) => {
    if (!slug) return ""
    if (!iconCache.has(slug)) {
      let svg = ""
      try {
        const src = fs.readFileSync(`node_modules/simple-icons/icons/${slug}.svg`, "utf8")
        const d = src.match(/<path d="([^"]+)"/)?.[1]
        if (d) svg = `<svg class="skill-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${d}"/></svg>`
      } catch {}
      iconCache.set(slug, svg)
    }
    return iconCache.get(slug)
  })

  // Copy static assets to _site — but NOT the scss source folder.
  eleventyConfig.addPassthroughCopy("assets/css")
  eleventyConfig.addPassthroughCopy("assets/js")
  eleventyConfig.addPassthroughCopy("assets/img")
  eleventyConfig.addPassthroughCopy("assets/fonts")
  eleventyConfig.addPassthroughCopy("assets/cv")
  // Favicons live at the site root (/favicon.ico etc.), where browsers and the manifest expect them.
  eleventyConfig.addPassthroughCopy({ "assets/favicon": "/" })

  eleventyConfig.ignores.add("assets/**")

  return {
    dir: {
      input: ".",
      includes: "_includes",
      output: "_site",
    },
    htmlTemplateEngine: "liquid",
    markdownTemplateEngine: "liquid",
    templateFormats: ["html", "md", "njk", "liquid"],
  }
}
