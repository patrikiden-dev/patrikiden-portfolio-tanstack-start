import {
    createFileRoute,
    Outlet,
    redirect,
} from '@tanstack/react-router'
import { getCurrentUser } from '@/features/auth/server/get-current-user'

/**
 * Layout for the admin section.
 */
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