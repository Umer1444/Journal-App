# Setup Guide

## Environment Variables Setup

To fix the authentication errors you're experiencing, you need to set up your Supabase environment variables:

### 1. Create Supabase Project
1. Go to [Supabase](https://supabase.com) and create a new project
2. Wait for the project to be set up (this may take a few minutes)

### 2. Get Your Credentials
1. In your Supabase dashboard, go to **Settings** > **API**
2. Copy the following values:
   - **Project URL** (looks like: `https://your-project-id.supabase.co`)
   - **anon public** key (starts with `eyJ...`)

### 3. Create Environment File
Create a `.env.local` file in your project root with:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

**Replace the values with your actual Supabase credentials.**

### 4. Restart Development Server
After creating the `.env.local` file:
```bash
npm run dev
```

## Database Setup

Your Supabase project should have the following tables (they should be created automatically):

- `profiles` - User profile information
- `entries` - Journal entries
- `writing_prompts` - Writing prompts for users

## Troubleshooting

### If you still see 422 errors:
1. **Check your environment variables** - Make sure they're exactly correct
2. **Clear browser cache** - Clear local storage and cookies
3. **Check Supabase project status** - Ensure your project is active
4. **Verify URL format** - The URL should start with `https://` and end with `.supabase.co`

### If you see "Auth session missing":
1. **Refresh the page** - This is often a temporary issue
2. **Check middleware** - Ensure the middleware is working correctly
3. **Clear browser data** - Remove all site data for localhost

### Common Issues:
- **CORS errors**: Your Supabase project URL settings should include `http://localhost:3000`
- **Invalid credentials**: Double-check your environment variables
- **Project not ready**: Wait a few minutes after creating a new Supabase project

## Testing Authentication

After setup:
1. Go to `http://localhost:3000/signup`
2. Create a new account
3. Check your email for confirmation
4. Sign in at `http://localhost:3000/login`
5. You should be redirected to the dashboard

If you encounter any issues, check the browser console for specific error messages.
