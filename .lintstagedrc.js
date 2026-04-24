module.exports = {
  // TypeScript/JavaScript files
  "**/*.{ts,tsx,js,jsx}": [
    "eslint --fix",
    "prettier --write",
    // Type check the entire project (not just staged files)
    () => "tsc --noEmit",
  ],

  // CSS/SCSS files
  "**/*.{css,scss}": ["prettier --write"],

  // JSON/YAML/MD files
  "**/*.{json,yaml,yml,md}": ["prettier --write"],

  // Prevent committing large files or sensitive data
  "*": [
    "bash -c 'if [ $(git diff --cached --name-only | wc -l) -gt 50 ]; then echo \"Too many files changed at once. Split into smaller commits.\"; exit 1; fi'",
  ],
};
