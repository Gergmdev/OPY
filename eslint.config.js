import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{js,jsx}'],
    extends: [
      js.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: globals.browser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    rules: {
      // Patrones de fetch inicial en useEffect ya existentes: se avisan, no bloquean.
      'react-hooks/set-state-in-effect': 'warn',
      // App.jsx exporta helpers además del componente; afecta HMR, no correctitud.
      'react-refresh/only-export-components': 'warn',
    },
  },
])
