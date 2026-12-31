<template>
  <svg
    viewBox="0 0 16 16"
    xmlns="http://www.w3.org/2000/svg"
    :fill="useStateColors(color)"
  >
    <rect
      x="6.5"
      y="0.0"
      width="3"
      height="2.515"
      style="stroke-width: 0px; stroke: none"
    />
    <path
      d="M 8.001 2.5 C 7.273 2.501 6.598 2.878 6.216 3.496 L 6.856 3.888 L 6.214 3.5 L 0.539 12.873 L 0.533 12.883 C -0.046 13.872 0.291 15.143 1.284 15.715 C 1.598 15.898 1.954 15.996 2.318 16 L 13.684 16 C 14.423 15.991 15.103 15.595 15.475 14.955 C 15.844 14.314 15.842 13.523 15.469 12.883 L 9.789 3.5 L 9.786 3.496 C 9.405 2.875 8.729 2.498 8.001 2.5 Z"
      style="transform-box: fill-box; transform-origin: 50% 50%"
      transform="matrix(-1, 0, 0, -1, 0, 0)"
    />
  </svg>
</template>

<script lang="ts" setup>
import type { StateColors } from "~/types/entities";
import { useStateColors } from "$/state-colors";

const props = defineProps<{ color?: StateColors }>();
</script>
