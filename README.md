# Devanshu Verma · Portfolio

[Live portfolio](https://devanshuverma.vercel.app/) · [Recruiter overview](https://devanshuverma.vercel.app/#recruiter)

Run `npm ci` and `npm run dev`. Open `/#recruiter` for the recruiter overview.

Run `npm test` to build and check the production site in Chromium. Set `CHROMIUM_PATH` if your browser is outside `/usr/bin/chromium`. The build refreshes the GitHub calendar and retains the verified snapshot if the request fails. Deploy the contents of `dist/`.

The 1.5-second intro runs on the first visit to the landing page in each browser. Click or press a key to skip. To preview it again, open `/?intro=replay`. Direct links to sections and the recruiter view skip the intro, as do visitors who prefer reduced motion.

## Code and design sources

| Source | Use in this version |
| --- | --- |
| [Paper Shaders](https://shaders.paper.design/mesh-gradient) | The installed React package renders the project panel. Motion pauses offscreen and with reduced motion. |
| [Transitions.dev Icon Swap](https://github.com/Jakubantalik/transitions.dev/blob/main/cli/free/icon-swap.md) | The published CSS snippet in `icon-swap.css` animates the mobile menu and close icons. |
| [Backgrounds Supply Aurora](https://backgrounds.supply/gradients/aurora-mesh) | `aurora.json` contains the public preset's five colors, offsets and speed. The landing page maps them to static CSS gradients. The project panel uses the palette and speed with Paper's shader. |
| [Hover.dev Slide Tabs](https://www.hover.dev/components/tabs) | A custom React adaptation of the sliding highlight, measured on pointer entry or keyboard focus. |
| [60fps Feature Carousel](https://60fps.design/snippets/feature-carousel-page-swipe-interaction) | Adapted the short-swipe reset, wraparound and delayed expanding page indicator to the personal profile on the landing page. |
| [Bencho Copy Field](https://bencho.dev/blocks/copy-field) | A custom SVG collapses the copy icon and draws a check after clipboard success. A highlight travels across the address. |
| [Footer.design Baseten](https://www.footer.design/sites/baseten) | Inspiration for the full-width wordmark beneath a compact status and links row. |

The last four entries are original implementations based on public examples. No paid component source, SwiftUI code, or gallery images are bundled. The portfolio does not contact these sites at runtime.
