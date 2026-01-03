import React, { createContext, useContext, useEffect, useState } from 'react';
import { api } from '@/lib/api';

type UserRole = 'admin' | 'hr_officer' | 'employee';

interface User {
  id: string;
  email: string;
  email_verified: boolean;
}

interface Profile {
  id: string;
  employee_id: string | null;
  email: string;
  first_name: string;
  last_name: string;
  phone: string | null;
  address: string | null;
  department: string | null;
  designation: string | null;
  date_of_birth: string | null;
  date_of_joining: string | null;
  avatar_url: string | null;
  emergency_contact: string | null;
}

interface AuthContextType {
  user: User | null;
  profile: Profile | null;
  role: UserRole | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
  signUp: (email: string, password: string, metadata: { first_name: string; last_name: string; role: UserRole }) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  resendVerificationEmail: (email: string) => Promise<{ error: Error | null }>;
  verifyEmail: (token: string) => Promise<{ error: Error | null }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [role, setRole] = useState<UserRole | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchUserData = async () => {
    try {
      const result = await api.getProfile();
      
      if (result.error) {
        // Token might be invalid, clear it
        api.setToken(null);
        setUser(null);
        setProfile(null);
        setRole(null);
        return;
      }

      if (result.data) {
        setProfile(result.data.profile);
        setRole(result.data.role as UserRole);
      }
    } catch (error) {
      console.error('Error fetching user data:', error);
      api.setToken(null);
      setUser(null);
      setProfile(null);
      setRole(null);
    }
  };

  useEffect(() => {
    // Check if we have a token and fetch user data
    const token = localStorage.getItem('auth_token');
    if (token) {
      api.setToken(token);
      fetchUserData().finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const signIn = async (email: string, password: string) => {
    try {
      const result = await api.signIn(email, password);

      if (result.error) {
        return { error: new Error(result.error) };
      }

      if (result.data) {
        setUser({
          id: result.data.user.id,
          email: result.data.user.email,
          email_verified: result.data.user.email_verified || false,
        });
        setProfile(result.data.profile);
        setRole(result.data.role as UserRole);
        return { error: null };
      }

      return { error: new Error('Unknown error') };
    } catch (error: any) {
      return { error: error instanceof Error ? error : new Error(error.message || 'Sign in failed') };
    }
  };

  const signUp = async (
    email: string,
    password: string,
    metadata: { first_name: string; last_name: string; role: UserRole }
  ) => {
    try {
      // Signup is restricted to employees only
      const result = await api.signUp(email, password, {
        first_name: metadata.first_name,
        last_name: metadata.last_name,
      });

      if (result.error) {
        return { error: new Error(result.error) };
      }

      if (result.data) {
        setUser({
          id: result.data.user.id,
          email: result.data.user.email,
          email_verified: result.data.user.email_verified || false,
        });
        setProfile(result.data.profile);
        setRole(result.data.role as UserRole);
        return { error: null };
      }

      return { error: new Error('Unknown error') };
    } catch (error: any) {
      return { error: error instanceof Error ? error : new Error(error.message || 'Sign up failed') };
    }
  };

  const resendVerificationEmail = async (email: string) => {
    try {
      const result = await api.resendVerification(email);
      return { error: result.error ? new Error(result.error) : null };
    } catch (error: any) {
      return { error: error instanceof Error ? error : new Error(error.message || 'Failed to resend verification') };
    }
  };

  const verifyEmail = async (token: string) => {
    try {
      const result = await api.verifyEmail(token);
      return { error: result.error ? new Error(result.error) : null };
    } catch (error: any) {
      return { error: error instanceof Error ? error : new Error(error.message || 'Verification failed') };
    }
  };

  const signOut = async () => {
    api.setToken(null);
    setUser(null);
    setProfile(null);
    setRole(null);
  };

  const refreshProfile = async () => {
    await fetchUserData();
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        role,
        loading,
        signIn,
        signUp,
        signOut,
        refreshProfile,
        resendVerificationEmail,
        verifyEmail
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
