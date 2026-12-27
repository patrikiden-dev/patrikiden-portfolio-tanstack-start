import { createServerFn } from '@tanstack/react-start'
import { getProjects } from './project.repository'

export const getProjectsFn = createServerFn({
  method: 'GET',
}).handler(async () => {
  return getProjects()
})
