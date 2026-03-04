'use client';

import { createContext, useContext, useState, useEffect, useRef, ReactNode } from 'react';
import { User, UserRole, AuthContextType, ROLE_PERMISSIONS } from '../types/auth';
import { supabase } from '../lib/supabase';
import { useRouter } from 'next/navigation';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  // Track whether the initial session check is done
  const initialized = useRef(false);

  const loadUserProfile = async (email: string): Promise<User | null> => {
    try {
      const { data: publicUser, error } = await supabase
        .from('users')
        .select(`
          user_id,
          email,
          first_name,
          last_name,
          user_roles (
            role_name
          )
        `)
        .eq('email', email)
        .single();

      if (error) {
        console.error('loadUserProfile error:', error.message);
        return null;
      }

      if (publicUser) {
        const roleData: any = Array.isArray(publicUser.user_roles)
          ? publicUser.user_roles[0]
          : publicUser.user_roles;
        const roleName: UserRole = (roleData?.role_name as UserRole) || 'customer';
        const fetchedUser: User = {
          id: publicUser.user_id,
          email: publicUser.email,
          name: `${publicUser.first_name ?? ''} ${publicUser.last_name ?? ''}`.trim(),
          role: roleName,
        };
        setUser(fetchedUser);
        return fetchedUser;
      }

      console.warn('loadUserProfile: no public user found for', email);
      setUser(null);
      return null;
    } catch (err: any) {
      console.error('loadUserProfile exception:', err);
      return null;
    }
  };

  useEffect(() => {
    // Safety net: if onAuthStateChange never fires within 5 seconds,
    // stop showing the loading screen to avoid a permanent stuck state.
    const safetyTimer = setTimeout(() => {
      if (!initialized.current) {
        console.warn('AuthContext: onAuthStateChange did not fire within 5s — clearing loading state.');
        initialized.current = true;
        setIsLoading(false);
      }
    }, 5000);

    // onAuthStateChange fires once immediately with the current session,
    // which covers both the initial load AND subsequent logins/logouts.
    const { data: authListener } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (session?.user?.email) {
          await loadUserProfile(session.user.email);
        } else {
          setUser(null);
        }

        // Mark init complete after first event
        if (!initialized.current) {
          initialized.current = true;
          setIsLoading(false);
        }
      }
    );

    return () => {
      clearTimeout(safetyTimer);
      authListener.subscription.unsubscribe();
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const login = async (email: string, password: string): Promise<User | null> => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;

      // Directly load the profile after a successful sign-in.
      // onAuthStateChange will also fire but the duplicate setUser call is harmless.
      if (data.user?.email) {
        const profile = await loadUserProfile(data.user.email);
        return profile;
      }
      return null;
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  };

  const signUp = async (email: string, password: string, userData: any) => {
    try {
      const { error: authError } = await supabase.auth.signUp({ email, password });
      if (authError) throw authError;

      // Sign out immediately after auth signup to prevent onAuthStateChange
      // from trying to load the profile before we've inserted the public.users row.
      await supabase.auth.signOut();

      // Look up the 'customer' role_id
      let roleId: string | null = null;
      const { data: roles } = await supabase
        .from('user_roles')
        .select('role_id')
        .eq('role_name', 'customer')
        .limit(1);
      if (roles && roles.length > 0) {
        roleId = roles[0].role_id;
      }

      // Look up the 'customer_access' permission_id
      let permissionId: string | null = null;
      const { data: perms } = await supabase
        .from('permissions')
        .select('permission_id')
        .eq('permission_name', 'customer_access')
        .limit(1);
      if (perms && perms.length > 0) {
        permissionId = perms[0].permission_id;
      }

      // Insert into public.users with both role and permission
      const { error: insertError } = await supabase.from('users').insert([{
        email,
        first_name: userData.firstName,
        last_name: userData.lastName,
        phone_number: userData.phone,
        role_id: roleId,
        permission_id: permissionId,
      }]);

      if (insertError) {
        console.error('Failed to create public user profile:', insertError);
        throw insertError;
      }
      // Return here — caller should call login() or redirect to /login
    } catch (error) {
      throw error;
    }
  };

  const logout = async () => {
    setIsLoading(true);
    try {
      await supabase.auth.signOut();
      setUser(null);
      router.push('/login');
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const hasRole = (roles: UserRole[]): boolean => {
    if (!user) return false;
    return roles.includes(user.role);
  };

  const hasAccess = (module: string): boolean => {
    if (!user) return false;
    return (ROLE_PERMISSIONS[user.role] || []).includes(module);
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, login, signUp, logout, hasRole, hasAccess }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
