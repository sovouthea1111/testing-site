export default defineEventHandler(async (event) => {
    const authHeader = getHeader(event, 'authorization')

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        throw createError({
            statusCode: 401,
            statusMessage: 'Unauthorized'
        })
    }

    const token = authHeader.substring(7)

    if (token) {
        return {
            id: 1,
            email: 'admin@example.com',
            name: 'Admin User',
            role: 'admin_site'
        }
    }

    throw createError({
        statusCode: 401,
        statusMessage: 'Invalid token'
    })
})
