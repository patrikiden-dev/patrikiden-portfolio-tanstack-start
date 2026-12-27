# INSTALL

## TanStack Start

This guide shows how to install a TanStack Start application with Vite/typeScript with pnpm.
Also Tailwind CSS 4, Shadcn/ui, Lucide Icons and Cloudflare Workers.


## 1. Create the project

First, make sure `pnpm` and `Node.js` are installed.

```bash
node --version
pnpm --version
```

Create your application:

```bash
pnpm dlx @tanstack/cli@latest create patrikiden-portfolio
```

The CLI will ask you to configure your project.

Use these choices:

| Prompt	| Selection |
| --- | --- |
| Project name	| patrikiden-portfolio | 
| Framework	| React | 
| Application	| TanStack Start | 
| Build tool	| Vite | 
| Package manager	| pnpm | 
| Toolchain	| ESLint | 
| Styling	| Tailwind CSS | 
| TypeScript	| Yes | 
| Delpoyment | Cloudeflare | 

Choose the standard TanStack Start application, not Router-only.

The CLI supports choosing a package manager and toolchain, including ESLint. It also provides Tailwind 
and the `@/* import alias` in its recommended setup


## 2. Open the project

Install dependencies if the CLI hasn't already done so:

```bash
pnpm install
```

Start the development server:

```bash
pnpm dev
```


## 3. Configure Tailwind CSS 4
Check that these dependencies exist:
pnpm list tailwindcss @tailwindcss/vite


If they are missing, install them:

```bash
pnpm add -D tailwindcss @tailwindcss/vite
```

Tailwind CSS 4 uses its dedicated Vite plugin.

Your `vite.config.ts` will eventually include:

```ts
import { defineConfig } from 'vite'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [
    tailwindcss(),
    tanstackStart(),
    react(),
  ],
})
```

If your generated configuration already contains other plugins, preserve them.

In `src/styles.css`, you should have:

```css
@import 'tailwindcss';
```

Make sure your root route imports the stylesheet using ?url and includes it in the document's stylesheet links.

For example, the root route's head configuration should contain:

```ts
import appCss from '../styles.css?url'

// Inside your root route configuration:
links: [
{
rel: 'stylesheet',
href: appCss,
},
],
```

This follows the official Tailwind CSS 4 TanStack Start installation guide.   
https://tailwindcss.com/docs/installation/framework-guides/tanstack-start


## 4. Install shadcn/ui

Now that Tailwind CSS and the import alias are configured, initialize shadcn/ui.

```bash
pnpm dlx shadcn@latest init
```

Follow the interactive prompts to select your preferred style, base library, theme and configuration.

I recommend:
- Style: New York (if offered).
- Base color: Neutral.
- CSS variables: Enabled.
- CSS file: src/styles.css.
- Components alias: @/components.
- Utilities alias: @/lib/utils.
 
The CLI should generate:
`components.json`

And configure the necessary utilities and CSS variables.

The official shadcn TanStack Start guide recommends initializing shadcn separately when adding it to an 
existing TanStack Start project.   
https://ui.shadcn.com/docs/installation/tanstack

Add your first components

For example:

```bash
pnpm dlx shadcn@latest add button
pnpm dlx shadcn@latest add card
pnpm dlx shadcn@latest add input
pnpm dlx shadcn@latest add pagination
pnpm dlx shadcn@latest add sheet
```

You can now import components:

```tsx
import { Button } from '@/components/ui/button'

export function HomePage() {
return (
<div className="p-8">
<Button>Welcome</Button>
</div>
)
}
```


## 5. Install Lucide icons
   
I recommend Lucide React:

```bash
pnpm add lucide-react
```


## 6. Configure Cloudflare Workers

Since you already intend to host patrikiden.se on Cloudflare, I recommend configuring the project for Workers now.

```bash
pnpm add -D @cloudflare/vite-plugin wrangler
```

Update vite.config.ts:

```ts
import { defineConfig } from 'vite'
import { cloudflare } from '@cloudflare/vite-plugin'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
    plugins: [
        cloudflare({
        viteEnvironment: {
            name: 'ssr',
        },
        }),
        tailwindcss(),
        tanstackStart(),
        react(),
    ],
})
```

Create wrangler.jsonc in your project root:

```json
{
  "$schema": "node_modules/wrangler/config-schema.json",
  "name": "patrikiden-portfolio",
  "main": "@tanstack/react-start/server-entry",
  "compatibility_date": "2026-12-27",
  "observability": {
    "enabled": true
  }
}
```

The plugin order above combines Cloudflare's documented TanStack Start configuration with Tailwind's Vite plugin.   
https://developers.cloudflare.com/workers/framework-guides/web-apps/tanstack-start/

Add these scripts to package.json:

