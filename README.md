# FleetCopilots UI

Modern, type-safe fleet management dashboard built with Next.js 16, React 19, and TypeScript.

## 🚀 Quick Start

```bash
# Install dependencies
pnpm install

# Start development server
pnpm dev

# Build for production
pnpm build
```

## 🛡️ Code Quality Standards

This project enforces **strict development standards** through automated tooling:

- **TypeScript Strict Mode** - Maximum type safety
- **ESLint** - Code quality enforcement
- **Prettier** - Automatic code formatting
- **Commitlint** - Standardized commit messages
- **Husky** - Git hooks for pre-commit validation

### Before Your First Commit

Read these documents:

1. **[CONTRIBUTING.md](./CONTRIBUTING.md)** - Development workflow & standards
2. **[STANDARDS.md](./STANDARDS.md)** - Enforcement details & troubleshooting

### Available Commands

```bash
pnpm dev              # Start dev server
pnpm build            # Build for production
pnpm lint             # Run ESLint
pnpm lint:fix         # Auto-fix lint issues
pnpm format           # Format code with Prettier
pnpm type-check       # Run TypeScript checks
pnpm validate         # Run all checks (pre-push)
```

## 🏗️ Tech Stack

- **Framework**: Next.js 16 (App Router, Turbopack)
- **UI**: React 19, shadcn/ui, Tailwind CSS v4
- **State**: Zustand, TanStack Query
- **Validation**: Zod
- **Internationalization**: next-intl (English, German)
- **Animations**: Framer Motion
- **Icons**: Lucide React

## 📁 Project Structure

```
/app              # Next.js App Router pages
/components       # Reusable UI components
  /ui             # shadcn/ui components
/lib              # Utilities and helpers
/stores           # Zustand stores
/locales          # i18n translations
```

## 🌐 Internationalization

Supports English and German. Language switcher available in top right.

## 🎨 Design System

Uses a custom depth-based design system with:

- CSS Custom Properties for theming
- Semantic utility classes following SRP
- Proper layer organization (`base` → `utilities` → `components`)
- Professional elevation and interaction effects

## 🔒 Type Safety

We enforce maximum type safety:

- ❌ No `any` types
- ❌ No unused variables
- ❌ No implicit returns
- ✅ Strict null checks
- ✅ Explicit return types
- ✅ Array access validation

## 📝 Commit Standards

We use [Conventional Commits](https://www.conventionalcommits.org/):

```
feat(scope): add new feature
fix(scope): resolve bug
docs: update documentation
refactor: restructure code
```

**Invalid commits will be blocked automatically.**

## 🤝 Contributing

1. Read [CONTRIBUTING.md](./CONTRIBUTING.md)
2. Create a feature branch
3. Make your changes
4. Commit using conventional format
5. Push and create a PR

**All commits are validated automatically. You cannot push broken code.**

## 📄 License

Private - FleetCopilots © 2025
