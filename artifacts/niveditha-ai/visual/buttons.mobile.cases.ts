import { cases } from "./buttons.cases";

// Reuse the real caller classes, but keep touch layout, tests and references
// independent of the desktop mouse/keyboard suite.
export const mobileCases = cases.filter(({ id }) =>
  /^(amber|cream)-(dashboard|luxury)$/.test(id),
);
