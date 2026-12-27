import { useQuery } from '@tanstack/react-query'

import { getProjectsFn } from '../server/project.queries'

export function useProjects() {
  return useQuery({
    queryKey: ['projects'],
    queryFn: () => getProjectsFn(),
  })
}
