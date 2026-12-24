import js from '@eslint/js'
import globals from 'globals'

export default [
  {ignores: ['dist/', 'node_modules/']},
  js.configs.recommended,
  {languageOptions: {ecmaVersion: 'latest', sourceType: 'module'}},
  {files: ['client/**/*.js'], languageOptions: {globals: {...globals.browser, OFFLINE_BUILD: 'readonly'}}},
  {files: ['server/**/*.js', 'plugin/**/*.js', 'shared/**/*.js', 'tools/**/*.js', '*.js'], languageOptions: {globals: globals.node}},
]
