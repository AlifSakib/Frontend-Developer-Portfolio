# alifsakib.me

My portfolio: a prerendered React site where the work samples are small working tools instead of screenshots.

**Live:** https://alifsakib.me

## What's on the page

- **Flow builder:** drag nodes, connect ports, edit the condition, then send a test message and watch it travel through the graph exactly as drawn.
- **Document editor:** highlight (snaps to lines of text), pen and box tools with undo/redo and a split view.
- **Parcel tracking:** simulated live updates on a route map of Bangladesh, with bulk add.
- **Side projects:** each opens in a dialog with a cut-down demo and its own link, such as `/#project/docucanvas`.
- **Extras:** command menu (<kbd>Ctrl</kbd>/<kbd>⌘</kbd> <kbd>K</kbd>), drawing on the page, light and dark themes.

## Stack

React 19, TypeScript, Tailwind CSS 4 and Vite. The editors are written from scratch with SVG and pointer events; there is no canvas, drag-and-drop or animation library. Playwright and axe cover behaviour and accessibility.

## Development

```bash
npm install
npm run dev      # http://localhost:3000
npm run lint     # type check
npm run build    # client build, then prerender into dist/index.html
npm test         # Playwright, against the production build (run the build first)
npm run og       # regenerate the link preview image
npm run deploy   # build and publish dist/ to the gh-pages branch
```

The first test run needs a browser: `npx playwright install chromium`, or set `PW_CHANNEL=chrome` to use an installed Chrome.

The contact form sends through EmailJS. Copy `.env.example` to `.env` and fill in the keys, or see [EMAILJS_SETUP.md](EMAILJS_SETUP.md). Without keys the form opens the visitor's mail app instead.

## Where things are

```text
src/data/portfolioData.ts   all content: profile, jobs, projects, skills
src/components/             page sections
src/components/work/        the three work demos
src/components/demos/       the side project demos
src/lib/                    node board, strokes, project links, clipboard
src/index.css               colour tokens, type and motion
public/                     files served as they are (CNAME, 404, manifest)
scripts/prerender.mjs       renders the app to HTML at build time
tests/                      Playwright specs
```

Fonts are Funnel Display and Funnel Sans, self-hosted under the [SIL Open Font License](assets/fonts/OFL.txt).
