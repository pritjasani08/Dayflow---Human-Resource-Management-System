# Supabase Storage Setup for Profile Pictures

## Create Storage Bucket

To enable profile picture uploads, you need to create a storage bucket in Supabase:

### Steps:

1. **Go to Supabase Dashboard**
   - Navigate to: https://supabase.com/dashboard
   - Select your project

2. **Create Storage Bucket**
   - Go to **Storage** in the left sidebar
   - Click **New bucket**
   - Bucket name: `avatars`
   - Make it **Public** (so profile pictures can be accessed)
   - Click **Create bucket**

3. **Set Bucket Policies** (Optional but Recommended)
   - Click on the `avatars` bucket
   - Go to **Policies** tab
   - Add policy for uploads:
     - Policy name: `Allow authenticated users to upload avatars`
     - Allowed operation: `INSERT`
     - Target roles: `authenticated`
     - Policy definition:
       ```sql
       (bucket_id = 'avatars'::text) AND (auth.role() = 'authenticated'::text)
       ```
   - Add policy for updates:
     - Policy name: `Allow users to update their own avatars`
     - Allowed operation: `UPDATE`
     - Target roles: `authenticated`
     - Policy definition:
       ```sql
       (bucket_id = 'avatars'::text) AND (auth.role() = 'authenticated'::text) AND ((storage.foldername(name))[1] = auth.uid()::text)
       ```

4. **Test Upload**
   - Try uploading a profile picture in the app
   - Check if it appears correctly

## File Size Limits

- Maximum file size: **5MB**
- Supported formats: All image formats (JPEG, PNG, GIF, WebP, etc.)

## Storage Structure

Files are stored as:
```
avatars/
  └── {user-id}-{timestamp}.{extension}
```

Example: `avatars/123e4567-e89b-12d3-a456-426614174000-1704067200000.jpg`

## Troubleshooting

### Upload Fails
- Check if bucket exists and is public
- Verify storage policies are set correctly
- Check browser console for errors

### Image Not Displaying
- Ensure bucket is set to **Public**
- Check if the URL is correct
- Verify CORS settings if needed

