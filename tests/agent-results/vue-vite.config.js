import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
export default defineConfig({
  plugins: [
    vue({
      // <plotisha-…> tags are Web Components, not Vue components.
      template: { compilerOptions: { isCustomElement: (tag) => tag.startsWith("plotisha-") } },
    }),
  ],
});
