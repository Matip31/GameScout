import js from "@eslint/js";
import globals from "globals";

export default [
    {
        files: ["js/**/*.js", "js/**/*.mjs"],

        languageOptions: {
            ecmaVersion: "latest",
            sourceType: "module",
            globals: globals.browser
        },

        rules: {
            ...js.configs.recommended.rules
        }
    }
];
