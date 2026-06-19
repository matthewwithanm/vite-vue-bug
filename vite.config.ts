import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import virtualComponentPlugin from './src/virtual-component-plugin'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    virtualComponentPlugin(),
    vue()
  ],
})
