# Google OAuth Setup Guide

## Backend Setup

### 1. Get Google OAuth Credentials

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable the Google+ API or Google People API
4. Go to **Credentials** → **Create Credentials** → **OAuth 2.0 Client ID**
5. Configure the OAuth consent screen if you haven't already
6. For Application Type, select **Web Application**
7. Add **Authorized redirect URIs**:
   - `http://localhost:3000/api/auth/google/callback` (for local development)
   - Add your production URL when deploying

### 2. Configure Environment Variables

Add these environment variables to your `.env` file:

```env
# Google OAuth
GOOGLE_CLIENT_ID=your-google-client-id-here
GOOGLE_CLIENT_SECRET=your-google-client-secret-here
GOOGLE_CALLBACK_URL=http://localhost:3000/api/auth/google/callback

# Frontend URL (for redirecting after OAuth)
FRONTEND_URL=http://localhost:5173
```

### 3. Backend Implementation

The following has been implemented:

- ✅ Google OAuth Strategy (`apps/api/modules/auth/strategies/google.strategy.ts`)
- ✅ Google Auth Guard (`apps/api/modules/auth/guards/google-auth.guard.ts`)
- ✅ Auth Service method for Google users (`validateGoogleUser`)
- ✅ Auth Controller endpoints:
  - `GET /api/auth/google` - Initiates OAuth flow
  - `GET /api/auth/google/callback` - Handles callback and redirects to frontend
- ✅ Configuration files updated with Google OAuth settings

## Frontend Setup

### 1. Implementation

The following has been implemented:

- ✅ Login form updated to redirect to Google OAuth endpoint
- ✅ Google callback page (`apps/web/src/pages/auth/google-callback/index.tsx`)
- ✅ Route added for Google callback handler
- ✅ Token storage and authentication handling

### 2. How It Works

1. User clicks "Google" button on login page
2. Browser redirects to `http://localhost:3000/api/auth/google`
3. User authenticates with Google
4. Google redirects to `http://localhost:3000/api/auth/google/callback`
5. Backend validates user, creates/finds account, generates tokens
6. Backend redirects to `http://localhost:5173/auth/google/callback?access_token=...&refresh_token=...`
7. Frontend callback page extracts tokens, stores them, and redirects to dashboard

## Testing

1. Start the backend server:
   ```bash
   npm run dev
   ```

2. Start the frontend dev server:
   ```bash
   cd apps/web
   npm run dev
   ```

3. Navigate to `http://localhost:5173/auth/login`
4. Click the "Google" button
5. Authenticate with your Google account
6. You should be redirected to the dashboard with authentication tokens

## Important Notes

- Users authenticated via Google OAuth will not have a password in the database
- The `password` field in the `users` table is nullable to support OAuth users
- Existing users with the same email will be logged in (no duplicate accounts created)
- New users are created with `UserRole.BASIC` role
- Tokens are stored in localStorage (if "Remember me" is checked) or sessionStorage

## Security Considerations

- Always use HTTPS in production
- Keep your `GOOGLE_CLIENT_SECRET` secure and never commit it to version control
- Consider implementing additional security measures like CSRF tokens
- Validate redirect URLs to prevent open redirect vulnerabilities
- Consider adding rate limiting to prevent abuse

## Troubleshooting

### "Error: redirect_uri_mismatch"
- Make sure the redirect URI in Google Console exactly matches your `GOOGLE_CALLBACK_URL`
- Check for trailing slashes and protocol (http vs https)

### Tokens not being stored
- Check browser console for errors
- Verify the callback URL is correctly configured in both backend and Google Console
- Ensure frontend URL in backend config matches your actual frontend URL

### User not being created
- Check backend logs for errors
- Verify database connection and user table schema
- Ensure email field is available in Google profile response
