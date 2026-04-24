module.exports = {
  extends: ["@commitlint/config-conventional"],
  rules: {
    "type-enum": [
      2,
      "always",
      [
        "feat", // New feature
        "fix", // Bug fix
        "docs", // Documentation
        "style", // Formatting, missing semi colons, etc
        "refactor", // Code restructuring
        "perf", // Performance improvements
        "test", // Tests
        "chore", // Maintenance
        "revert", // Revert previous commit
        "build", // Build system
        "ci", // CI/CD
      ],
    ],
    "subject-case": [2, "never", ["start-case", "pascal-case", "upper-case"]],
    "subject-full-stop": [2, "never", "."],
    "subject-empty": [2, "never"],
    "type-empty": [2, "never"],
    "scope-case": [2, "always", "lower-case"],
  },
};