```json
{
  "scripts": {
    "dev": "vite dev",
    "build": "vite build && tsc --noEmit",
    "preview": "vite preview",
    "deploy": "pnpm build && wrangler deploy",
    "cf-typegen": "wrangler types"
  }
}
```

Run:

```bash
pnpm dev
```

To test a production build:

```bash
pnpm build
pnpm preview
```

And eventually deploy:

```bash
pnpm deploy
```

Cloudflare's official TanStack Start guide documents this deployment approach.   
https://developers.cloudflare.com/workers/framework-guides/web-apps/tanstack-start/


## 7. Verify ESLint and TypeScript

The TanStack CLI should generate the ESLint configuration when you select ESLint as your toolchain.

Check that you have:

```txt
eslint.config.js
tsconfig.json
```

If the generated package scripts don't include linting, add:

```json
{
"scripts": {
  "lint": "eslint .",
  "lint:fix": "eslint . --fix",
  "typecheck": "tsc --noEmit"
  }
}
```

Run:

```bash
pnpm lint
pnpm typecheck
```

I recommend keeping ESLint as your linter and using Prettier separately if you want automatic code formatting.

## Install FontSource

```txt
@fontsource-variable/inter
@fontsource-variable/jetbrains-mono
@fontsource-variable/plus-jakarta-sans
```

### Install the packages

```bash
pnpm add @fontsource-variable/inter @fontsource-variable/jetbrains-mono @fontsource-variable/plus-jakarta-sans
```

### Import the fonts

For your TanStack Start application, I recommend importing them in your root route:

`src/routes/__root.tsx`

Add these imports:

```tsx
import "@fontsource-variable/inter/wght.css";
import "@fontsource-variable/jetbrains-mono/wght.css";
import "@fontsource-variable/plus-jakarta-sans/wght.css";
```

This makes the fonts available throughout your application. Vite will bundle the font files as local assets.    
https://fontsource.org/docs/getting-started/install


## 3. Configure Tailwind CSS 4

In your `src/styles.css`, add the font definitions:

```css
@import "tailwindcss";

@theme {
  --font-sans: "Inter Variable", sans-serif;
  --font-heading: "Plus Jakarta Sans Variable", sans-serif;
  --font-mono: "JetBrains Mono Variable", monospace;
}
```

### Use the fonts

You can now use them with Tailwind classes:

| Font	| Tailwind class	| Intended use |
| --- | --- | --- |
| Inter	| font-sans	| Body text, UI | 
| Plus Jakarta Sans	| font-heading	| Headings, titles | 
| JetBrains Mono	| font-mono	| Code, technical details | 

For example:

```tsx
export function Example() {
return (
<main className="font-sans">
<h1 className="font-heading text-4xl font-bold">
Welcome to my portfolio
</h1>

      <p className="mt-4">
        Full-stack developer building modern web applications.
      </p>

      <code className="font-mono text-sm">
        const developer = "Patrik";
      </code>
    </main>
);
}
```

### Optional: Set sensible global defaults

You can also add this to `src/styles.css`:

```css
@layer base {
    body {
        @apply font-sans antialiased;
    }
    
    h1,
    h2,
    h3,
    h4,
    h5,
    h6 {
        @apply font-heading;
    }
    
    code,
    pre,
    kbd,
    samp {
        @apply font-mono;
    }
}
```

My recommendation: Use Inter for general text, Plus Jakarta Sans for headings, and JetBrains Mono for code snippets 
and technical labels. This gives your portfolio a consistent typography system.

The fonts are self-hosted, so visitors don't need to connect to Google Fonts or another font CDN.


## 9. Recommended initial folder structure

Once the scaffold is working, I would organize your application like this:

```txt
patrikiden-portfolio/
│
├── public/
│
├── src/
│   ├── routes/
│   │   ├── __root.tsx
│   │   ├── _site.tsx
│   │   ├── _site.index.tsx
│   │   ├── _site.projects.tsx
│   │   ├── _site.blog.tsx
│   │   ├── _site.bio.tsx
│   │   ├── _site.contact.tsx
│   │   ├── _admin.tsx
│   │   ├── _admin.admin.tsx
│   │   └── admin_.login.tsx
│   │
│   ├── features/
│   │   ├── projects/
│   │   ├── articles/
│   │   ├── auth/
│   │   └── dashboard/
│   │
│   ├── components/
│   │   ├── layouts/
│   │   └── ui/
│   │
│   ├── hooks/
│   ├── lib/
│   ├── integrations/
│   ├── styles.css
│   └── router.tsx
│
├── components.json
├── eslint.config.js
├── package.json
├── pnpm-lock.yaml
├── tsconfig.json
├── vite.config.ts
└── wrangler.jsonc
```

Keep routeTree.gen.ts wherever the TanStack scaffold generates it. It is an automatically generated file.










