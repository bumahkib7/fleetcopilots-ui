# Development Standards Enforcement

## 🎯 Overview

This project enforces **strict accountability** through automated tooling. You cannot bypass these rules.

---

## 🔐 What Gets Enforced

### 1. TypeScript Strict Mode

All of these are **ERRORS**, not warnings:

```typescript
// ❌ BLOCKED: Using 'any'
const data: any = fetchData();

// ✅ ALLOWED: Explicit types
const data: UserData = fetchData();

// ❌ BLOCKED: Unused variable
const unused = "test";

// ✅ ALLOWED: Used or prefixed with _
const _intentionallyUnused = "test";

// ❌ BLOCKED: Array access without null check
const item = array[0];
item.doSomething(); // Could be undefined!

// ✅ ALLOWED: Null-safe access
const item = array[0];
if (item) {
  item.doSomething();
}
// Or use optional chaining
array[0]?.doSomething();

// ❌ BLOCKED: Implicit return type
function getData() {
  return fetchFromAPI();
}

// ✅ ALLOWED: Explicit return type
function getData(): Promise<UserData> {
  return fetchFromAPI();
}
```

### 2. ESLint Rules (Auto-Fix Capable)

These will be **automatically fixed** on commit:

- Import ordering (alphabetical, grouped)
- Missing semicolons
- Inconsistent spacing
- Self-closing JSX tags
- Const vs let usage

These will **BLOCK** your commit:

- Using `any` type
- Console.log statements
- Missing React keys
- Missing accessibility attributes
- Unused variables/imports

### 3. Code Formatting (Prettier)

**100% automated** - No manual formatting needed:

- 2 spaces indentation
- Semicolons required
- Double quotes for strings
- 80 character line width
- Tailwind class sorting

### 4. Commit Messages (Commitlint)

Format: `type(scope): description`

**Blocked commits:**

```bash
git commit -m "fixed bug"           # Missing type
git commit -m "Updated Stuff"       # Capitalized, vague
git commit -m "WIP"                 # Not descriptive
git commit -m "feat:added feature"  # Missing space after colon
```

**Allowed commits:**

```bash
git commit -m "fix(auth): resolve token expiration issue"
git commit -m "feat(dashboard): add vehicle tracking map"
git commit -m "docs(readme): update installation steps"
git commit -m "refactor(api): extract user service logic"
```

---

## 🔄 Automated Workflow

### On Every Commit

```
1. You run: git commit -m "feat(auth): add login"
   ↓
2. Pre-commit hook triggers
   ↓
3. Runs lint-staged:
   - ESLint --fix (auto-fixes issues)
   - Prettier --write (auto-formats)
   - TypeScript type check (validates types)
   ↓
4. Runs commitlint:
   - Validates commit message format
   ↓
5. If ALL pass → Commit succeeds ✅
   If ANY fail → Commit blocked ❌
```

### What You See

```bash
# Example of successful commit
$ git commit -m "feat(auth): add Google OAuth login"
🔍 Running pre-commit checks...
✅ ESLint passed
✅ Prettier formatted 3 files
✅ TypeScript types valid
✅ Commit message valid
[main a1b2c3d] feat(auth): add Google OAuth login

# Example of failed commit
$ git commit -m "added stuff"
🔍 Running pre-commit checks...
❌ Commit message validation failed:
  - Subject may not be empty
  - Type may not be empty
❌ ESLint failed:
  - src/auth.ts:12:5 - error: 'user' is defined but never used
❌ TypeScript type check failed:
  - src/auth.ts:24:15 - error TS2322: Type 'any' is not assignable

Commit blocked. Fix the errors and try again.
```

---

## 📊 Enforcement Levels

| Tool                | Auto-Fix | Blocks Commit | Severity     |
| ------------------- | -------- | ------------- | ------------ |
| Prettier            | ✅ Yes   | ❌ No         | Low          |
| ESLint (formatting) | ✅ Yes   | ❌ No         | Low          |
| ESLint (quality)    | ❌ No    | ✅ Yes        | **High**     |
| TypeScript          | ❌ No    | ✅ Yes        | **Critical** |
| Commitlint          | ❌ No    | ✅ Yes        | **High**     |

---

## 🛠️ Manual Validation

Before pushing, run the full validation suite:

```bash
pnpm validate
```

This runs:

1. `tsc --noEmit` - Type checking
2. `eslint .` - Linting
3. `prettier --check .` - Formatting check

**All must pass before pushing to remote.**

---

## 🚨 Breaking the Rules

### "I need to commit WIP code"

```bash
# ❌ Don't do this - defeats the purpose
git commit --no-verify -m "WIP"

# ✅ Do this instead
git commit -m "chore(wip): checkpoint before refactor"
```

### "ESLint is blocking me unfairly"

1. Read the error message - it tells you how to fix it
2. If it's a false positive, add a comment explaining why:

```typescript
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const legacyData: any = thirdPartyLib(); // Legacy API returns any
```

3. **Never** disable the rule globally

### "TypeScript is too strict"

If TypeScript blocks you, it's catching a **real bug**. Examples:

```typescript
// TypeScript says: "Object is possibly 'undefined'"
const user = users.find((u) => u.id === id);
console.log(user.name); // ❌ BLOCKED - user could be undefined

// Fix it properly:
const user = users.find((u) => u.id === id);
if (user) {
  console.log(user.name); // ✅ Safe
}
```

---

## 📈 Metrics & Accountability

We track:

- **Commit quality** - Via conventional commit format
- **Code coverage** - Once tests are added
- **Type safety** - No `any` types allowed
- **Accessibility** - Required ARIA labels

**These are enforced automatically. No exceptions.**

---

## 🎓 Quick Reference

### Fix Common Issues

```bash
# Unused variable
// Before: const data = fetchData();
// After: const _data = fetchData(); // or remove if truly unused

# Missing types
// Before: function process(data) { }
// After: function process(data: UserData): void { }

# Console.log
// Before: console.log('Debug:', value);
// After: console.warn('Debug:', value); // or remove

# Import order
// Let ESLint fix: pnpm lint:fix

# Formatting
// Let Prettier fix: pnpm format
```

---

## 🏆 Benefits

These strict standards ensure:

✅ **Fewer bugs** - TypeScript catches them before runtime  
✅ **Consistent code** - Prettier enforces uniform style  
✅ **Better commits** - Conventional commits create clear history  
✅ **Team accountability** - Everyone follows the same rules  
✅ **Easier reviews** - Automated checks reduce manual review time  
✅ **Production-ready** - Code quality is enforced, not suggested

---

**Bottom line: If it compiles and commits, it's production-ready. That's accountability.** 🛡️
