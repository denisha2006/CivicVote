import React from "react";
import { Link, useLocation } from "wouter";
import { Building2, List, PlusCircle, LogOut, User } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/auth-context";

export function AdminLayout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { admin, logout } = useAuth();

  const navItems = [
    { href: "/admin", label: "Dashboard", icon: List },
    { href: "/admin/polls/new", label: "Create Poll", icon: PlusCircle },
  ];

  const handleLogout = async () => {
    await logout();
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
      <aside className="w-full md:w-64 bg-primary text-primary-foreground flex-shrink-0 flex flex-col shadow-xl z-10">
        <div className="p-6 flex items-center gap-3 border-b border-white/10">
          <Building2 className="w-8 h-8 text-accent" />
          <h1 className="font-serif font-bold text-xl tracking-tight">CivicVote Admin</h1>
        </div>

        {/* Logged-in user */}
        {admin && (
          <div className="px-5 py-4 border-b border-white/10 flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center shrink-0">
              <User className="w-5 h-5 text-white/80" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-white truncate">{admin.username}</p>
              <p className="text-xs text-white/50 truncate">{admin.email}</p>
            </div>
          </div>
        )}

        <nav className="flex-1 p-4 space-y-1">
          {navItems.map((item) => {
            const isActive = location === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-md transition-colors font-medium text-sm",
                  isActive
                    ? "bg-white/10 text-white"
                    : "text-slate-300 hover:bg-white/5 hover:text-white"
                )}
              >
                <item.icon className="w-5 h-5" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-1">
          <Link
            href="/"
            className="flex items-center gap-3 px-4 py-3 text-slate-300 hover:text-white hover:bg-white/5 rounded-md transition-colors text-sm font-medium"
          >
            <LogOut className="w-5 h-5" />
            Voter Portal
          </Link>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 text-slate-300 hover:text-red-300 hover:bg-red-500/10 rounded-md transition-colors text-sm font-medium"
          >
            <LogOut className="w-5 h-5" />
            Sign Out
          </button>
        </div>
      </aside>

      <main className="flex-1 p-6 md:p-10 overflow-y-auto">
        <div className="max-w-6xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
