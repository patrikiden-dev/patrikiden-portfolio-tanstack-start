import { createFileRoute } from '@tanstack/react-router'

import { AdminProjectsPage } from '@/features/projects'

export const Route = createFileRoute('/_admin/admin/projects')({
  component: AdminProjectsPage,
})
