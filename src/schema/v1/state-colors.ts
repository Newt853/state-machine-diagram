export const STATE_COLORS = [
  "RED",
  "ORANGE",
  "YELLOW",
  "LIME",
  "GREEN",
  "EMERALD",
  "CYAN",
  "BLUE",
  "INDIGO",
  "VIOLET",
  "FUCHSIA",
  "PINK",
] as const;

export type StateColors = (typeof STATE_COLORS)[number];
