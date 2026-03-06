'use client';

import { createContext, useContext, useState, useEffect, useRef, useCallback, ReactNode } from 'react';
import { User, UserRole, AuthContextType, AuthStateContextType, AuthActionsContextType, ROLE_PERMISSIONS } from '../types/auth';
import { supabase } from '../lib/supabase';
import { useRouter } from 'next/navigation';

const AuthStateContext = createContext<AuthStateContextType | undefined>(undefined);
const AuthActionsContext = createContext<AuthActionsContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  // Track whether the initial session check is done
  const initialized = useRef(false);

  const loadUserProfile = useCallback(async (email: string, authUid?: string, authUserMeta?: { full_name?: string }): Promise<User | null> => {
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

      if (error && error.code !== 'PGRST116') {
        // PGRST116 = "no rows returned" — we handle that below (OAuth auto-create)
        console.error('loadUserProfile error:', error.message);
        return null;
      }

      if (publicUser) {
        const roleData = Array.isArray(publicUser.user_roles)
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

      // No public.users row — auto-create for OAuth users
      if (authUserMeta) {
        const nameParts = (authUserMeta.full_name ?? '').split(' ');
        const firstName = nameParts[0] || '';
        const lastName = nameParts.slice(1).join(' ') || '';

        // Look up customer role & permission IDs
        let roleId: string | null = null;
        const { data: roles } = await supabase
          .from('user_roles')
          .select('role_id')
          .eq('role_name', 'customer')
          .limit(1);
        if (roles && roles.length > 0) roleId = roles[0].role_id;

        let permissionId: string | null = null;
        const { data: perms } = await supabase
          .from('permissions')
          .select('permission_id')
          .eq('permission_name', 'customer_access')
          .limit(1);
        if (perms && perms.length > 0) permissionId = perms[0].permission_id;

        const { error: insertErr } = await supabase.from('users').insert([{
          user_id: authUid,
          email,
          first_name: firstName,
          last_name: lastName,
          role_id: roleId,
          permission_id: permissionId,
        }]);

        if (!insertErr) {
          // Reload the freshly created profile
          return loadUserProfile(email, authUid);
        }
        console.error('Auto-create public user failed:', insertErr.message);
      }

      console.warn('loadUserProfile: no public user found for', email);
      setUser(null);
      return null;
    } catch (err) {
      console.error('loadUserProfile exception:', err);
      return null;
    }
  }, []);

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
          const meta = session.user.user_metadata as { full_name?: string } | undefined;
          await loadUserProfile(session.user.email, session.user.id, meta);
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
  }, [loadUserProfile]);

  const login = useCallback(async (email: string, password: string): Promise<User | null> => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;

      // Directly load the profile after a successful sign-in.
      // onAuthStateChange will also fire but the duplicate setUser call is harmless.
      if (data.user?.email) {
        const profile = await loadUserProfile(data.user.email, data.user.id);
        return profile;
      }
      return null;
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  }, [loadUserProfile]);

  const signUp = useCallback(async (email: string, password: string, userData: Record<string, string>) => {
    // Step 1: Look up role and permission IDs BEFORE creating the auth user,
    // so we still have an authenticated session (or at least avoid the RLS issue
    // where signOut() blocks unauthenticated reads on these tables).
    let roleId: string | null = null;
    const { data: roles } = await supabase
      .from('user_roles')
      .select('role_id')
      .eq('role_name', 'customer')
      .limit(1);
    if (roles && roles.length > 0) {
      roleId = roles[0].role_id;
    }

    let permissionId: string | null = null;
    const { data: perms } = await supabase
      .from('permissions')
      .select('permission_id')
      .eq('permission_name', 'customer_access')
      .limit(1);
    if (perms && perms.length > 0) {
      permissionId = perms[0].permission_id;
    }

    // Step 2: Create the auth user
    const { data: signUpData, error: authError } = await supabase.auth.signUp({ email, password });
    if (authError) throw authError;

    // Sign out immediately to prevent onAuthStateChange from trying to load
    // the profile before we've inserted the public.users row.
    await supabase.auth.signOut();

    // Step 3: Insert the public.users row (user_id must match auth.uid() for RLS)
    const { error: insertError } = await supabase.from('users').insert([{
      user_id: signUpData.user!.id,
      email,
      first_name: userData.firstName,
      last_name: userData.lastName,
      phone_number: userData.phone,
      role_id: roleId,
      permission_id: permissionId,
    }]);

    if (insertError) {
      // Clean up the orphaned auth user so the email can be used to sign up again.
      // Uses Supabase Edge Function `delete-user` which calls admin.auth.deleteUser().
      if (signUpData.user?.id) {
        try {
          await supabase.functions.invoke('delete-user', {
            body: { userId: signUpData.user.id },
          });
        } catch (cleanupErr) {
          console.error('Failed to clean up orphaned auth user:', cleanupErr);
          console.error(`ORPHANED AUTH USER: email=${email}, auth_id=${signUpData.user.id}. Manual cleanup required.`);
        }
      }
      throw new Error(
        'Account creation failed. Please try signing up again.'
      );
    }
    // Return here — caller should call login() or redirect to /login
  }, []);

  const logout = useCallback(async () => {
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
  }, [router]);

  const hasRole = useCallback((roles: UserRole[]): boolean => {
    if (!user) return false;
    return roles.includes(user.role);
  }, [user]);

  const hasAccess = useCallback((module: string): boolean => {
    if (!user) return false;
    return (ROLE_PERMISSIONS[user.role] || []).includes(module);
  }, [user]);

  return (
    <AuthStateContext.Provider value={{ user, isLoading }}>
      <AuthActionsContext.Provider value={{ login, signUp, logout, hasRole, hasAccess }}>
        {children}
      </AuthActionsContext.Provider>
    </AuthStateContext.Provider>
  );
}

export function useAuthState(): AuthStateContextType {
  const context = useContext(AuthStateContext);
  if (context === undefined) {
    throw new Error('useAuthState must be used within an AuthProvider');
  }
  return context;
}

export function useAuthActions(): AuthActionsContextType {
  const context = useContext(AuthActionsContext);
  if (context === undefined) {
    throw new Error('useAuthActions must be used within an AuthProvider');
  }
  return context;
}

// Backward-compatible combined hook
export function useAuth(): AuthContextType {
  return { ...useAuthState(), ...useAuthActions() };
}
