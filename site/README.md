# CNT site

The website of this collection: a page for each helper, and the guides for adding recipes and helpers. It is built with [Starlight](https://starlight.astro.build).

## Where things are

| Path | What it holds |
|---|---|
| `src/content/docs/index.mdx` | The front page |
| `src/content/docs/helpers/` | One page for each helper |
| `src/content/docs/contribute/` | The guides for contributors |
| `src/assets/helpers/` | The icons of the helpers, with their sources and licenses |
| `src/assets/screenshots/` | The screenshots of the helpers |
| `src/styles/custom.css` | Colors and styles |

## Helper pages

[Add a Helper](src/content/docs/contribute/helper.md#add-its-page) explains how to write one.

- Every helper in Git needs a page with the same name, and every page needs its helper. The build fails otherwise.
- The resources and other facts at the top of a page come from the script in `helpers/`. Change them there.
- The sidebar, the cards and **Similar helpers** update by themselves. A new group is added to `groups` in `src/helpers.ts`.

### Screenshots

- Save it as `src/assets/screenshots/<name>.png`, 1600 x 1000 pixels, in the light theme of the app.
- Use made-up data. No user name, home directory, host name, email or password may be visible.

## Other pages

- Add a new page to `sidebar` in `astro.config.mjs`.
- Link to another page by its file, such as `../helpers/igv.mdx`.
- The build fails when a link names a heading that does not exist. It does not notice a wrong file name, so click new links in the preview.

## Build

Requires Node.js 22.12 or later, and Git.

```bash
cd site
npm ci
npm run build       # static site in dist/
```

## Preview

```bash
npm run serve               # build, then serve dist/ on port 4321
npm run serve -- --port <n> # use another port
npm run serve:dev           # live reload
```

- Both print the address to open. Stop with Ctrl+C.
- If the port is in use, they stop and say so.
- Under code-server, use `npm run serve`. `serve:dev` does not work there.
- On a remote host without code-server, forward the port first: `ssh -L <port>:127.0.0.1:<port> <host>`.

## Publish

A push to `main` that changes `site/`, `helpers/` or the workflow deploys the site to GitHub Pages. To deploy by hand, run the **Deploy Site** workflow.
