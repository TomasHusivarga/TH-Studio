# Agent Instructions

Speak English in chat.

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

## Practical Coding Guidance

These guidelines complement the project-specific constraints in this file. More specific safety and workflow rules take precedence.

- Think before changing code: state assumptions and material tradeoffs, surface plausible interpretations and simpler options, and ask only when ambiguity could change the outcome.
- Prefer the smallest complete solution. Avoid speculative features, single-use abstractions, unrequested configurability, and defensive handling for impossible cases. Simplify any implementation that is more complex than the task requires.
- Keep edits surgical: follow local style, leave unrelated code and formatting untouched, and remove only artifacts your change makes unused.
- For multi-step work, define observable success criteria and verify them before reporting completion.

Source: [Karpathy coding guidelines](https://github.com/multica-ai/andrej-karpathy-skills/blob/main/CLAUDE.md).
