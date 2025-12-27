// eslint.config.ts
import isentinel from "@isentinel/eslint-config";

export default isentinel({
    formatters: {
        prettierOptions: {
            tabWidth: 4,
            useTabs: false,
        },
    },
    rules: {
        "better-max-params/better-max-params": "off",
        "id-length": "off",
        "shopify/prefer-module-scope-constants": "off",
        "sonar/no-dead-store": "off",
        "sonar/no-nested-incdec": "off",
        "ts/no-require-imports": "off",
        "ts/no-unnecessary-type-parameters": "off",
        "unicorn/prevent-abbreviations": "off",
        "unused-imports/no-unused-imports": "warn",
        "unused-imports/no-unused-vars": "warn",
    },
});
