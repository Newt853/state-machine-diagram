import { StateColors } from "~/types/entities";

const palette = new Map<StateColors, string>([
  ["BLUE", "#2b7fff"],
  ["CYAN", "#53eafd"],
  ["EMERALD", "#5ee9b5"],
  ["FUCHSIA", "#ed6aff"],
  ["GREEN", "#00c950"],
  ["INDIGO", "#7c86ff"],
  ["LIME", "#9ae600"],
  ["ORANGE", "#ff8904"],
  ["PINK", "#fb64b6"],
  ["RED", "#ff6467"],
  ["VIOLET", "#8e51ff"],
  ["YELLOW", "#ffdf20"],
]);

const DEFAULT_COLOR = "#3f3f46";

export function useStateColors(color?: StateColors) {
  return color && palette.has(color) ? palette.get(color) : DEFAULT_COLOR;
}
