# Agent Instructions

Speak English in chat.

Address visitors in Slovak using natural, professional vykanie throughout the site, including forms, articles and metadata. Use lowercase vy, vám and váš within sentences. Keep Tomáš's first-person voice and preserve direct quotations.

Before taking an action, consider the purpose and intended outcome of the workflow. Choose steps that advance that outcome; do not follow steps mechanically or act without considering how they fit the overall goal.

When writing or editing public blog posts for this portfolio:

- Read `BLOG_WRITING_STYLE.md` first.
- Match Tomáš's cleaned-up voice: direct, practical, slightly informal, and based on real work with WordPress, WooCommerce, plugins, SEO, speed, content, fixes, or project decisions.
- Write public blog posts in Slovak unless the user asks otherwise.
- Do not make the text sound like a corporate agency blog or generic SEO filler.
- Do not copy raw typos into published text unless the user explicitly asks for that style.
- Do not publish private client details, admin screens, analytics screenshots, contact data, payment details, disputes, internal notes, or staging/GitHub workflow details.

When updating portfolio projects:

- Read `PORTFOLIO_GUIDELINES.md`.
- Use real screenshots, public-safe details, and avoid implying client endorsement unless explicitly approved.

## Website edits

Automatically select skills by the intended result, including ordinary requests like "make this better". Before editing, read the matching `.agents/skills/<name>/SKILL.md` files and apply the relevant guidance. Use paths relative to this repository even when the chat started elsewhere. If skills are missing, run `.agents/install-skills.ps1` to restore them. Keep the existing design, language, client privacy and deployment rules above generic examples.

- For HTML, CSS, JS and Vite changes use `best-practices`. For visual design, responsive layouts and interactions use `frontend-design` and `accessibility`. Check keyboard focus, touch targets, contrast and reduced motion.
- For public page content, titles, links and indexing use `seo`. For diagnostics use `seo-audit`, for JSON-LD use `schema`, for navigation and new URLs use `site-architecture`, and for AI search visibility use `ai-seo`.
- For service and project copy use `copywriting` for drafts or `copy-editing` for revisions. Use `content-strategy` for topic planning, `cro` for enquiries and calls to action, and `conversion-tracking` for requested measurement work. Use connected Search Console or Analytics data for the correct property when relevant and available. Never invent results or add tracking by default.
- For images, fonts, GSAP, Lenis, Three.js and loading behavior use `performance`. Use `core-web-vitals` for loading, responsiveness or layout shift investigations. Distinguish lab measurements from real visitor data.
- Use `web-quality-audit` for broad reviews and `security-best-practices` for explicit security work. Keep routine edits focused on the affected pages.

For new or renamed pages check Vite inputs, internal links, both public sitemaps and robots directives. Check canonicals, reciprocal hreflang and the language switch in `src/js/shared-layout.js` where translations exist. Keep structured data consistent with visible content.

After site changes run `npm run build` and check the affected output under the GitHub Pages base `/TH-Studio/`. Use `playwright` for changed layouts and flows at mobile and desktop widths. Resolve its wrapper under `.agents/skills/playwright/scripts/` using Git Bash on Windows. Respect capture consent and report any untested states. Follow `DEPLOYMENT.md` for variant-specific work. Keep the Jaspravim variant free of direct contact details.

### Website enquiries

For homepage, service, case study and contact improvements, automatically pair `marketing-psychology` with `cro`, even for requests like "make the homepage better". Aim for genuine enquiries from people who need a website, shop or redesign. Keep informational articles useful and link to a relevant service only where it helps the reader.

- Match the visitor's problem to a specific service and a real, comparable project. Show what changed and why it matters near the decision point. Use `product-marketing` for positioning, `customer-research` for patterns in actual feedback and `offers` for clarifying scope and value. Treat unverified objections as hypotheses. Never invent endorsements, results, urgency, prices or commitments.
- Give each decision one clear next step. Carry the chosen service through to `#kontakt` where practical, let visitors correct it and avoid asking them to repeat themselves. Make a short first message easy to write, explain what happens next and test the mobile path in the affected language.
- Check existing source attribution in `src/js/modules/leadSourceTracking.js` and submission handling in `src/js/modules/contactForm.js`. Distinguish button clicks, email link opens, Formspree acceptance and confirmed relevant enquiries. Judge success by relevant enquiries per visit when reliable data exists. Mock success and failure for QA without sending real leads. Use `ab-testing` for experiment design and check traffic sufficiency before drawing conclusions.

## Practical Coding Guidance

These guidelines complement the project-specific constraints in this file. More specific safety and workflow rules take precedence.

- Think before changing code: state assumptions and material tradeoffs, surface plausible interpretations and simpler options, and ask only when ambiguity could change the outcome.
- Prefer the smallest complete solution. Avoid speculative features, single-use abstractions, unrequested configurability, and defensive handling for impossible cases. Simplify any implementation that is more complex than the task requires.
- Keep edits surgical: follow local style, leave unrelated code and formatting untouched, and remove only artifacts your change makes unused.
- For multi-step work, define observable success criteria and verify them before reporting completion.

Source: [Karpathy coding guidelines](https://github.com/multica-ai/andrej-karpathy-skills/blob/main/CLAUDE.md).
