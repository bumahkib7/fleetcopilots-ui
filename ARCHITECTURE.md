# Architecture Documentation

## Overview

FleetCopilots UI is a modern, enterprise-grade Next.js application built with strict type safety, comprehensive testing, and automated quality gates.

## Technology Stack

### Core Framework

- **Next.js 16** - App Router with Turbopack
- **React 19** - Latest React with Server Components
- **TypeScript 5** - Strict mode with maximum type safety

### Styling

- **Tailwind CSS v4** - Utility-first CSS with PostCSS
- **shadcn/ui** - Accessible component library based on Radix UI
- **Class Variance Authority** - Type-safe component variants
- **Framer Motion** - Animation library

### State Management

- **Zustand** - Lightweight state management with persistence
- **TanStack Query** - Server state management and caching

### Validation & Forms

- **Zod** - TypeScript-first schema validation
- **React Hook Form** (when needed) - Performant form library

### Internationalization

- **next-intl** - Type-safe i18n with server-side support
- Languages: English (default), German

### Testing

- **Vitest** - Fast unit testing with coverage
- **Testing Library** - Component testing best practices
- **Playwright** - Cross-browser E2E testing
- **MSW** - API mocking for tests

### Code Quality

- **ESLint** - Strict linting rules with TypeScript support
- **Prettier** - Opinionated code formatting
- **Husky** - Git hooks for pre-commit validation
- **lint-staged** - Run linters on staged files only
- **Commitlint** - Conventional commit message enforcement

### Build & Analysis

- **Turbopack** - Next-gen bundler for development
- **Bundle Analyzer** - Analyze bundle size
- **Knip** - Detect unused code and dependencies

### DevOps

- **GitHub Actions** - CI/CD pipeline
- **Docker** - Containerized deployment
- **pnpm** - Fast, disk space efficient package manager

## Project Structure

```
fleetcopilots-ui/
├── app/                    # Next.js App Router
│   ├── [locale]/          # Localized routes
│   │   ├── auth/          # Authentication pages
│   │   ├── dashboard/     # Protected dashboard
│   │   └── page.tsx       # Landing page
│   ├── globals.css        # Global styles and design tokens
│   └── layout.tsx         # Root layout
├── components/
│   ├── ui/                # shadcn/ui components
│   └── language-switcher.tsx
├── lib/
│   ├── utils.ts           # Utility functions
│   └── validations/       # Zod schemas
├── stores/                # Zustand state stores
├── locales/               # i18n translation files
├── providers/             # React context providers
├── tests/
│   ├── components/        # Component tests
│   ├── mocks/             # MSW handlers
│   └── setup.ts           # Test configuration
├── e2e/                   # Playwright E2E tests
└── docs/                  # Additional documentation
```

## Design System

### CSS Architecture

The project uses a layered CSS architecture following SRP (Single Responsibility Principle):

#### Layers

1. **@layer base** - CSS resets, custom properties (design tokens)
2. **@layer utilities** - Single-purpose utility classes
3. **@layer components** - Composed component styles

#### Design Tokens (CSS Custom Properties)

```css
/* Elevation levels */
--elevation-sm, --elevation-md, --elevation-lg, --elevation-xl

/* Inset effects for depth */
--inset-highlight, --inset-highlight-strong, --inset-pressed

/* Animation curves */
--transition-smooth, --transition-bounce
```

### Component Variants

Components use `class-variance-authority` for type-safe variant management:

```typescript
const buttonVariants = cva(baseStyles, {
  variants: {
    variant: { default, outline, secondary, ghost, destructive, link },
    size: { default, xs, sm, lg, icon, ... }
  }
})
```

## State Management Strategy

### Client State (Zustand)

- **Authentication state** - User, tokens, auth status
- **UI state** - Modals, sidebars, theme
- **Form state** - Complex multi-step forms

### Server State (TanStack Query)

- **API data** - Cached and synchronized
- **Background updates** - Automatic refetching
- **Optimistic updates** - Instant UI feedback

### URL State (Next.js Router)

- **Pagination** - Page numbers
- **Filters** - Search, sort, filter params
- **Tabs** - Active tab state

## Testing Strategy

### Unit Tests (Vitest)

