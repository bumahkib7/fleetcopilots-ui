# FleetCopilots UI

Modern, futuristic UI built with the latest Next.js and React ecosystem.

## Tech Stack

- **Next.js 16** - React framework with App Router
- **React 19** - Latest React with improved performance
- **TypeScript** - Type-safe JavaScript
- **Tailwind CSS v4** - Utility-first CSS framework
- **shadcn/ui** - Beautiful, accessible component library
- **TanStack Query** - Powerful data synchronization for React
- **Zustand** - Simple, fast state management
- **Framer Motion** - Production-ready animation library
- **Zod** - TypeScript-first schema validation
- **Sonner** - Modern toast notifications
- **next-intl** - Internationalization (i18n) for Next.js
- **lucide-react** - Icon library
- **PostCSS** - CSS transformations

## Getting Started

### Development

```bash
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) to see the result.

### Build

```bash
pnpm build
pnpm start
```

## Project Structure

```
fleetcopilots-ui/
├── app/              # Next.js app directory
│   ├── layout.tsx    # Root layout with providers
│   └── page.tsx      # Home page
├── components/       # React components
│   └── ui/          # shadcn/ui components
├── lib/             # Utility functions
│   ├── cn.ts        # Class name merger
│   └── utils.ts     # shadcn utils
├── providers/       # React context providers
│   └── query-provider.tsx
├── stores/          # Zustand stores
│   └── example-store.ts
└── docs/            # Documentation
```

## Internationalization (i18n)

The application supports **German** and **English** localization out of the box.

### Supported Languages

- **English (en)** - Default
- **German (de)** - Deutsch

### Routes

All routes are prefixed with the locale:

- English: `http://localhost:3000/en`
- German: `http://localhost:3000/de`

### Language Switcher

The language switcher component is available on all pages (top-right corner with globe icon).

### Usage

```tsx
import { useTranslations, useLocale } from "next-intl";

export default function MyComponent() {
  const t = useTranslations();
  const locale = useLocale();

  return <h1>{t("home.title")}</h1>;
}
```

### Translation Files

Located in `/locales`:

- `en.json` - English translations
- `de.json` - German translations

## Features Showcased

### State Management (Zustand)

```tsx
import { useExampleStore } from "@/stores/example-store";

const { count, increment } = useExampleStore();
```

### Data Fetching (TanStack Query)

```tsx
const { data, isLoading } = useQuery({
  queryKey: ["example"],
  queryFn: async () => fetchData(),
});
```

### Animations (Framer Motion)

```tsx
<motion.div
  initial={{ opacity: 0 }}
  animate={{ opacity: 1 }}
  transition={{ duration: 0.5 }}
>
  Content
</motion.div>
```

### Toasts (Sonner)

```tsx
import { toast } from "sonner";

toast.success("Success!");
toast.error("Error!");
```

### Form Validation (Zod)

```tsx
import { z } from "zod";

const schema = z.object({
  email: z.string().email(),
  name: z.string().min(2),
});
```

## Available Scripts

- `pnpm dev` - Start development server
- `pnpm build` - Build for production
- `pnpm start` - Start production server
- `pnpm lint` - Run ESLint
- `pnpm format` - Format code with Prettier

## Environment Variables

Create a `.env.local` file for environment-specific variables:

```env
NEXT_PUBLIC_API_URL=https://api.example.com
```

## Learn More

- [Next.js Documentation](https://nextjs.org/docs)
- [shadcn/ui](https://ui.shadcn.com)
- [TanStack Query](https://tanstack.com/query)
- [Zustand](https://zustand-demo.pmnd.rs)
- [Framer Motion](https://www.framer.com/motion)
- [Tailwind CSS](https://tailwindcss.com)
