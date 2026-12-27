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
