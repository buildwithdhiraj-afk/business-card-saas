"use client";
import React, { useState } from 'react';
import { supabase } from '../../lib/supabase';
import { useRouter } from 'next/navigation';

export default function AuthPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isRegistering) {
      const { error } = await supabase.auth.signUp({ email, password });
      if (!error) {
        // try to confirm/get user and redirect
        const res = await supabase.auth.getUser();
        if (res && res.data && (res.data as any).user) {
          router.push('/dashboard');
        } else {
          alert("Registration successful! You can now sign in.");
          setIsRegistering(false);
        }
      } else alert(error.message);
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (!error) router.push('/dashboard');
      else {
        // If credentials invalid, attempt to auto-register the user (demo convenience)
        if (error && /invalid|not found/i.test(error.message || '')) {
          const { error: regErr } = await supabase.auth.signUp({ email, password });
          if (!regErr) {
            const res = await supabase.auth.getUser();
            if (res && res.data && (res.data as any).user) router.push('/dashboard');
            else alert('Registered. Please sign in.');
            return;
          }
        }
        alert(error.message);
      }
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100">
      <form onSubmit={handleAuth} className="bg-white p-8 rounded-2xl shadow-md max-w-md w-full space-y-6">
        <h2 className="text-2xl font-bold text-center text-slate-800">
          {isRegistering ? "Create Account" : "Sign In to Dashboard"}
        </h2>
        <div className="space-y-4">
          <input type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} required className="w-full p-2.5 border rounded-lg outline-none" />
          <input type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} required className="w-full p-2.5 border rounded-lg outline-none" />
        </div>
        <button type="submit" className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors cursor-pointer">
          {isRegistering ? "Register" : "Log In"}
        </button>
        <p className="text-center text-sm text-slate-500 mt-4 cursor-pointer hover:underline" onClick={() => setIsRegistering(!isRegistering)}>
          {isRegistering ? "Already have an account? Sign In" : "Need an account? Register"}
        </p>
      </form>
    </div>
  );
}