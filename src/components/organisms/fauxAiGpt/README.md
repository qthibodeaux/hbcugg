# Faux AI GPT design workspace

Created 2026-11-24 as an unchanged component snapshot of ../fauxAiBento.

- GPT route: /lab/faux-ai-gpt; page: src/pages/home/FauxAiGptStagePage.js.
- Original route: /lab/faux-ai-stage. Its page and components stay untouched.
- theme.css owns the GPT surface palette, scoped to .faux-ai-gpt. Both versions currently use the existing Light/Night switch.
- Chat interpretation, published data, hooks, homepage pieces and export primitives remain shared. Copy a shared visual into this folder before redesigning it; do not change shared visuals to implement GPT-only ideas.
- Component filenames and exports are retained to keep internal imports intact.
- Ask about unclear design choices before implementation. Agree on the component brief first. No visual redesign is included in this starting copy.
