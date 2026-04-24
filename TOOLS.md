# Modern Development Tools Guide

This document covers all the modern tools integrated into this project for a complete Software Development Lifecycle (SDLC).

---

## 🧪 Testing Tools

### Vitest - Unit Testing

**Fast, modern unit testing framework powered by Vite**

```bash
# Run tests
pnpm test

# Watch mode
pnpm test:watch

# UI mode (visual test runner)
pnpm test:ui

# Coverage report
pnpm test:coverage
```

**Features:**

- ⚡ Extremely fast with Vite-powered transforms
- 📸 Snapshot testing
- 🎯 80% coverage thresholds enforced
- 🔧 Built-in mocking utilities

**Example Test:**

```typescript
// tests/components/button.test.tsx
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { Button } from "@/components/ui/button";

describe("Button", () => {
  it("renders correctly", () => {
    render(<Button>Click me</Button>);
    expect(screen.getByRole("button")).toBeInTheDocument();
  });
});
```

### Playwright - E2E Testing

**Cross-browser end-to-end testing**

```bash
# Run E2E tests
pnpm test:e2e

# Interactive UI mode
pnpm test:e2e:ui

# Debug mode (step through tests)
pnpm test:e2e:debug
```

**Features:**

- 🌐 Tests on Chrome, Firefox, Safari, Mobile
- 📹 Video recording on failures
- 🖼️ Screenshot comparison
- 🔄 Auto-wait for elements
- 🎭 Parallel execution

**Example Test:**

```typescript
// e2e/auth.spec.ts
import { test, expect } from "@playwright/test";

test("user can login", async ({ page }) => {
  await page.goto("/en/auth/login");
  await page.fill('[name="email"]', "user@example.com");
  await page.fill('[name="password"]', "password");
  await page.click('button[type="submit"]');
  await expect(page).toHaveURL(/dashboard/);
});
```

### MSW (Mock Service Worker) - API Mocking

**API mocking for tests and development**

```typescript
// tests/mocks/handlers.ts
import { http, HttpResponse } from "msw";

export const handlers = [
  http.post("/api/auth/login", async ({ request }) => {
    return HttpResponse.json({ token: "mock-token" });
  }),
];
```

**Benefits:**

- 🔌 Works in tests AND browser
- 🎯 Network-level mocking (no code changes)
- 📝 Type-safe request/response handling
- 🔄 Simulates loading states, errors

---

## 📊 Code Analysis Tools

### Knip - Unused Code Detection

**Find unused files, exports, and dependencies**

```bash
# Find unused code
pnpm knip

# CI mode (exit 1 if issues found)
pnpm knip --production
```

**What it finds:**

- 📄 Unused files
- 🔗 Unused exports
- 📦 Unused dependencies
- 🎯 Unreachable code

### Bundle Analyzer - Bundle Size Analysis

**Visualize what's in your production bundle**

```bash
# Analyze bundle
pnpm analyze
```

Opens interactive treemap showing:

- 📦 Bundle composition
- 📏 Size of each module
- 🎯 Optimization opportunities
- 📈 Growth trends

---

## 🔍 Code Quality Tools

### ESLint - Linting

**Strict TypeScript and React linting**

```bash
# Check for issues
pnpm lint

# Auto-fix issues
pnpm lint:fix
```

**Enforced Rules:**

- ❌ No `any` types
- ❌ No unused variables/imports
- ❌ No `console.log` (use `.warn` or `.error`)
- ✅ Exhaustive React hooks dependencies
- ✅ Accessibility requirements
- ✅ Import organization

### Prettier - Code Formatting

**Opinionated code formatter**

```bash
# Format all code
pnpm format

# Check formatting
pnpm format:check
```

**Auto-formats:**

- 📏 80 character lines
- 🎯 2 space indentation
- 💅 Tailwind class sorting
- 📝 Consistent quotes/semicolons

### TypeScript Strict Mode

**Maximum type safety**

**Enabled strictness:**

```json
{
  "noUnusedLocals": true,
  "noUnusedParameters": true,
  "noImplicitReturns": true,
  "noUncheckedIndexedAccess": true,
  "exactOptionalPropertyTypes": true
}
```

**What this prevents:**

- ❌ `any` types
- ❌ Unsafe array access
- ❌ Implicit returns
- ❌ Unused code

---

## 🔄 CI/CD Tools

### GitHub Actions - Continuous Integration

**Automated testing and validation on every push/PR**

**Pipeline Jobs:**

1. **Code Quality** ✅
   - TypeScript type check
   - ESLint
   - Prettier
   - Knip

2. **Unit Tests** 🧪
   - Vitest with coverage
   - Upload to Codecov

3. **E2E Tests** 🎭
   - Playwright (all browsers)
   - Upload test reports

4. **Build** 🏗️
   - Production build
   - Ensure no build errors

**Triggers:**

- Push to `main`/`master`
- Pull requests
- Manual workflow dispatch

### Husky - Git Hooks

**Pre-commit and commit-msg validation**

**Pre-commit:**

```
1. ESLint auto-fix
2. Prettier format
3. TypeScript type check
4. Stage fixed files
```

**Commit-msg:**

```
Validate commit message format:
✅ feat(auth): add login
✅ fix(ui): resolve overflow
❌ "fixed stuff" - BLOCKED
```

