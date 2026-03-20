import { defineConfig } from 'wxt';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  modules: ['@wxt-dev/module-react'],
  vite: () => ({
    plugins: [tailwindcss()],
  }),
  manifest: {
    name: 'AI Bookmark Manager',
    description: 'Smart bookmark manager powered by AI - auto-saves, classifies, and suggests bookmarks',
    version: '0.1.0',
    permissions: [
      'storage',
      'tabs',
      'activeTab',
      'sidePanel',
    ],
    host_permissions: [
      'https://generativelanguage.googleapis.com/*',
      'https://api.groq.com/*',
    ],
    commands: {
      'save-bookmark': {
        suggested_key: {
          default: 'Ctrl+Shift+B',
          mac: 'Command+Shift+B',
        },
        description: 'Save current page as bookmark',
      },
    },
  },
});
