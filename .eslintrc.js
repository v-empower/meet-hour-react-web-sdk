module.exports = {
  "parser": "@typescript-eslint/parser",
  "plugins": [
    "@typescript-eslint"
  ],
  ignorePatterns: ['.eslintrc.js', '*.config.[jt]s', 'src/__tests__/**'],
  extends: ["@jitsi/eslint-config", "@jitsi/eslint-config/typescript"],
  rules: {
    // Public type names (LoginType, MeetHourClientConfig, ...) are part of the published API.
    "@typescript-eslint/naming-convention": "off"
  }
};
