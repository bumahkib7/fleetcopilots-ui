# Contributing to FleetCopilots UI

## Development Standards & Accountability

This document outlines the **non-negotiable** rules for development. Breaking these rules will cause commit failures.

---

## 🚨 Pre-Commit Automation

Every commit automatically runs:

1. **ESLint** - Code quality checks
2. **Prettier** - Code formatting
3. **TypeScript** - Type checking
4. **Commitlint** - Commit message validation

**You cannot commit code that fails these checks.**

---

## 📋 Commit Message Standards

We use [Conventional Commits](https://www.conventionalcommits.org/).

### Format

```
<type>(<scope>): <subject>

<body>

<footer>
```

### Types (Required)

- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation only
- `style`: Formatting, missing semi-colons, etc.
- `refactor`: Code restructuring without changing behavior
- `perf`: Performance improvements
- `test`: Adding or fixing tests
- `chore`: Maintenance tasks
- `build`: Build system changes
- `ci`: CI/CD changes
- `revert`: Revert a previous commit

### Examples

```bash
# Good commits
feat(auth): add login with Google OAuth
fix(dashboard): resolve card overflow on mobile
docs(readme): update installation instructions
refactor(api): extract auth logic to separate module

# Bad commits (will be rejected)
updated stuff
Fix bug
WIP
changes
```

---

## 🔒 TypeScript Strict Mode

We enforce **maximum type safety**:

```json
{
  "noUnusedLocals": true,
  "noUnusedParameters": true,
  "noFallthroughCasesInSwitch": true,
  "noImplicitReturns": true,
  "noUncheckedIndexedAccess": true,
  "exactOptionalPropertyTypes": true
}
```

### What This Means

- ❌ No `any` types allowed
- ❌ No unused variables or imports
- ❌ No implicit returns
- ❌ Array access must be null-checked
- ✅ Explicit types everywhere
- ✅ Strict null checks

---

## 🎨 Code Style Rules

### ESLint Rules (Enforced)

- **No `console.log`** - Use `console.warn` or `console.error` only
- **No `var`** - Use `const` or `let`
- **Prefer `const`** over `let`
- **Always use `===`** instead of `==`
- **Always use curly braces** for if/else
- **React hooks** - Exhaustive deps must be satisfied
- **Import ordering** - Alphabetical, grouped

### Code Quality

```typescript
// ❌ Bad
function getData() {
  var data: any = null;
  if (condition) return data;
}

// ✅ Good
function getData(): Data | null {
  const data: Data | null = null;

  if (condition) {
    return data;
  }

  return null;
}
```

---

## 🧪 Testing Requirements

Before pushing:

```bash
# Run all checks
pnpm validate

# Individual checks
pnpm type-check      # TypeScript
pnpm lint            # ESLint
pnpm format:check    # Prettier
```

---

## 🚀 Development Workflow

1. **Create a feature branch**

```bash
git checkout -b feat/user-authentication
```

2. **Make your changes**

3. **Commit following standards**

```bash
git add .
git commit -m "feat(auth): add user login functionality"
```

The pre-commit hook will:

- ✅ Auto-fix linting issues
- ✅ Auto-format code with Prettier
- ✅ Run TypeScript type check
- ❌ Block commit if checks fail

4. **Push and create PR**

```bash
git push origin feat/user-authentication
```

---

## 📐 Architecture Principles

### Single Responsibility Principle (SRP)

Each module/component should have **one reason to change**.

```typescript
// ❌ Bad - Does too much
function UserProfile() {
  // Handles auth, data fetching, rendering
}

// ✅ Good - Single responsibility
function useUserAuth() {
  /* auth logic */
}
function useUserData() {
  /* data fetching */
}
function UserProfile() {
  /* rendering only */
}
```

### DRY (Don't Repeat Yourself)

```typescript
// ❌ Bad - Repeated code
const primary = "bg-primary text-primary-foreground";
const secondary = "bg-secondary text-secondary-foreground";

// ✅ Good - Reusable utility
const buttonVariants = cva({ variant: { primary: "...", secondary: "..." } });
```

### Composition Over Inheritance

```typescript
// ✅ Good - Compose behaviors
const ButtonWithIcon = () => (
  <Button>
    <Icon />
    <span>Click me</span>
  </Button>
);
```

---

## 🎯 File Organization

```
/app              # Next.js App Router pages
/components       # Reusable UI components
  /ui             # shadcn/ui components
/lib              # Utilities and helpers
/stores           # Zustand stores
/types            # TypeScript types
/locales          # i18n translations
```

### Naming Conventions

- **Components**: PascalCase (`UserProfile.tsx`)
- **Utilities**: camelCase (`formatDate.ts`)
- **Stores**: kebab-case (`auth-store.ts`)
- **Types**: PascalCase (`User.ts`)

---

## 🛡️ Security Rules

- ❌ Never commit `.env` files
- ❌ Never hardcode API keys
- ❌ Never use `dangerouslySetInnerHTML` without sanitization
- ✅ Always validate user input with Zod
- ✅ Always use HTTPS in production

---

## ♿ Accessibility

All components must:

- Have proper ARIA labels
- Support keyboard navigation
- Have sufficient color contrast
- Include alt text for images

---

## 🔧 Available Commands

```bash
# Development
pnpm dev              # Start dev server
pnpm build            # Build for production
pnpm start            # Start production server

# Code Quality
pnpm lint             # Run ESLint
pnpm lint:fix         # Auto-fix lint issues
pnpm format           # Format code with Prettier
pnpm format:check     # Check formatting
pnpm type-check       # Run TypeScript checks
pnpm validate         # Run all checks

# Git
git commit            # Triggers pre-commit hooks
```

---

## ❌ Common Mistakes to Avoid

1. **Committing without running checks**
   - The hooks will catch this, but save time by running `pnpm validate` first

2. **Using `any` type**
   - Use `unknown` and type guard instead

3. **Ignoring TypeScript errors**
   - Fix them, don't `@ts-ignore` them

4. **Large commits**
   - Keep commits small and focused (< 50 files)

5. **Poor commit messages**
   - Use conventional commits format

---

## 🆘 Getting Help

If a rule seems too strict or blocking you:

1. **Read the error message** - It usually tells you how to fix it
2. **Check this guide** - The solution is probably here
3. **Ask the team** - We can discuss if a rule needs adjustment

---

## 🎓 Learning Resources

- [TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/intro.html)
- [ESLint Rules](https://eslint.org/docs/latest/rules/)
- [Conventional Commits](https://www.conventionalcommits.org/)
- [Next.js Best Practices](https://nextjs.org/docs)

---

**Remember: These standards exist to maintain code quality, prevent bugs, and ensure team accountability. Breaking them breaks the build. 🛡️**
