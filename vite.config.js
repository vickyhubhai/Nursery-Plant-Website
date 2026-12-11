import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  server: {
    port: 3000,
    proxy: {
      "/api": "https://nursery-plant-backend.onrender.com",
      "/products.php": "https://nursery-plant-backend.onrender.com",
      "/categories.php": "https://nursery-plant-backend.onrender.com",
      "/gallery.php": "https://nursery-plant-backend.onrender.com",
      "/services.php": "https://nursery-plant-backend.onrender.com",
      "/faqs.php": "https://nursery-plant-backend.onrender.com",
      "/blog.php": "https://nursery-plant-backend.onrender.com",
      "/testimonials.php": "https://nursery-plant-backend.onrender.com",
      "/newsletter.php": "https://nursery-plant-backend.onrender.com",
      "/settings.php": "https://nursery-plant-backend.onrender.com",
      "/contact.php": "https://nursery-plant-backend.onrender.com",
      "/upload.php": "https://nursery-plant-backend.onrender.com",
      "/admin.php": "https://nursery-plant-backend.onrender.com",
      "/db.php": "https://nursery-plant-backend.onrender.com",
      "/uploads": "https://nursery-plant-backend.onrender.com",
    },
  },
  build: {
    outDir: "dist",
    assetsDir: "assets",
  },
});
