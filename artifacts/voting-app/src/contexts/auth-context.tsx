import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { useGetAuthMe, useLogoutAdmin } from "@workspace/api-client-react";

interface AdminUser {
  id: number;
  username: string;
  email: string;
  createdAt: Date;
}

interface AuthContextValue {
  admin: AdminUser | null;
  isLoading: boolean;
  refetch: () => void;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { data, isLoading, refetch } = useGetAuthMe({
    query: {
      retry: false,
      staleTime: 5 * 60 * 1000,
    },
  });

  const logoutMutation = useLogoutAdmin();

  const logout = useCallback(async () => {
    await logoutMutation.mutateAsync();
    refetch();
  }, [logoutMutation, refetch]);

  const admin: AdminUser | null = data
    ? {
        id: data.id,
        username: data.username,
        email: data.email,
        createdAt: data.createdAt,
      }
    : null;

  return (
    <AuthContext.Provider value={{ admin, isLoading, refetch, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
