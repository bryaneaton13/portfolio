# bryaneaton.com

My portfolio. A static [Astro](https://astro.build) site: Markdown and YAML content, plain CSS, native CSS motion, no blog.

```sh
bun install
bun run dev      # http://localhost:4321
bun run verify   # check + lint + test + build
```

Content lives in `src/content/`. See [AGENTS.md](AGENTS.md) for the layout, rules and analytics setup, and [planning/refresh](planning/refresh/README.md) for the design decisions behind this version.

## Deploying

Vercel, framework preset **Astro**, no root directory, build `bun run build`, output `dist`. `vercel.json` holds the redirects, including `blog.bryaneaton.com` to the home page.

## License

MIT, see [LICENSE](LICENSE).
