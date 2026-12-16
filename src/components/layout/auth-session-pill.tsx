'use client';

import React, { useEffect, useState } from 'react';
import { LogOut, ShieldCheck, UserCheck } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

interface SessionUser {
  phone: string;
  name: string;
  role: 'farmer' | 'fpo' | 'buyer' | 'investor';
  district: string;
}

export default function AuthSessionPill() {
  const [open, setOpen] = useState(false);
  const [user, setUser] = useState<SessionUser | null>(null);
  const [phone, setPhone] = useState('9030822369');
  const [name, setName] = useState('Ramesh Kumar');
  const [role, setRole] = useState<SessionUser['role']>('fpo');
  const [otp, setOtp] = useState('123456');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch('/api/auth/session')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (active && d?.authenticated && d?.user) {
          setUser(d.user);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErr(null);
    try {
      const res = await fetch('/api/auth/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, name, role, otp }),
      });
      const j = await res.json();
      if (!res.ok) {
        setErr(j.error || 'OTP check failed');
      } else if (j.user) {
        setUser(j.user);
        setOpen(false);
      }
    } catch {
      setErr('Unable to verify session');
    } finally {
      setBusy(false);
    }
  };

  const handleSignOut = async () => {
    await fetch('/api/auth/session', { method: 'DELETE' }).catch(() => {});
    setUser(null);
    setOpen(false);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          className={`inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 text-[11px] font-semibold transition ${
            user
              ? 'border-emerald-300 bg-emerald-50 text-[#0A3B1E]'
              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
          }`}
        >
          <UserCheck className="h-3.5 w-3.5 text-emerald-700" />
          <span className="max-w-[110px] truncate">{user ? `${user.role.toUpperCase()} · ${user.phone.slice(-4)}` : 'OTP Sign In'}</span>
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-72 bg-white p-4 shadow-xl">
        {user ? (
          <div className="space-y-3 text-xs">
            <div className="flex items-center gap-2 font-bold text-[#0A3B1E]">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              <span>Verified Role Session</span>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-1">
              <div className="font-bold text-slate-900">{user.name}</div>
              <div className="font-mono text-[11px] text-slate-600">Role: {user.role.toUpperCase()}</div>
              <div className="font-mono text-[11px] text-slate-600">{user.phone}</div>
            </div>
            <button
              type="button"
              onClick={() => void handleSignOut()}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out Session
            </button>
          </div>
        ) : (
          <form onSubmit={handleSignIn} className="space-y-2.5 text-xs">
            <div className="font-bold text-slate-900">Role-Scoped Phone OTP Sign In</div>
            <div className="text-[11px] text-slate-500">Demo Sandbox OTP: 123456</div>
            <select
              aria-label="Account Role"
              value={role}
              onChange={(e) => setRole(e.target.value as SessionUser['role'])}
              className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium"
            >
              <option value="farmer">Farmer Account</option>
              <option value="fpo">FPO Board / Manager</option>
              <option value="buyer">B2B Off-Taker / Processor</option>
              <option value="investor">Institutional Investor</option>
            </select>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Full Name"
              className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="10-digit mobile"
                className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-mono"
              />
              <input
                type="text"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                placeholder="OTP 123456"
                className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-mono"
              />
            </div>
            {err && <div className="text-[11px] text-rose-600">{err}</div>}
            <button
              type="submit"
              disabled={busy}
              className="w-full rounded-lg bg-[#0A3B1E] py-2 text-xs font-bold text-white hover:bg-[#082d17] disabled:opacity-60"
            >
              {busy ? 'Verifying...' : 'Verify OTP & Start Session'}
            </button>
          </form>
        )}
      </PopoverContent>
    </Popover>
  );
}
