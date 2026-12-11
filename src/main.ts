import "./assets/styles/main.css";

import ui from "@nuxt/ui/vue-plugin";
import { createApp } from "vue";
import { createPinia } from "pinia";
import App from "./App.vue";

const app = createApp(App);
const pinia = createPinia();

app.use(ui);
app.use(pinia);

app.mount("#app");
