import "./assets/styles/main.css";

import ui from "@nuxt/ui/vue-plugin";
import { createApp } from "vue";
import { createPinia } from "pinia";
import { createRouter, createWebHistory } from "vue-router";

import App from "./App.vue";
import Index from "./pages/Index.vue";

const app = createApp(App);
const pinia = createPinia();
const router = createRouter({
  routes: [{ path: "/", component: Index }],
  history: createWebHistory(),
});

app.use(router);
app.use(ui);
app.use(pinia);

app.mount("#app");
