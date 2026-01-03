import React, { useState, useRef } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { useAuth } from '@/contexts/AuthContext';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { User, Mail, Phone, MapPin, Calendar, Building2, Briefcase, Edit2, Save, X, Camera, Upload, Loader2 } from 'lucide-react';
import { format } from 'date-fns';

const Profile: React.FC = () => {
  const { profile, role, refreshProfile, user } = useAuth();
  const { toast } = useToast();
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [formData, setFormData] = useState({
    phone: profile?.phone || '',
    address: profile?.address || '',
    emergency_contact: profile?.emergency_contact || '',
    date_of_birth: profile?.date_of_birth || '',
  });

  const handleSave = async () => {
    if (!profile) return;
    setLoading(true);

    try {
      const result = await api.updateProfile({
        phone: formData.phone,
        address: formData.address,
        emergency_contact: formData.emergency_contact,
        date_of_birth: formData.date_of_birth || undefined,
      });

      if (result.error) {
        throw new Error(result.error);
      }

      await refreshProfile();
      setIsEditing(false);
      toast({
        title: 'Profile Updated',
        description: 'Your profile has been updated successfully.',
      });
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to update profile',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setFormData({
      phone: profile?.phone || '',
      address: profile?.address || '',
      emergency_contact: profile?.emergency_contact || '',
      date_of_birth: profile?.date_of_birth || '',
    });
    setIsEditing(false);
    setAvatarPreview(null);
  };

  const getRoleBadge = () => {
    switch (role) {
      case 'admin':
        return <span className="dayflow-badge-destructive">Admin</span>;
      case 'hr_officer':
        return <span className="dayflow-badge-info">HR Officer</span>;
      default:
        return <span className="dayflow-badge-muted">Employee</span>;
    }
  };

  const getInitials = () => {
    if (profile?.first_name && profile?.last_name) {
      return `${profile.first_name[0]}${profile.last_name[0]}`.toUpperCase();
    }
    return 'U';
  };

  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast({
        title: 'Invalid File',
        description: 'Please select an image file',
        variant: 'destructive',
      });
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: 'File Too Large',
        description: 'Image must be less than 5MB',
        variant: 'destructive',
      });
      return;
    }

    setUploadingAvatar(true);

    try {
      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarPreview(reader.result as string);
      };
      reader.readAsDataURL(file);

      // Upload avatar via API
      const result = await api.uploadAvatar(file);

      if (result.error) {
        throw new Error(result.error);
      }

      // Update profile with avatar URL
      if (result.data?.url) {
        const updateResult = await api.updateProfile({ avatar_url: result.data.url });
        if (updateResult.error) {
          throw new Error(updateResult.error);
        }
      }

      await refreshProfile();
      toast({
        title: 'Avatar Updated',
        description: 'Your profile picture has been updated successfully.',
      });
    } catch (error: any) {
      toast({
        title: 'Upload Failed',
        description: error.message || 'Failed to upload avatar',
        variant: 'destructive',
      });
      setAvatarPreview(null);
    } finally {
      setUploadingAvatar(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const getAvatarUrl = () => {
    if (avatarPreview) return avatarPreview;
    if (profile?.avatar_url) return profile.avatar_url;
    return null;
  };

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl lg:text-3xl font-display font-bold">My Profile</h1>
            <p className="text-muted-foreground mt-1">View and manage your personal information</p>
          </div>
          {!isEditing ? (
            <Button onClick={() => setIsEditing(true)} className="dayflow-btn-primary">
              <Edit2 className="w-4 h-4 mr-2" />
              Edit Profile
            </Button>
          ) : (
            <div className="flex gap-3">
              <Button onClick={handleCancel} variant="outline">
                <X className="w-4 h-4 mr-2" />
                Cancel
              </Button>
              <Button onClick={handleSave} className="dayflow-btn-primary" disabled={loading}>
                <Save className="w-4 h-4 mr-2" />
                {loading ? 'Saving...' : 'Save Changes'}
              </Button>
            </div>
          )}
        </div>

        {/* Profile Card */}
        <div className="dayflow-card">
          <div className="flex flex-col md:flex-row gap-8">
            {/* Avatar Section */}
            <div className="flex flex-col items-center">
              <div className="relative group">
                <div className="w-32 h-32 rounded-full bg-primary/10 flex items-center justify-center text-primary text-4xl font-bold overflow-hidden border-4 border-border">
                  {getAvatarUrl() ? (
                    <img
                      src={getAvatarUrl()!}
                      alt={`${profile?.first_name} ${profile?.last_name}`}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span>{getInitials()}</span>
                  )}
                </div>
                <button
                  onClick={handleAvatarClick}
                  disabled={uploadingAvatar}
                  className="absolute inset-0 rounded-full bg-foreground/50 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center cursor-pointer disabled:cursor-not-allowed"
                  title="Change profile picture"
                >
                  {uploadingAvatar ? (
                    <Loader2 className="w-6 h-6 text-primary-foreground animate-spin" />
                  ) : (
                    <Camera className="w-6 h-6 text-primary-foreground" />
                  )}
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarChange}
                  className="hidden"
                />
              </div>
              <Button
                onClick={handleAvatarClick}
                variant="outline"
                size="sm"
                className="mt-4"
                disabled={uploadingAvatar}
              >
                {uploadingAvatar ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Uploading...
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4 mr-2" />
                    Change Photo
                  </>
                )}
              </Button>
              <div className="mt-4 text-center">
                <h2 className="text-xl font-display font-semibold">
                  {profile?.first_name} {profile?.last_name}
                </h2>
                <p className="text-muted-foreground">{profile?.designation || 'Employee'}</p>
                <div className="mt-2">{getRoleBadge()}</div>
              </div>
            </div>

            {/* Info Grid */}
            <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Employee ID */}
              <div className="space-y-2">
                <Label className="flex items-center gap-2 text-muted-foreground">
                  <User className="w-4 h-4" />
                  Employee ID
                </Label>
                <p className="font-medium">{profile?.employee_id || 'Not assigned'}</p>
              </div>

              {/* Email */}
              <div className="space-y-2">
                <Label className="flex items-center gap-2 text-muted-foreground">
                  <Mail className="w-4 h-4" />
                  Email
                </Label>
                <p className="font-medium">{profile?.email}</p>
              </div>

              {/* Phone */}
              <div className="space-y-2">
                <Label className="flex items-center gap-2 text-muted-foreground">
                  <Phone className="w-4 h-4" />
                  Phone
                </Label>
                {isEditing ? (
                  <Input
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="Enter phone number"
                    className="dayflow-input"
                  />
                ) : (
                  <p className="font-medium">{profile?.phone || 'Not provided'}</p>
                )}
              </div>

              {/* Department */}
              <div className="space-y-2">
                <Label className="flex items-center gap-2 text-muted-foreground">
                  <Building2 className="w-4 h-4" />
                  Department
                </Label>
                <p className="font-medium">{profile?.department || 'Not assigned'}</p>
              </div>

              {/* Designation */}
              <div className="space-y-2">
                <Label className="flex items-center gap-2 text-muted-foreground">
                  <Briefcase className="w-4 h-4" />
                  Designation
                </Label>
                <p className="font-medium">{profile?.designation || 'Not assigned'}</p>
              </div>

              {/* Date of Birth */}
              <div className="space-y-2">
                <Label className="flex items-center gap-2 text-muted-foreground">
                  <Calendar className="w-4 h-4" />
                  Date of Birth
                </Label>
                {isEditing ? (
                  <Input
                    type="date"
                    value={formData.date_of_birth}
                    onChange={(e) => setFormData({ ...formData, date_of_birth: e.target.value })}
                    className="dayflow-input"
                  />
                ) : (
                  <p className="font-medium">
                    {profile?.date_of_birth
                      ? format(new Date(profile.date_of_birth), 'MMMM d, yyyy')
                      : 'Not provided'}
                  </p>
                )}
              </div>

              {/* Date of Joining */}
              <div className="space-y-2">
                <Label className="flex items-center gap-2 text-muted-foreground">
                  <Calendar className="w-4 h-4" />
                  Date of Joining
                </Label>
                <p className="font-medium">
                  {profile?.date_of_joining
                    ? format(new Date(profile.date_of_joining), 'MMMM d, yyyy')
                    : 'Not provided'}
                </p>
              </div>

              {/* Address - Full Width */}
              <div className="md:col-span-2 space-y-2">
                <Label className="flex items-center gap-2 text-muted-foreground">
                  <MapPin className="w-4 h-4" />
                  Address
                </Label>
                {isEditing ? (
                  <Textarea
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    placeholder="Enter your address"
                    className="dayflow-input min-h-[80px]"
                  />
                ) : (
                  <p className="font-medium">{profile?.address || 'Not provided'}</p>
                )}
              </div>

              {/* Emergency Contact */}
              <div className="md:col-span-2 space-y-2">
                <Label className="flex items-center gap-2 text-muted-foreground">
                  <Phone className="w-4 h-4" />
                  Emergency Contact
                </Label>
                {isEditing ? (
                  <Input
                    value={formData.emergency_contact}
                    onChange={(e) =>
                      setFormData({ ...formData, emergency_contact: e.target.value })
                    }
                    placeholder="Enter emergency contact"
                    className="dayflow-input"
                  />
                ) : (
                  <p className="font-medium">{profile?.emergency_contact || 'Not provided'}</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Profile;
