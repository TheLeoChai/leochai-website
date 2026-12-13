# Leo Chai · Software and AI systems

## Direction contract

Home is a hiring page that argues with evidence. One large sentence says who Leo is. Directly under it, real output from Leo's own code shows the work before anyone scrolls. Each project then gets the form its content needs. No two projects share a layout, and nothing on the page is drawn to look like evidence that does not exist.

## Visual identity

Bricolage Grotesque (750–800, tracking no tighter than −.04em) carries headings and verdicts. Manrope 500 carries text and 750 carries controls. The `--mono` stack is for code, commands and data only. CJK uses native fallbacks with natural spacing. Latin project names inside Chinese pages carry `lang="en"`.

Ice #eef3f6 is the page and paper #fbfdff is the surface for evidence and dense reading. Ink #172534 carries text, links and the single solid button. Secondary text is #465967. Deep teal #006962 marks data and a command that may run. Turquoise #39c5bb is a thin accent for link underlines, the current key and the logo brackets. Red #b93418 appears once, on a refused command.

Surfaces lie flat, with 6px corners and no shadow or border. Only the current navigation key is raised. Space and surface separate sections. Avoid hairlines between rows, boxes joined by arrows, dark bands, arrow icons on links and labels above headings.

The curved brackets from the LC logo mark the part of a command that a rule acted on. Use them to point at something, never as decoration.

## Evidence on Home

- The opening list is the stored output of the OpenProjects policy evaluator at a named public commit. `src/features/home/evidence/policy.mjs` regenerates it. Verdicts come from that file, and only the plain-language reading is written by hand.
- OpenProjects shows an unedited excerpt from `src/policy/shell-parse.ts`, dedented and linked to the same commit.
- AI Society shows a dependency table counted from its import statements by `imports.py`.
- Peak shows a CAD render of the recorder case, labelled as a render, and the example word from its database schema.
- MCP Browser shows a flow and part of the report from a real run. The caption date comes from the report.

Refresh the stored file when the source changes. Do not edit results by hand. Home has no keyboard images, music controls or Little World scene, and it needs no JavaScript.

## Layout

Centre content up to 1240px with flexible gutters. Evidence surfaces may run to a viewport edge. Reading pages stay at 18px/1.65 and 66ch. On phones the header is a brand row and one row of six keys. Below 375px the keys take two rows. Wide code scrolls inside its own focusable region, and the page never scrolls sideways.

Keep diagrams readable, focus visible and controls reachable by keyboard. Preserve calm publishing pages. The Projects timeline can keep its page-specific interaction.
