import { createRouter } from '@tanstack/react-router'
import { routeTree } from './routeTree.gen'

export function getRouter() {

  return createRouter({
    routeTree,

    // scrollRestoration: Restores scrolling when navigating between routes.
    scrollRestoration: true,

    // defaultPreload: 'intent': Preloads route data when a user expresses navigation intent, such as hovering over a link.
    defaultPreload: 'intent',

    // defaultPreloadStaleTime: 0: Allows the router to revalidate preloaded route data rather than treating it as fresh by default.
    defaultPreloadStaleTime: 0,
  })
}

declare module '@tanstack/react-router' {
  interface Register {
    router: ReturnType<typeof getRouter>
  }
}