### lint-staged - Fast Pre-commit

**Run linters only on changed files**

```javascript
{
  "*.{ts,tsx}": ["eslint --fix", "prettier --write", () => "tsc --noEmit"],
  "*.{css,md,json}": ["prettier --write"]
}
```

---

## 🐳 Deployment Tools

### Docker - Containerization

**Multi-stage optimized Docker build**

```bash
# Build image
docker build -t fleetcopilots-ui .

# Run container
docker-compose up -d

# View logs
docker-compose logs -f
```

**Optimizations:**

- 🎯 Multi-stage build (smaller final image)
- 📦 pnpm for faster installs
- 🔒 Non-root user
- ⚡ Production-optimized

### docker-compose - Local Development

**Run the entire stack locally**

```yaml
services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
```

---

## 📝 Documentation Tools

### Issue Templates - Structured Bug Reports

**GitHub issue templates for consistency**

**Templates:**

- 🐛 Bug Report
- ✨ Feature Request
- 📚 Documentation Update

### PR Template - Consistent Pull Requests

**Checklist for all PRs**

**Includes:**

- Description of changes
- Type of change
- Testing checklist
- Screenshots
- Self-review confirmation

---

## 🛡️ Security Tools

### Automated Dependency Scanning

**GitHub Dependabot (configured)**

**Features:**

- 🔍 Weekly security scans
- 📦 Automated PR for updates
- 🚨 Alerts for vulnerabilities

### Security Headers

**Configured in next.config.ts**

```typescript
{
  headers: [
    {
      key: "X-Frame-Options",
      value: "DENY",
    },
    {
      key: "Content-Security-Policy",
      value: "default-src 'self'",
    },
  ];
}
```

---

## 📈 Performance Tools

### Web Vitals Monitoring

**Track Core Web Vitals**

**Metrics tracked:**

- ⚡ Largest Contentful Paint (LCP)
- 🎯 First Input Delay (FID)
- 📏 Cumulative Layout Shift (CLS)

### Bundle Size Monitoring

**Track bundle growth**

```bash
# Analyze current bundle
pnpm analyze

# Compare to main branch
# (configured in CI)
```

---

## 🔧 Development Workflow

### Complete Validation

**Run all checks before pushing**

```bash
# Full validation suite
pnpm validate

# Includes:
# - TypeScript type check
# - ESLint
# - Prettier
# - Tests
# - Knip
```

### Testing Workflow

```bash
# Unit tests during development
pnpm test

# E2E tests before PR
pnpm test:e2e

# Full test suite with coverage
pnpm test:coverage
```

### Code Quality Workflow

```bash
# Auto-fix everything
pnpm lint:fix
pnpm format

# Check everything
pnpm validate
```

---

## 📊 Tool Comparison

| Tool                | Purpose      | When to Use       | Auto-Fix |
| ------------------- | ------------ | ----------------- | -------- |
| **Vitest**          | Unit tests   | Always (TDD)      | ❌       |
| **Playwright**      | E2E tests    | Before PR         | ❌       |
| **ESLint**          | Code quality | Pre-commit        | ✅       |
| **Prettier**        | Formatting   | Pre-commit        | ✅       |
| **TypeScript**      | Type safety  | Always            | ❌       |
| **Knip**            | Unused code  | Weekly            | ❌       |
| **Bundle Analyzer** | Bundle size  | Before release    | ❌       |
| **Husky**           | Git hooks    | Auto (pre-commit) | ✅       |

---

## 🎯 Best Practices

### Testing

- ✅ Write tests alongside features (TDD)
- ✅ Maintain 80%+ coverage
- ✅ Mock external dependencies
- ✅ Test user flows, not implementation

### Code Quality

- ✅ Run `pnpm validate` before pushing
- ✅ Fix linting errors, don't disable rules
- ✅ Use TypeScript strict mode
- ✅ No `any` types

### Git

- ✅ Use conventional commits
- ✅ Small, focused commits
- ✅ Descriptive commit messages
- ✅ Keep PRs under 400 lines

### Performance

- ✅ Monitor bundle size (< 200KB gzipped)
- ✅ Lazy load heavy components
- ✅ Optimize images with next/image
- ✅ Use React.memo for expensive components

---

## 🆘 Troubleshooting

### Tests Failing

```bash
# Clear test cache
pnpm test --clearCache

# Update snapshots
pnpm test -u

# Debug specific test
pnpm test button.test.tsx
```

### TypeScript Errors

```bash
# Clean and rebuild
rm -rf .next node_modules
pnpm install
pnpm type-check
```

### Linting Issues

```bash
# Auto-fix most issues
pnpm lint:fix
pnpm format

# For stubborn issues, read the error message
pnpm lint
```

### Bundle Too Large

```bash
# Analyze what's in the bundle
pnpm analyze

# Look for:
# - Duplicate dependencies
# - Large libraries that can be lazy-loaded
# - Unused code that can be removed
```

---

## 📚 Further Reading

- [Vitest Documentation](https://vitest.dev/)
- [Playwright Documentation](https://playwright.dev/)
- [ESLint Rules](https://eslint.org/docs/latest/rules/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/intro.html)
- [Next.js Best Practices](https://nextjs.org/docs)

---

**Every tool serves a purpose. Together, they create a professional, enterprise-grade development experience.** 🚀
