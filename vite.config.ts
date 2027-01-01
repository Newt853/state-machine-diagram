import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import ui from "@nuxt/ui/vite";
import process from "node:process";
import { fileURLToPath, URL } from "node:url";

const host = process.env.TAURI_DEV_HOST;

// https://vite.dev/config/
export default defineConfig(() => ({
  plugins: [
    vue(),
    ui({
      icon: {
        clientBundle: {
          scan: true,
          icons: ["lucide:joystick", "lucide:circle-dot"],
        },
      },
      ui: {
        colors: {
          neutral: "zinc",
        },
        tree: {
          variants: { size: { md: { linkLeadingIcon: "size-4" } } },
        },
        contextMenu: { slots: { content: "min-w-48" } },
        button: {
          defaultVariants: {
            variant: "soft",
          },
        },
        badge: {
          defaultVariants: {
            variant: "soft",
          },
        },
        input: {
          defaultVariants: {
            variant: "soft",
          },
        },
        select: {
          defaultVariants: {
            variant: "soft",
          },
        },
        textarea: {
          defaultVariants: {
            variant: "soft",
          },
        },
        selectMenu: {
          defaultVariants: {
            variant: "soft",
          },
        },
        inputMenu: {
          defaultVariants: {
            variant: "soft",
          },
        },
        inputNumber: {
          defaultVariants: {
            variant: "soft",
          },
        },
        inputTags: {
          defaultVariants: {
            variant: "soft",
          },
        },
        inputDate: {
          defaultVariants: {
            variant: "soft",
          },
        },
        inputTime: {
          defaultVariants: {
            variant: "soft",
          },
        },
        pinInput: {
          defaultVariants: {
            variant: "soft",
          },
        },
      },
    }),
  ],

  // Vite options tailored for Tauri development and only applied in `tauri dev` or `tauri build`
  //
  // 1. prevent Vite from obscuring rust errors
  clearScreen: false,
  // 2. tauri expects a fixed port, fail if that port is not available
  server: {
    port: 1420,
    strictPort: true,
    host: host || false,
    hmr: host
      ? {
          protocol: "ws",
          host,
          port: 1421,
        }
      : undefined,
    watch: {
      // 3. tell Vite to ignore watching `src-tauri`
      ignored: ["**/src-tauri/**"],
    },
  },
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src/components", import.meta.url)),
      "&": fileURLToPath(new URL("./src/assets", import.meta.url)),
      "~": fileURLToPath(new URL("./src", import.meta.url)),
      $: fileURLToPath(new URL("./src/composables", import.meta.url)),
    },
  },
}));
