# SMTP Email Configuration for Supabase

## Overview
This application uses Supabase for authentication, which includes built-in email functionality. To use your custom SMTP server, you need to configure it in the Supabase Dashboard.

## Your SMTP Credentials

**Email**: `frutrigo786@gmail.com`  
**App Password**: `hfdmnlpkogubxyt` (remove spaces: `hfdmnlpkogubxyt`)

> **Note**: This is a Gmail App Password. Keep it secure and never commit it to version control.

## Steps to Configure SMTP in Supabase

### 1. Access Supabase Dashboard
1. Go to your Supabase project dashboard: https://supabase.com/dashboard
2. Select your project
3. Navigate to **Settings** → **Auth** → **SMTP Settings**

### 2. Configure SMTP Settings
Enter the following Gmail SMTP credentials:

- **Enable Custom SMTP**: Toggle ON
- **SMTP Host**: `smtp.gmail.com`
- **SMTP Port**: `587` (TLS) or `465` (SSL) - Recommended: `587`
- **SMTP User**: `frutrigo786@gmail.com`
- **SMTP Password**: `hfdmnlpkogubxyt` (the app password without spaces)
- **Sender Email**: `frutrigo786@gmail.com`
- **Sender Name**: `HR Management System` (or your preferred name)
- **Enable Secure SMTP (TLS)**: ✅ Enabled (if using port 587)

### 3. Gmail SMTP Configuration (Your Setup)

**Your Configuration:**
- **Host**: `smtp.gmail.com`
- **Port**: `587` (TLS recommended)
- **Username**: `frutrigo786@gmail.com`
- **Password**: `hfdmnlpkogubxyt` (Gmail App Password)
- **Security**: TLS/STARTTLS enabled

**Important Notes:**
- ✅ You're using a Gmail App Password (correct format)
- ✅ App passwords are required for Gmail SMTP (not your regular password)
- ✅ If you need to generate a new app password: [Google App Passwords](https://support.google.com/accounts/answer/185833)

#### Outlook/Office 365
- **Host**: `smtp.office365.com`
- **Port**: `587`
- **Username**: Your Outlook email
- **Password**: Your account password

#### Custom SMTP
- Use your provider's SMTP settings
- Ensure TLS/SSL is enabled

### 4. Configure Redirect URLs
1. Go to **Settings** → **Auth** → **URL Configuration**
2. Set **Site URL**: Your production URL (e.g., `https://yourdomain.com`)
3. Add **Redirect URLs**:
   - `http://localhost:5173/auth/verify-email` (for local development)
   - `https://yourdomain.com/auth/verify-email` (for production)
   - `http://localhost:5173/**` (for local development wildcard)
   - `https://yourdomain.com/**` (for production wildcard)

### 5. Email Templates
Supabase allows you to customize email templates:
- Go to **Settings** → **Auth** → **Email Templates**
- Customize:
  - **Confirm signup** - Email verification (this is what users will receive)
  - **Magic Link** - Passwordless login
  - **Change Email Address** - Email change confirmation
  - **Reset Password** - Password reset

**Recommended**: Customize the "Confirm signup" template to match your brand:
- Subject: `Verify your HR Management System account`
- Body: Include your app name and branding

### 5. Test Configuration
After configuring SMTP:
1. Try signing up a new user
2. Check if the verification email is received
3. Verify the email sender matches your configuration

## Environment Variables
The application uses these environment variables (already configured):
- `VITE_SUPABASE_URL` - Your Supabase project URL
- `VITE_SUPABASE_PUBLISHABLE_KEY` - Your Supabase anon/public key

## Email Verification Flow
1. User signs up → Supabase sends verification email via SMTP
2. User clicks link in email → Redirects to `/auth/verify-email`
3. Email is verified → User can sign in

## Troubleshooting

### Emails Not Sending
- Check SMTP credentials are correct
- Verify SMTP port and security settings
- Check spam folder
- Ensure sender email is verified in Supabase

### Email Verification Not Working
- Verify redirect URL in Supabase settings matches your app URL
- Check email template configuration
- Ensure SMTP is properly configured and tested

## Security Notes
- Never commit SMTP credentials to version control
- Use app-specific passwords when available
- Enable 2FA on your email account
- Regularly rotate SMTP passwords

