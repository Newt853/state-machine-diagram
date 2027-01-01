<template>
  <UEditor
    v-slot="{ editor }"
    v-model="doc"
    content-type="json"
    :starter-kit="false"
    :mention="false"
    :image="false"
    :extensions="extensions"
    :editor-props="{
      attributes: {
        'aria-label': label,
        role: 'textbox',
        'aria-multiline': 'true',
      },
    }"
    class="rounded-lg border border-default bg-default focus-within:ring-2 focus-within:ring-primary"
    :ui="{
      base: 'min-h-32 px-3 py-3 text-sm leading-6 outline-none whitespace-pre-wrap wrap-anywhere',
    }"
  >
    <SmelMenu
      v-if="editor"
      v-bind="inputs"
      :editor="editor"
      char="&"
      plugin-key="smelInputMenu"
      label="Inputs"
    >
      <template v-if="$slots.input" #item="row"
        ><slot name="input" v-bind="row"
      /></template>
    </SmelMenu>
    <SmelMenu
      v-if="editor"
      v-bind="states"
      :editor="editor"
      char="$"
      plugin-key="smelStateMenu"
      label="States"
    >
      <template v-if="$slots.state" #item="row"
        ><slot name="state" v-bind="row"
      /></template>
    </SmelMenu>
  </UEditor>
</template>
<script setup lang="ts">
import { shallowRef, watch } from "vue";
import { SmelHighlight, fromDocument, toDocument } from "./highlight";
import SmelMenu from "./SmelMenu.vue";
import type { SuggestionOptions } from "./suggestions";

withDefaults(
  defineProps<{
    inputs: SuggestionOptions;
    states: SuggestionOptions;
    label?: string;
  }>(),
  { label: "Transition condition" },
);
const source = defineModel<string>({ required: true });
const extensions = [SmelHighlight];
const doc = shallowRef(toDocument(source.value));
watch(
  doc,
  (value) => {
    source.value = fromDocument(value);
  },
  { flush: "sync" },
);
watch(source, (value) => {
  if (value !== fromDocument(doc.value)) doc.value = toDocument(value);
});
</script>
