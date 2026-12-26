import { existsSync, readdirSync, readFileSync } from "node:fs";
import { renderBlog } from "./src/blog.jsx";

const base = (process.env.PAGES_BASE_PATH || "") + "/";

export default {
  base,
  plugins: [{
    name: "static-blog",
    generateBundle() {
      // GitHub Pages needs a real index.html at each address.
      const emit = (fileName, source) => this.emitFile({ type: "asset", fileName, source });
      emit("blog/style.css", readFileSync("src/blog.css"));
      const posts = [];
      if (existsSync("articles")) {
        for (const entry of readdirSync("articles", { withFileTypes: true })) {
          if (!entry.isDirectory()) continue;
          const slug = entry.name;
          const dir = `articles/${slug}`;
          const post = JSON.parse(readFileSync(`${dir}/post.json`, "utf8"));
          posts.push({ ...post, slug });
          for (const folder of ["pictures", "files"]) {
            if (!existsSync(`${dir}/${folder}`)) continue;
            for (const name of readdirSync(`${dir}/${folder}`)) {
              emit(`blog/${slug}/${folder}/${name}`, readFileSync(`${dir}/${folder}/${name}`));
            }
          }
        }
      }
      renderBlog(base, posts, emit);
    },
  }],
};
