# Admin Authentication System

This documentation explains how the authentication system works in the Nuxt app.

## Overview

The authentication system protects admin routes and ensures only authenticated users can access the admin dashboard and related pages.

## Files Created/Modified

### 1. **Middleware** (`app/middleware/auth.ts`)
This middleware protects admin routes and redirects unauthenticated users to the login page.

**How it works:**
- Checks if the user is trying to access an admin page (except the login page)
- If no authentication token is found, redirects to `/admin/auth/login`
- If user is already authenticated and tries to access the login page, redirects to `/admin` dashboard

### 2. **Auth Composable** (`app/composables/useAuth.ts`)
Provides authentication state management and functions.

**Features:**
- `login(email, password, rememberMe)` - Authenticates the user
- `logout()` - Logs out the user and clears auth data
- `getToken()` - Retrieves the stored auth token
- `setToken(token)` - Stores the auth token
- `getUser()` - Retrieves the stored user data
- `setUser(user)` - Stores the user data
- `isAuthenticated()` - Returns whether the user is logged in

**Storage:**
- Uses localStorage to persist authentication token and user data
- Token key: `auth_token`
- User data key: `auth_user`

### 3. **Login Page** (`app/pages/admin/auth/Login.vue`)
The login page with form validation and error handling.

**Features:**
- Email and password validation
- Loading states during authentication
- Error messages for invalid credentials
- Remember me checkbox
- Auto-redirect to dashboard on successful login

**Page Meta:**
```javascript
definePageMeta({
    layout: false,  // No layout for login page
    middleware: []  // No middleware applied
})
```

### 4. **Protected Pages**
All admin pages should include the auth middleware:

```javascript
definePageMeta({
    layout: 'admin',
    middleware: ['auth']  // Protect this route
})
```

### 5. **Header Component** (`app/components/admin/Header.vue`)
Updated to display user information and handle logout.

**Features:**
- Displays logged-in user's name and avatar
- Logout button with confirmation popup
- Uses `useAuth()` composable to access user data and logout function

## How to Use

### For Users

1. **Login:**
   - Navigate to `/admin/auth/login`
   - Enter your email and password
   - Click "Login"
   - You'll be redirected to `/admin` dashboard

2. **Logout:**
   - Click on your avatar in the top-right corner
   - Click "Logout" from the dropdown menu
   - Confirm logout in the popup
   - You'll be redirected to the login page

### For Developers

#### Protecting a New Admin Route

Add the auth middleware to any new admin page:

```vue
<script setup lang="ts">
definePageMeta({
    layout: 'admin',
    middleware: ['auth']
})
// ... rest of your code
</script>
```

#### Accessing User Data

Use the `useAuth` composable in any component:

```vue
<script setup lang="ts">
const { user, token, isAuthenticated, logout } = useAuth()

// Check if user is authenticated
if (isAuthenticated()) {
    console.log('User is logged in:', user.value)
}
</script>
```

#### Implementing the Login API

Update the `login` function in `app/composables/useAuth.ts` to point to your actual API endpoint:

```typescript
const login = async (email: string, password: string, rememberMe: boolean = false) => {
    try {
        // Replace '/api/admin/login' with your actual API endpoint
        const response = await $fetch('/api/admin/login', {
            method: 'POST',
            body: {
                email,
                password,
                remember_me: rememberMe
            }
        })

        // Handle the response and store the token
        if (response && typeof response === 'object' && 'token' in response) {
            setToken(response.token as string)
            if ('user' in response) {
                setUser(response.user)
            }
            
            await router.push('/admin')
            return { success: true }
        }

        return { success: false, error: 'Invalid response from server' }
    } catch (error: any) {
        return {
            success: false,
            error: error?.data?.message || error?.message || 'Login failed. Please try again.'
        }
    }
}
```

## Security Notes

1. **Token Storage**: Currently uses localStorage. Consider using httpOnly cookies for production.
2. **API Integration**: The login function needs to be connected to your actual backend API.
3. **Token Refresh**: Implement token refresh logic for long-lived sessions.
4. **HTTPS**: Always use HTTPS in production to protect authentication tokens.

## Testing

To test the authentication flow:

1. Start the development server: `npm run dev`
2. Navigate to `/admin` - you should be redirected to `/admin/auth/login`
3. Enter credentials (currently points to a placeholder API)
4. On successful login, you should be redirected to `/admin` dashboard
5. Click logout to clear authentication and return to login page

## Next Steps

1. Connect the login API to your backend
2. Implement token refresh mechanism
3. Add role-based access control if needed
4. Implement "Remember Me" functionality
5. Add password reset flow
6. Consider adding 2FA (Two-Factor Authentication)
