# ROUTING ARCHITECTURE

TanStack Start with TanStack Router's file-based routing, combined with a feature-first architecture.

I would structure the application as two separate areas:

1. Public website – your portfolio, projects, blog, biography and contact page.
2. Admin dashboard – a protected area where you manage projects, articles and other content.

The important architectural decision is to keep routing responsible for navigation and page composition, 
while keeping business logic, data fetching, mutations and domain types inside their respective features.

You should not put all your application logic inside route files.


## 1. Recommended route structure

I recommend using route groups and pathless layouts to separate the public website from the admin dashboard.

Your URL structure could look like this:

**Public website (Public)**

| Route| Details|
| --- | --- |
| / | Home |
| /projects | Project listing | 
| /projects/$slug | Project details | 
| /blog | Blog listing | 
| /blog/$slug | Article details | 
| /bio | Biography | 
| /contact | Contact | 

**Admin dashboard (Protected)**

| Route| Details|
| --- | --- |
| /admin/login | Login | 
| /admin | Dashboard overview | 
| /admin/projects | Manage projects | 
| /admin/projects/new | Create project | 
| /admin/projects/$projectId | Edit project | 
| /admin/articles | Manage articles | 
| /admin/articles/new | Create article | 
| /admin/articles/$articleId | Edit article | 

I would also reserve /admin/settings for future administrative settings.


## 2. File structure

This is the structure I would use:

```txt
src/
├── routes/
│   ├── __root.tsx
│   │
│   ├── _site.tsx
│   ├── _site.index.tsx
│   ├── _site.projects.tsx
│   ├── _site.projects.$slug.tsx
│   ├── _site.blog.tsx
│   ├── _site.blog.$slug.tsx
│   ├── _site.bio.tsx
│   ├── _site.contact.tsx
│   │
│   ├── _admin.tsx
│   ├── _admin.admin.tsx
│   ├── _admin.admin.projects.tsx
│   ├── _admin.admin.projects.new.tsx
│   ├── _admin.admin.projects.$projectId.tsx
│   ├── _admin.admin.articles.tsx
│   ├── _admin.admin.articles.new.tsx
│   ├── _admin.admin.articles.$articleId.tsx
│   │
│   ├── admin_.login.tsx
│   │
│   └── api/
│
├── features/
│   ├── projects/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── server/
│   │   ├── schemas/
│   │   ├── types/
│   │   ├── utils/
│   │   └── index.ts
│   │
│   ├── articles/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── server/
│   │   ├── schemas/
│   │   ├── types/
│   │   ├── utils/
│   │   └── index.ts
│   │
│   ├── auth/
│   │   ├── components/
│   │   ├── server/
│   │   ├── schemas/
│   │   └── index.ts
│   │
│   ├── contact/
│   └── dashboard/
│
├── components/
│   ├── layouts/
│   │   ├── site-layout.tsx
│   │   └── admin-layout.tsx
│   └── ui/
│
├── lib/
│   ├── prisma.ts
│   ├── utils.ts
│   └── constants.ts
│
├── integrations/
│   └── tanstack-query/
│
├── hooks/
│
├── router.tsx
└── styles.css
```

This gives you a clear separation:

| Directory	| Responsibility | 
| routes/	| URL definitions, layouts and route-level loading |
| features/	| Business logic and feature-specific functionality |
| components/	| Shared components and layouts |
| lib/	| Shared infrastructure and utilities |
| integrations/	| External library integrations |
| hooks/	| Truly application-wide hooks |

**One important distinction:** features/projects should own project-related functionality, regardless of whether 
the project is displayed on the public website or managed in the admin dashboard.

For example, the project listing and the admin project editor should both use the same project feature.


## 3. Understanding the route groups
   
There are two important TanStack Router concepts I recommend learning.

### A. Pathless layout routes

A pathless layout lets you wrap several routes in a common layout without adding another URL segment.

For example:

```txt
routes/
├── _site.tsx
├── _site.index.tsx
├── _site.projects.tsx
├── _site.blog.tsx
└── _site.contact.tsx
```

The `_site.tsx` file becomes the parent layout for all those routes.

It does not add /site to the URL.

Your public pages will therefore have the following URLs:

- /
- /projects
- /blog
- /contact

Your `_site.tsx` could look like this:

```tsx
import { createFileRoute, Outlet } from '@tanstack/react-router'

import { SiteLayout } from '@/components/layouts/site-layout'

export const Route = createFileRoute('/_site')({
    component: SiteRoute,
})

function SiteRoute() {
    return (
        <SiteLayout>
            <Outlet />
        </SiteLayout>
    )
}
```

The Outlet is where the matched child route gets rendered.

This is useful because your public website can have its own navigation, footer, container and page structure

### B. Admin layout and protected routes

For your admin dashboard, I recommend another pathless layout.

```txt
routes/
├── _admin.tsx
├── _admin.admin.tsx
├── _admin.admin.projects.tsx
├── _admin.admin.articles.tsx
└── admin_.login.tsx
```

The resulting URLs are:

| File	| URL |
| --- | --- |
| _admin.admin.tsx	| /admin |
| _admin.admin.projects.tsx	| /admin/projects |
| _admin.admin.articles.tsx	| /admin/articles |
| admin_.login.tsx	| /admin/login |

Here is the important difference:

- `_admin.tsx` provides the protected layout and authentication check.
- `_admin.admin.tsx` provides the actual dashboard layout.
- `admin_.login.tsx` is deliberately un-nested from the admin layout so that users can log in without already being authenticated.
 
The **underscore suffix** is a TanStack Router convention for opting out of a parent route.

See the official documentation on file naming conventions and pathless layouts.   
https://tanstack.com/router/latest/docs/routing/file-naming-conventions


## 4. Protecting the admin dashboard

This is one of the most important parts of your architecture.

TanStack Router provides beforeLoad, which allows you to check authentication before rendering a route.

For example, your `_admin.tsx`:

```tsx
import {
  createFileRoute,
  Outlet,
  redirect,
} from '@tanstack/react-router'

import { getCurrentUser } from '@/features/auth/server/get-current-user'

export const Route = createFileRoute('/_admin')({
  beforeLoad: async ({ location }) => {
    const user = await getCurrentUser()

    if (!user) {
      throw redirect({
        to: '/admin/login',
        search: {
          redirect: location.href,
        },
      })
    }

    return {
      user,
    }
  },

  component: AdminRoute,
})

function AdminRoute() {
  return <Outlet />
}
```

This example assumes `getCurrentUser()` is a server-side authentication operation that validates the session.

Your admin layout can then be implemented separately:

```tsx
import { createFileRoute, Outlet } from '@tanstack/react-router'

import { AdminLayout } from '@/components/layouts/admin-layout'

export const Route = createFileRoute('/_admin/admin')({
  component: AdminPage,
})

function AdminPage() {
  return (
    <AdminLayout>
      <Outlet />
    </AdminLayout>
  )
}
```

**Important security consideration:** beforeLoad protects route navigation and the UI, but it is not sufficient 
security on its own.

Every server function that creates, updates or deletes projects and articles must independently verify that the 
user is authenticated and authorized.

Your Prisma database operations must never rely solely on a frontend route guard. See TanStack's authenticated 
routes guide.   
https://tanstack.com/router/latest/docs/routing/authenticated-routes


### 5. How routes should communicate with features
   
This is where feature-first architecture becomes especially important.

I recommend keeping route files very small. They should primarily:

1. Define the URL.
2. Validate search parameters and route parameters.
3. Load data when necessary.
4. Render the relevant feature page.

For example, your public projects route:

`routes/_site.projects.tsx`

```tsx
import { createFileRoute } from '@tanstack/react-router'

import { ProjectsPage } from '@/features/projects'

export const Route = createFileRoute('/_site/projects')({
  component: ProjectsPage,
})
```

Your project feature could export its public page through its barrel file:

`features/projects/index.ts`

```tsx
export { ProjectsPage } from './components/projects-page'
export { ProjectDetailsPage } from './components/project-details-page'

export { useProjects } from './hooks/use-projects'
export { useProject } from './hooks/use-project'
```

For the admin project page:

`routes/_admin.admin.projects.tsx`

```tsx
import { createFileRoute } from '@tanstack/react-router'

import { AdminProjectsPage } from '@/features/projects'

export const Route = createFileRoute('/_admin/admin/projects')({
  component: AdminProjectsPage,
})
```

Notice that both pages use the same feature but different page components.

This is exactly what you want with feature-first architecture.


## 6. Where Prisma and data fetching belong
   
Since you are using Prisma with TanStack Start, I recommend keeping database operations exclusively on the server.

For example:

```txt
features/
└── projects/
    ├── components/
    │   ├── projects-page.tsx
    │   ├── project-card.tsx
    │   └── project-form.tsx
    │
    ├── server/
    │   ├── project.queries.ts
    │   ├── project.mutations.ts
    │   └── project.repository.ts
    │
    ├── hooks/
    │   └── use-projects.ts
    │
    ├── schemas/
    │   └── project.schema.ts
    │
    ├── types/
    │   └── project.types.ts
    │
    └── index.ts
```

I would separate responsibilities like this:

| File	| Responsibility |
| --- | --- |
| project.repository.ts	| Prisma database queries | 
| project.queries.ts	| Server functions for reading projects | 
| project.mutations.ts	| Server functions for creating, updating and deleting projects | 
| project.schema.ts	| Zod validation | 
| use-projects.ts	| TanStack Query integration | 
| projects-page.tsx	| Public projects page | 
| project-form.tsx	| Reusable project form | 

For example, your repository:

```ts
// features/projects/server/project.repository.ts

import { prisma } from '@/lib/prisma'

export function getProjects() {
  return prisma.project.findMany({
    where: {
      published: true,
    },
    orderBy: {
      createdAt: 'desc',
    },
  })
}
```

Your server function:

```ts
// features/projects/server/project.queries.ts

import { createServerFn } from '@tanstack/react-start'

import { getProjects } from './project.repository'

export const getProjectsFn = createServerFn({
  method: 'GET',
}).handler(async () => {
  return getProjects()
})
```

Your TanStack Query hook:

```ts
// features/projects/hooks/use-projects.ts

import { useQuery } from '@tanstack/react-query'

import { getProjectsFn } from '../server/project.queries'

export function useProjects() {
  return useQuery({
    queryKey: ['projects'],
    queryFn: () => getProjectsFn(),
  })
}
```

This gives you a clean separation between database access, server operations and frontend components.

**Security note:** The repository should not be exposed directly to browser code. Keep Prisma and server-only modules 
behind server functions, and enforce authorization inside every protected server operation. 
Also validate inputs on the server, even if you already validate forms with Zod on the client.

For your public pages, you can use route loaders and TanStack Query together to preload data, which is particularly 
useful for SEO-friendly server rendering.


## 7. Router configuration
   
Your `router.tsx` should remain relatively simple.

For example:

```tsx
import {
  createRouter,
} from '@tanstack/react-router'

import { routeTree } from './routeTree.gen'

export function getRouter() {
  const router = createRouter({
    routeTree,

    scrollRestoration: true,

    defaultPreload: 'intent',

    defaultPreloadStaleTime: 0,
  })

  return router
}

declare module '@tanstack/react-router' {
  interface Register {
    router: ReturnType<typeof getRouter>
  }
}
```

**A few important settings:**

- scrollRestoration: Restores scrolling when navigating between routes.
- defaultPreload: 'intent': Preloads route data when a user expresses navigation intent, such as hovering over a link.
- defaultPreloadStaleTime: 0: Allows the router to revalidate preloaded route data rather than treating it as fresh by default.

TanStack Start expects `getRouter()` to return a new router instance. Avoid creating a shared router singleton, 
particularly when handling server-side requests.

See the official TanStack Start routing documentation.   
https://tanstack.com/start/latest/docs/framework/react/guide/routing

## 8. How I would organize the admin dashboard
   
I would keep the dashboard feature separate from the projects and articles features.

The dashboard owns the overall admin experience, while projects and articles own their respective business functionality.

For example:

```txt
features/
├── dashboard/
│   ├── components/
│   │   ├── dashboard-overview.tsx
│   │   ├── dashboard-sidebar.tsx
│   │   └── dashboard-header.tsx
│   └── index.ts
│
├── projects/
│   ├── components/
│   │   ├── admin-projects-page.tsx
│   │   ├── project-form.tsx
│   │   └── project-table.tsx
│   ├── server/
│   └── ...
│
└── articles/
    ├── components/
    │   ├── admin-articles-page.tsx
    │   ├── article-editor.tsx
    │   └── article-table.tsx
    ├── server/
    └── ...
```

Your AdminLayout should handle the dashboard shell:

- Sidebar navigation.
- Header.
- User menu.
- Breadcrumbs.
- Main content area.
- Responsive navigation.

The individual features should handle their own pages and functionality.


## 9. Important architectural recommendations
   
Here are the decisions I would make before building the application.

| Concern	| My recommendation |
| --- | --- |
| Routing	| TanStack Router file-based | 
| Public layout	| Pathless _site route | 
| Admin layout	| Pathless _admin route | 
| Authentication	| Server-side session validation | 
| Authorization	| Server-side role checks | 
| Database	| Prisma, accessed server-side | 
| Validation	| Zod | 
| Server operations	| TanStack Start Server Functions | 
| Client data fetching	| TanStack Query | 
| Forms	| TanStack Form | 
| Shared UI	| shadcn/ui | 
| Feature organization	| Feature-first architecture | 

A few additional things worth following:

1. Keep generated route files untouched.

TanStack Router generates `routeTree.gen.ts` automatically. Do not manually edit it.

2. Avoid importing server code into shared frontend modules.

For example, don't export Prisma repositories from `features/projects/index.ts`. Keep server-only code separate 
from browser-facing exports.

3. Don't create separate project features for public and admin.

Both should use `features/projects`. Their page components and presentation can be different.

4. Don't put everything in `__root.tsx`.

Keep the root responsible for application-wide providers, document structure and global error handling. Use nested 
layouts for the public website and dashboard.

5. Use server-side authorization everywhere.

A hidden admin link or protected route is not a security boundary. Protect every server operation that 
accesses private data.


## My final recommendation

I would build your application in this order:

1. Configure the root route and router.
2. Build the public `_site` layout.
3. Implement home, projects, blog, bio and contact routes.
4. Create the projects and articles features.
5. Configure Prisma and server functions.
6. Implement authentication.
7. Create the protected _admin layout.
8. Build project and article CRUD functionality.

This way, you learn TanStack Router gradually instead of trying to build the entire application at once.

One architectural detail worth deciding early: Will your admin dashboard be accessible only to you as a single 
administrator, or do you eventually want multiple users with different roles (admin, editor, etc.)? 
That affects how I would design your authentication and authorization layer.





