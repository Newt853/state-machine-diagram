<template>
  <span class="whitespace-pre-wrap wrap-anywhere">
    <template v-for="token in tokens" :key="token.from">
      <template v-if="token.type === 'text'">{{ token.raw }}</template>
      <span
        v-else
        :class="classes?.[token.type]"
        :data-smel="token.type"
        @click="emit('tokenClick', token, $event)"
        @mouseenter="emit('tokenHover', token, $event)"
        @mouseleave="emit('tokenLeave', token, $event)"
      >
        <slot :name="token.type" :token="token">
          <component
            v-if="renderers?.[token.type]"
            :is="renderers[token.type]"
            :token="token"
          />
          <code
            v-else-if="token.type === 'property'"
            class="bg-elevated text-highlighted rounded px-1 py-0.5 text-[0.9em]"
            >{{ token.value }}</code
          >
          <UBadge
            v-else-if="token.type === 'operator'"
            color="info"
            variant="soft"
            size="sm"
            class="align-baseline font-mono font-semibold"
            >{{ operatorLabels[token.raw] ?? token.raw }}</UBadge
          >
          <span
            v-else
            :class="'smel-token-' + token.type"
            class="inline-flex gap-1 items-baseline font-semibold"
          >
            <UIcon
              :name="
                token.type === 'input'
                  ? 'i-lucide-joystick'
                  : 'i-lucide-diamond'
              "
              class="size-[1em] self-center"
              aria-hidden="true"
            />{{ token.value }}
          </span>
        </slot>
      </span>
    </template>
  </span>
</template>
<script setup lang="ts">
import { computed, type Component } from "vue";
import { tokenize, type SmelToken, type SmelTokenType } from "./engine";

type Semantic = Exclude<SmelTokenType, "text">;
const operatorLabels: Record<string, string> = {
  "&&": "AND",
  "||": "OR",
  "!!": "NOT",
};
const props = defineProps<{
  content: string;
  renderers?: Partial<Record<Semantic, Component>>;
  classes?: Partial<Record<Semantic, string>>;
}>();
const emit = defineEmits<{
  tokenClick: [token: SmelToken, event: MouseEvent];
  tokenHover: [token: SmelToken, event: MouseEvent];
  tokenLeave: [token: SmelToken, event: MouseEvent];
}>();
const tokens = computed(() => tokenize(props.content));
</script>