- **Components** - Render, interactions, accessibility
- **Utilities** - Pure functions, helpers
- **Stores** - State transitions, side effects
- **Validation** - Zod schema edge cases

Coverage targets: 80% lines, functions, branches, statements

### Integration Tests (Testing Library + MSW)

- **User flows** - Login, registration, navigation
- **API interactions** - Mocked with MSW
- **Error states** - Network failures, validation errors

### E2E Tests (Playwright)

- **Critical paths** - Auth flow, core features
- **Cross-browser** - Chrome, Firefox, Safari
- **Mobile** - iOS Safari, Android Chrome
- **Visual regression** - Screenshot comparison

## CI/CD Pipeline

### Pre-commit (Local)

1. ESLint auto-fix
2. Prettier format
3. TypeScript type check
4. Commit message validation

### CI (GitHub Actions)

**Code Quality Job:**

- TypeScript type check
- ESLint
- Prettier check
- Knip (unused code)

**Test Job:**

- Unit tests with coverage
- Upload coverage to Codecov

**E2E Job:**

- Playwright tests (all browsers)
- Upload test reports

**Build Job:**

- Production build
- Ensure no build errors

### CD (Manual/Automated)

- Docker image build
- Deploy to staging/production
- Health checks

## Security

### Type Safety

- **Strict TypeScript** - No `any`, explicit types
- **Zod validation** - Runtime type checking
- **No implicit any** - All types must be explicit

### Authentication

- **JWT tokens** - Stored in httpOnly cookies
- **CSRF protection** - Double-submit cookie pattern
- **Rate limiting** - Prevent brute force attacks

### XSS Prevention

- **React escaping** - Automatic XSS protection
- **Content Security Policy** - Restrict resource loading
- **DOMPurify** (when needed) - Sanitize HTML

### Dependencies

- **Automated scanning** - GitHub Dependabot
- **Regular updates** - Weekly dependency checks
- **Audit logs** - Track dependency changes

## Performance

### Optimization Strategies

- **Code splitting** - Automatic route-based splitting
- **Image optimization** - next/image with lazy loading
- **Font optimization** - next/font with subset loading
- **Bundle analysis** - Monitor bundle size

### Performance Budgets

- **First Contentful Paint** - < 1.5s
- **Time to Interactive** - < 3.5s
- **Total Bundle Size** - < 200KB (gzipped)

### Monitoring

- **Web Vitals** - LCP, FID, CLS tracking
- **Error tracking** - Sentry integration ready
- **Analytics** - Vercel Analytics ready

## Deployment

### Environment Variables

See `.env.example` for required variables

### Docker Deployment

```bash
# Build image
docker build -t fleetcopilots-ui .

# Run container
docker-compose up -d
```

### Manual Deployment

```bash
# Install dependencies
pnpm install

# Build
pnpm build

# Start
pnpm start
```

## Development Workflow

### Getting Started

```bash
# Install
pnpm install

# Development
pnpm dev

# Tests
pnpm test          # Unit tests
pnpm test:e2e      # E2E tests
pnpm test:coverage # With coverage

# Quality checks
pnpm type-check    # TypeScript
pnpm lint          # ESLint
pnpm format        # Prettier
pnpm knip          # Unused code

# Full validation (pre-push)
pnpm validate
```

### Commit Convention

```
type(scope): subject

types: feat, fix, docs, style, refactor, perf, test, chore, build, ci, revert
```

### Branch Strategy

- `main/master` - Production-ready code
- `feature/*` - New features
- `fix/*` - Bug fixes
- `hotfix/*` - Emergency fixes

## Future Enhancements

### Planned

- [ ] Storybook for component documentation
- [ ] Changesets for release management
- [ ] Performance monitoring dashboard
- [ ] A/B testing framework
- [ ] Feature flags system

### Under Consideration

- [ ] Monorepo with Turborepo
- [ ] GraphQL integration
- [ ] Real-time features with WebSockets
- [ ] PWA support
- [ ] Offline-first architecture

## Resources

- [Contributing Guidelines](./CONTRIBUTING.md)
- [Development Standards](./STANDARDS.md)
- [Security Policy](./SECURITY.md)
- [API Documentation](./docs/api.md) (when available)

## Support

For questions or issues:

- Create an issue on GitHub
- Check existing documentation
- Review architecture decisions in ADRs (when available)
