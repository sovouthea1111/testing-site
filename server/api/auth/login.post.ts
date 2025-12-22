export default defineEventHandler(async (event) => {
    const { email, password } = await readBody(event)

    if (email === 'admin@example.com' && password === 'password123') {
        const access_token = 'jwt_token_here_' + Date.now()
        const user = {
            id: 1,
            email: email,
            name: 'Admin User',
            role: 'admin_site'
        }

        return {
            access_token,
            token_type: 'Bearer',
            user
        }
    }

    throw createError({
        statusCode: 401,
        statusMessage: 'Invalid credentials'
    })
})
