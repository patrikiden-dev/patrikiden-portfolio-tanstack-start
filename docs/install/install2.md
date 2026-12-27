# INSTALL 2

## 1. TanStack Query

Useful for your portfolio when you need to:

- Fetch projects from Neon/PostgreSQL.
- Fetch blog articles.
- Cache data between route navigations.
- Refresh data after creating or editing projects.
- Handle loading and error states.
- Manage mutations.

TanStack Start already has route loaders and server functions, so Query is not mandatory. However, Query provides a dedicated cache and server-state management layer.

The official TanStack Start Query integration guide explains how to combine them, including SSR hydration.  
https://tanstack.com/start/latest/docs/framework/react/guide/tanstack-query

Install:

```bash
pnpm add @tanstack/react-query @tanstack/react-router-ssr-query
```


## 2. TanStack Form

Useful for your admin dashboard:

- Create and edit projects.
- Create and edit blog articles.
- Upload project images (with a separate storage solution).
- Contact form.
- Login form.
- Validate fields with Zod.

Install:

```bash
pnpm add @tanstack/react-form @tanstack/react-form-start
```

The Start adapter provides framework-specific integration. See the TanStack Form Start documentation.   
https://tanstack.com/form/latest/docs/framework/react/guides/ssr


## 3. My recommended package setup
   
For your project, I would install:

```bash
# Data fetching and caching
pnpm add @tanstack/react-query @tanstack/react-router-ssr-query

# Form management
pnpm add @tanstack/react-form @tanstack/react-form-start

# Validation
pnpm add zod

# Optional development tools
pnpm add -D @tanstack/eslint-plugin-query
```


## 4. How I would divide responsibilities

With TanStack Start, Prisma, Neon and Better Auth:

**One important architectural recommendation:** Don't use TanStack Query for everything. For simple pages that only need data to render, TanStack Router loaders and TanStack Start server functions may be sufficient. Use Query when caching, background refetching, shared server state or mutation invalidation provides real value.

For your admin dashboard, Query and Form together are particularly useful.








