# Quick SMTP Setup Guide

## Your Credentials
- **Email**: frutrigo786@gmail.com
- **App Password**: hfdmnlpkogubxyt

## Step-by-Step Setup in Supabase Dashboard

### Step 1: Enable Custom SMTP
1. Go to: https://supabase.com/dashboard
2. Select your project
3. Click **Settings** (gear icon) → **Auth** → Scroll to **SMTP Settings**
4. Toggle **Enable Custom SMTP** to **ON**

### Step 2: Enter Gmail SMTP Details
Fill in the form with these exact values:

```
Enable Custom SMTP: ✅ ON
SMTP Host: smtp.gmail.com
SMTP Port: 587
SMTP User: frutrigo786@gmail.com
SMTP Password: hfdmnlpkogubxyt
Sender Email: frutrigo786@gmail.com
Sender Name: HR Management System
Enable Secure SMTP (TLS): ✅ ON
```

### Step 3: Save and Test
1. Click **Save** or **Update SMTP Settings**
2. Supabase will test the connection
3. If successful, you'll see a green checkmark ✅

### Step 4: Configure Redirect URLs
1. Still in **Settings** → **Auth**
2. Scroll to **URL Configuration**
3. Set **Site URL**: `http://localhost:5173` (for dev) or your production URL
4. Add to **Redirect URLs**:
   ```
   http://localhost:5173/auth/verify-email
   http://localhost:5173/**
   ```

### Step 5: Test Email Sending
1. Try signing up a new user in your app
2. Check the email inbox: `frutrigo786@gmail.com`
3. Check spam folder if not received

## Troubleshooting

### Email Not Received?
- ✅ Check spam/junk folder
- ✅ Verify SMTP settings are saved correctly
- ✅ Ensure app password is correct (no spaces)
- ✅ Check Supabase logs: **Logs** → **Auth Logs**

### Connection Failed?
- ✅ Verify port 587 is correct
- ✅ Ensure TLS is enabled
- ✅ Double-check app password (should be 16 characters, no spaces)
- ✅ Make sure 2FA is enabled on Gmail account (required for app passwords)

### Still Not Working?
1. Verify Gmail account has 2FA enabled
2. Generate a new app password if needed: https://myaccount.google.com/apppasswords
3. Check Supabase status: https://status.supabase.com

## Security Notes
⚠️ **Never commit these credentials to Git!**
- The app password is sensitive
- Keep it secure
- Only configure in Supabase Dashboard
- Don't share these credentials publicly

## Next Steps
Once configured:
1. Test signup flow
2. Verify email is received
3. Test email verification link works
4. Check email appears professional

Your SMTP is now configured! 🎉

