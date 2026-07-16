"use client";
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '../lib/supabase';
import { CreditCard, LogOut, LayoutDashboard, User } from 'lucide-react';
import Link from 'next/link';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [userEmail, setUserEmail] = useState<string | null>(null);

  useEffect(() => {
    const checkUser = async () => {
      const res: any = await supabase.auth.getUser();
      const user = res?.data?.user;
      if (!user) {
        router.push('/login');
      } else {
        setUserEmail(user.email || 'User');
      }
    };
    checkUser();
  }, [router]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/login');
  };

  return (
    <div className="flex h-screen bg-slate-100">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 text-white flex flex-col justify-between p-6">
        <div className="space-y-8">
          <div className="flex items-center gap-2 text-xl font-bold tracking-wide">
            <CreditCard className="text-blue-400" />
            <span>CardCraft</span>
          </div>
          <nav className="space-y-4">
            <Link href="/dashboard" className="flex items-center gap-3 px-4 py-2.5 rounded-lg bg-slate-800 text-blue-400 font-medium transition-all">
              <LayoutDashboard size={18} />
              Dashboard
            </Link>
          </nav>
        </div>

        <button onClick={handleLogout} className="flex items-center gap-3 px-4 py-2.5 rounded-lg hover:bg-red-500/10 text-red-400 transition-all text-left cursor-pointer">
          <LogOut size={18} />
          Logout
        </button>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Navbar */}
        <header className="h-16 bg-white border-b border-slate-200 px-8 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-700">Digital Business Card Management</h2>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold">
              <User size={16} />
            </div>
            <span className="text-sm font-medium text-slate-600">{userEmail}</span>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
