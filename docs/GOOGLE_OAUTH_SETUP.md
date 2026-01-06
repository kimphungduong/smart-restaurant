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
```

### 3. Backend Implementation

The following has been implemented:

- ✅ Google OAuth Strategy (`apps/api/modules/auth/strategies/google.strategy.ts`)
- ✅ Google Auth Guard (`apps/api/modules/auth/guards/google-auth.guard.ts`)
- ✅ Temporary OAuth Code Entity for secure code exchange
- ✅ Auth Service methods:
  - `createOAuthTempCode` - Creates temporary authorization code
  - `exchangeOAuthCode` - Exchanges code for tokens
- ✅ Auth Controller endpoints:
  - `GET /api/auth/google` - Initiates OAuth flow
  - `GET /api/auth/google/callback` - Handles callback and redirects with temporary code
  - `POST /api/auth/oauth/exchange` - Exchanges code for access/refresh tokens
- ✅ Configuration files updated with Google OAuth settings

## Frontend Setup

### 1. Implementation

The following has been implemented:

- ✅ Login form redirects to Google OAuth endpoint
- ✅ Google callback page handles OAuth response
- ✅ Secure token exchange via API call
- ✅ Token storage and authentication handling

### 2. How It Works (Secure Flow)

1. User clicks "Google" button on login page
2. Browser redirects to `http://localhost:3000/api/auth/google`
3. User authenticates with Google
4. Google redirects to `http://localhost:3000/api/auth/google/callback`
5. Backend validates user, creates/finds account
6. Backend generates a **temporary authorization code** (expires in 5 minutes, single-use)
7. Backend redirects to `http://localhost:5173/auth/google/callback?code=TEMP_CODE`
8. Frontend extracts the temporary code from URL
9. Frontend calls `POST /api/auth/oauth/exchange` with the code
10. Backend validates and exchanges code for access/refresh tokens
11. Frontend stores tokens and redirects to dashboard

**Security Benefits:**
- ✅ Tokens never exposed in URL
- ✅ Temporary code can only be used once
- ✅ Code expires after 5 minutes
- ✅ Backend doesn't need to know frontend URL
- ✅ No risk of token theft from browser history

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
- Temporary authorization codes are stored in `oauth_temp_codes` table
- Expired codes are automatically rejected
- Used codes cannot be reused

## Security Considerations

- ✅ Tokens are never exposed in URL or browser history
- ✅ Authorization codes are single-use and expire quickly
- ✅ Backend doesn't need hardcoded frontend URLs
- Always use HTTPS in production
- Keep your `GOOGLE_CLIENT_SECRET` secure and never commit it to version control
- Consider implementing additional security measures like CSRF tokens
- Consider adding rate limiting to prevent abuse
- Regularly clean up expired codes from database

## Troubleshooting

### "Error: redirect_uri_mismatch"
- Make sure the redirect URI in Google Console exactly matches your `GOOGLE_CALLBACK_URL`
- Check for trailing slashes and protocol (http vs https)

### "Invalid authorization code"
- Code may have expired (5 minute lifetime)
- Code may have already been used
- Check backend logs for errors

### Tokens not being stored
- Check browser console for errors
- Verify the exchange API endpoint is working
- Check network tab for failed requests

### User not being created
- Check backend logs for errors
- Verify database connection and user table schema
- Ensure email field is available in Google profile response
