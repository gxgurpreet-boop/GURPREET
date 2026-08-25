// src/context/AuthContext.tsx
import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { UserProfile } from '../types/user';
import { getCurrentUser, getCurrentProfile, loginUser, registerUser, logoutUser } from '../services/authService';
import { LoginInput, RegisterInput } from '../lib/validations';
import { updateProfile } from '../services/profileService';

interface AuthContextType {
  user: { id: string; email?: string } | null;
  profile: UserProfile | null;
  loading: boolean;
  isAuthenticated: boolean;
  isCreator: boolean;
  isAdmin: boolean;
  login: (input: LoginInput) => Promise<void>;
  register: (input: RegisterInput) => Promise<void>;
  logout: () => Promise<void>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  updateProfileState: (data: Partial<UserProfile>) => void;
  switchRole: (role: 'reader' | 'creator' | 'admin') => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<{ id: string; email?: string } | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const initAuth = async () => {
    try {
      setLoading(true);
      const currentUser = await getCurrentUser();
      if (currentUser) {
        setUser(currentUser);
        const userProfile = await getCurrentProfile(currentUser.id);
        setProfile(userProfile);
      } else {
        setUser(null);
        setProfile(null);
      }
    } catch (err) {
      console.error('Auth initialization error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    initAuth();
  }, []);

  const login = async (input: LoginInput) => {
    const res = await loginUser(input);
    if (res?.user) {
      setUser(res.user);
      const userProfile = await getCurrentProfile(res.user.id);
      setProfile(userProfile);
    }
  };

  const register = async (input: RegisterInput) => {
    const res: any = await registerUser(input);
    if (res?.user) {
      setUser(res.user);
      if (res.profile) {
        setProfile(res.profile);
      } else {
        const userProfile = await getCurrentProfile(res.user.id);
        setProfile(userProfile);
      }
    }
  };

  const logout = async () => {
    await logoutUser();
    setUser(null);
    setProfile(null);
  };

  const refreshProfile = async () => {
    if (user?.id) {
      const userProfile = await getCurrentProfile(user.id);
      setProfile(userProfile);
    }
  };

  const updateProfileState = (data: Partial<UserProfile>) => {
    setProfile((prev) => (prev ? { ...prev, ...data } : null));
  };

  const switchRole = async (role: 'reader' | 'creator' | 'admin') => {
    if (user?.id && profile) {
      await updateProfile(user.id, { role });
      setProfile({ ...profile, role });
    }
  };

  const isAuthenticated = Boolean(user && profile);
  const isCreator = profile?.role === 'creator' || profile?.role === 'admin';
  const isAdmin = profile?.role === 'admin';

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
        isAuthenticated,
        isCreator,
        isAdmin,
        login,
        register,
        logout,
        signOut: logout,
        refreshProfile,
        updateProfileState,
        switchRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
