'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  KeyRound,
  Lock,
  LogOut,
  Mail,
  Phone,
  Search,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CountryFlag } from '@/components/ui/country-flag';
import { ALL_COUNTRIES } from '@/lib/countries';

interface SessionUser {
  id: string;
  email: string | null;
  phone: string | null;
  countryIso: string;
  dialCode: string;
  name: string;
  role: 'farmer' | 'fpo' | 'buyer' | 'investor';
  district: string;
  channel: 'email' | 'phone' | 'oauth';
  provider: string;
  encryption?: string;
}

interface ProviderStatus {
  emailOtpEnabled: boolean;
  phoneSmsEnabled: boolean;
  smsProvider: string | null;
  oauth?: {
    google: boolean;
    github: boolean;
  };
  encryption?: string;
  projectRef: string;
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 shrink-0" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.4h6.5c-.3 1.5-1.1 2.8-2.4 3.6v3h3.9c2.3-2.1 3.5-5.2 3.5-8.7z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.2 0 6-1.1 8-3l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.1 0-5.8-2.1-6.8-5H1.2v3.1C3.2 21.3 7.3 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.2 14.2c-.2-.7-.4-1.5-.4-2.2s.1-1.5.4-2.2V6.7H1.2C.4 8.3 0 10.1 0 12s.4 3.7 1.2 5.3l4-3.1z"
      />
      <path
        fill="#EA4335"
        d="M12 4.8c1.8 0 3.4.6 4.6 1.8l3.5-3.5C17.9 1.2 15.2 0 12 0 7.3 0 3.2 2.7 1.2 6.7l4 3.1c1-2.9 3.7-5 6.8-5z"
      />
    </svg>
  );
}

function GithubIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 shrink-0 fill-current" aria-hidden="true">
      <path d="M12 .5C5.6.5.5 5.7.5 12c0 5.1 3.3 9.4 7.9 10.9.6.1.8-.3.8-.6v-2c-3.2.7-3.9-1.5-3.9-1.5-.5-1.3-1.3-1.7-1.3-1.7-1.1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1.1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.8-1.6-2.6-.3-5.3-1.3-5.3-5.7 0-1.3.5-2.3 1.2-3.1-.1-.3-.5-1.5.1-3.1 0 0 1-.3 3.2 1.2.9-.3 1.9-.4 2.9-.4 1 0 2 .1 2.9.4 2.2-1.5 3.2-1.2 3.2-1.2.6 1.6.2 2.8.1 3.1.8.8 1.2 1.8 1.2 3.1 0 4.4-2.7 5.4-5.3 5.7.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6 4.6-1.5 7.9-5.8 7.9-10.9C23.5 5.7 18.4.5 12 .5z" />
    </svg>
  );
}

export default function AuthSessionPill() {
  const [open, setOpen] = useState(false);
  const [user, setUser] = useState<SessionUser | null>(null);
  const [providers, setProviders] = useState<ProviderStatus>({
    emailOtpEnabled: true,
    phoneSmsEnabled: false,
    smsProvider: null,
    oauth: { google: false, github: false },
    encryption: 'AES-256-GCM+HKDF-SHA256',
    projectRef: 'etubeaexgiirbszlngbo',
  });

  const [channel, setChannel] = useState<'email' | 'phone'>('email');
  const [step, setStep] = useState<'input' | 'verify'>('input');
  const [role, setRole] = useState<SessionUser['role']>('farmer');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [countryIso, setCountryIso] = useState('IN');
  const [countryQuery, setCountryQuery] = useState('');
  const [showCountryPicker, setShowCountryPicker] = useState(false);
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');

  const [busy, setBusy] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const selectedCountry = useMemo(
    () => ALL_COUNTRIES.find((c) => c.iso === countryIso) || ALL_COUNTRIES[0],
    [countryIso]
  );

  const filteredCountries = useMemo(() => {
    const q = countryQuery.trim().toLowerCase();
    if (!q) return ALL_COUNTRIES;
    return ALL_COUNTRIES.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.iso.toLowerCase().includes(q) ||
        c.dial.includes(q)
    );
  }, [countryQuery]);

  useEffect(() => {
    let active = true;
    fetch('/api/auth/session', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!active || !d) return;
        if (d.providers) setProviders(d.providers);
        if (d.authenticated && d.user) setUser(d.user);
      })
      .catch(() => {});

    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      const notice = url.searchParams.get('auth_notice');
      if (notice) {
        setErr(notice);
        setOpen(true);
        url.searchParams.delete('auth_notice');
        window.history.replaceState({}, '', url.pathname + url.search + url.hash);
      }
    }

    return () => {
      active = false;
    };
  }, []);

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErr(null);
    setStatusMsg(null);
    try {
      const res = await fetch('/api/auth/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'send_otp',
          channel,
          email,
          dialCode: selectedCountry.dial,
          countryIso: selectedCountry.iso,
          phone,
          name,
          role,
        }),
      });
      const j = await res.json();
      if (!res.ok) {
        setErr(j.error || 'Could not send OTP via Supabase Auth');
      } else {
        setStatusMsg(j.message || 'OTP sent via Supabase Auth.');
        setStep('verify');
      }
    } catch {
      setErr('Network error while contacting Supabase Auth.');
    } finally {
      setBusy(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErr(null);
    try {
      const res = await fetch('/api/auth/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'verify_otp',
          channel,
          email,
          dialCode: selectedCountry.dial,
          countryIso: selectedCountry.iso,
          phone,
          name,
          role,
          otp,
        }),
      });
      const j = await res.json();
      if (!res.ok) {
        setErr(j.error || 'OTP verification failed');
      } else if (j.user) {
        setUser(j.user);
        setOtp('');
        setStep('input');
        setStatusMsg(null);
        setOpen(false);
      }
    } catch {
      setErr('Unable to verify Supabase OTP session.');
    } finally {
      setBusy(false);
    }
  };

  const handleOAuthStart = (provider: 'google' | 'github') => {
    const nextPath = typeof window !== 'undefined' ? `${window.location.pathname}${window.location.search}` : '/';
    const qs = new URLSearchParams({
      provider,
      role,
      country_iso: selectedCountry.iso,
      dial_code: selectedCountry.dial,
      next: nextPath,
    });
    window.location.href = `/api/auth/oauth?${qs.toString()}`;
  };

  const handleRoleSwitch = async (nextRole: SessionUser['role']) => {
    if (!user) return;
    setBusy(true);
    try {
      const res = await fetch('/api/auth/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'update_profile', role: nextRole }),
      });
      const j = await res.json();
      if (res.ok && j.user) setUser(j.user);
    } finally {
      setBusy(false);
    }
  };

  const handleSignOut = async () => {
    await fetch('/api/auth/session', { method: 'DELETE' }).catch(() => {});
    setUser(null);
    setStep('input');
    setStatusMsg(null);
    setErr(null);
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
          {user ? (
            <CountryFlag iso={user.countryIso} className="h-3 w-4" />
          ) : (
            <UserCheck className="h-3.5 w-3.5 text-emerald-700" />
          )}
          <span className="max-w-[125px] truncate">
            {user ? `${user.role.toUpperCase()} · ${(user.email || user.phone || '').slice(0, 12)}` : 'Sign In / OTP'}
          </span>
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 bg-white p-4 shadow-xl">
        {user ? (
          <div className="space-y-3 text-xs">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 font-bold text-[#0A3B1E]">
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
                <span>Supabase Auth Verified</span>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded bg-emerald-50 px-1.5 py-0.5 font-mono text-[10px] font-bold text-emerald-800">
                <CountryFlag iso={user.countryIso} className="h-3 w-4" />
                {user.countryIso}
              </span>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-1">
              <div className="font-bold text-slate-900">{user.name}</div>
              <div className="font-mono text-[11px] text-slate-600 truncate">
                {user.email || user.phone}
              </div>
              <div className="font-mono text-[10px] text-slate-500">
                UID: {user.id.slice(0, 8)}...{user.id.slice(-4)} · {user.provider}
              </div>
              <div className="inline-flex items-center gap-1 font-mono text-[10px] text-emerald-800">
                <Lock className="h-2.5 w-2.5" />
                {user.encryption || 'AES-256-GCM+HKDF-SHA256'}
              </div>
            </div>

            <div>
              <label htmlFor="sb-active-role" className="mb-1 block font-mono text-[10px] uppercase text-slate-500">
                Active Stakeholder Role (Synced to Postgres)
              </label>
              <select
                id="sb-active-role"
                disabled={busy}
                value={user.role}
                onChange={(e) => void handleRoleSwitch(e.target.value as SessionUser['role'])}
                className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium"
              >
                <option value="farmer">Smallholder Farmer</option>
                <option value="fpo">FPO Board / Manager</option>
                <option value="buyer">B2B / Export Buyer</option>
                <option value="investor">Institutional Investor</option>
              </select>
            </div>

            <button
              type="button"
              onClick={() => void handleSignOut()}
              className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out Session
            </button>
          </div>
        ) : (
          <div className="space-y-3 text-xs">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="font-bold text-slate-900">Global Supabase Auth &amp; OAuth</div>
                <div className="text-[10px] text-slate-500">
                  <code className="font-mono">RICE-Bharat-OS</code> · {ALL_COUNTRIES.length} Countries
                </div>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 font-mono text-[9px] font-bold text-emerald-800">
                <Lock className="h-2.5 w-2.5" />
                AES-256-GCM
              </span>
            </div>

            {/* Channel Switcher: Email OTP vs Global Phone SMS OTP */}
            <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => {
                  setChannel('email');
                  setStep('input');
                  setErr(null);
                  setStatusMsg(null);
                }}
                className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg py-1.5 text-[11px] font-bold transition ${
                  channel === 'email' ? 'bg-white text-[#0A3B1E] shadow-2xs' : 'text-slate-600'
                }`}
              >
                <Mail className="h-3 w-3" />
                <span>Email OTP</span>
                <span className="rounded bg-emerald-100 px-1 text-[9px] text-emerald-800">
                  {providers.emailOtpEnabled ? 'Live' : 'Off'}
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setChannel('phone');
                  setStep('input');
                  setErr(null);
                  setStatusMsg(null);
                }}
                className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg py-1.5 text-[11px] font-bold transition ${
                  channel === 'phone' ? 'bg-white text-[#0A3B1E] shadow-2xs' : 'text-slate-600'
                }`}
              >
                <Phone className="h-3 w-3" />
                <span>Phone OTP</span>
                <span
                  className={`rounded px-1 text-[9px] ${
                    providers.phoneSmsEnabled ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {providers.phoneSmsEnabled ? 'Live' : 'SMS Key'}
                </span>
              </button>
            </div>

            {step === 'input' ? (
              <form onSubmit={handleSendOtp} className="space-y-2.5">
                <select
                  aria-label="Account Role"
                  value={role}
                  onChange={(e) => setRole(e.target.value as SessionUser['role'])}
                  className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium"
                >
                  <option value="farmer">Smallholder Farmer</option>
                  <option value="fpo">FPO Board / Manager</option>
                  <option value="buyer">B2B / Export Off-Taker</option>
                  <option value="investor">Institutional Investor</option>
                </select>

                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Full Name (optional)"
                  className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
                />

                {/* Searchable All-Country Picker with Full-Color Bundled 4x3 SVG Flags */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setShowCountryPicker((v) => !v)}
                    className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-left text-xs font-medium text-slate-800 hover:border-slate-300"
                  >
                    <span className="inline-flex min-w-0 items-center gap-2">
                      <CountryFlag iso={selectedCountry.iso} name={selectedCountry.name} className="h-3.5 w-5" />
                      <span className="truncate">
                        {selectedCountry.name} ({selectedCountry.dial})
                      </span>
                    </span>
                    <span className="shrink-0 font-mono text-[10px] text-slate-500">All {ALL_COUNTRIES.length} ▾</span>
                  </button>

                  {showCountryPicker && (
                    <div className="mt-1 rounded-xl border border-slate-200 bg-white p-2 shadow-lg">
                      <div className="flex items-center gap-1.5 rounded-lg border border-slate-200 px-2 py-1">
                        <Search className="h-3 w-3 text-slate-400" />
                        <input
                          type="text"
                          value={countryQuery}
                          onChange={(e) => setCountryQuery(e.target.value)}
                          placeholder="Search country, ISO or +dial..."
                          className="w-full bg-transparent text-[11px] focus:outline-none"
                        />
                      </div>
                      <div className="mt-1.5 max-h-40 overflow-y-auto space-y-0.5">
                        {filteredCountries.map((c) => (
                          <button
                            key={c.iso}
                            type="button"
                            onClick={() => {
                              setCountryIso(c.iso);
                              setShowCountryPicker(false);
                              setCountryQuery('');
                            }}
                            className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-md px-2 py-1 text-left text-[11px] ${
                              c.iso === countryIso
                                ? 'bg-emerald-50 font-bold text-[#0A3B1E]'
                                : 'text-slate-700 hover:bg-slate-50'
                            }`}
                          >
                            <span className="inline-flex min-w-0 items-center gap-2">
                              <CountryFlag iso={c.iso} name={c.name} className="h-3 w-4" />
                              <span className="truncate">{c.name}</span>
                            </span>
                            <span className="shrink-0 font-mono text-[10px] text-slate-500">{c.dial}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {channel === 'email' ? (
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="founder@organization.com"
                    className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 font-mono text-xs"
                  />
                ) : (
                  <div className="flex gap-1.5">
                    <div className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2 font-mono text-xs font-semibold text-slate-700">
                      <CountryFlag iso={selectedCountry.iso} name={selectedCountry.name} className="h-3 w-4" />
                      <span>{selectedCountry.dial}</span>
                    </div>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="Mobile number (local digits)"
                      className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 font-mono text-xs"
                    />
                  </div>
                )}

                {err && <div className="rounded-lg border border-rose-200 bg-rose-50 p-2 text-[11px] text-rose-700">{err}</div>}

                <button
                  type="submit"
                  disabled={busy}
                  className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[#0A3B1E] py-2 text-xs font-bold text-white hover:bg-[#082d17] disabled:opacity-60"
                >
                  <KeyRound className="h-3.5 w-3.5" />
                  <span>{busy ? 'Sending Supabase OTP...' : `Send ${channel === 'email' ? 'Email' : 'SMS'} OTP`}</span>
                </button>

                {/* OAuth 2.0 + PKCE S256 */}
                <div className="pt-1">
                  <div className="mb-2 flex items-center gap-2 text-[10px] font-medium uppercase tracking-wider text-slate-400">
                    <span className="h-px flex-1 bg-slate-200" />
                    <span>Or OAuth 2.0 PKCE</span>
                    <span className="h-px flex-1 bg-slate-200" />
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleOAuthStart('google')}
                      className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-[11px] font-semibold text-slate-800 hover:bg-slate-50"
                    >
                      <GoogleIcon />
                      <span>Google</span>
                      <span
                        className={`rounded px-1 text-[9px] ${
                          providers.oauth?.google ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {providers.oauth?.google ? 'Live' : 'Key'}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleOAuthStart('github')}
                      className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-[11px] font-semibold text-slate-800 hover:bg-slate-50"
                    >
                      <GithubIcon />
                      <span>GitHub</span>
                      <span
                        className={`rounded px-1 text-[9px] ${
                          providers.oauth?.github ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {providers.oauth?.github ? 'Live' : 'Key'}
                      </span>
                    </button>
                  </div>
                </div>
              </form>
            ) : (
              <form onSubmit={handleVerifyOtp} className="space-y-2.5">
                {statusMsg && (
                  <div className="flex items-start gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 p-2 text-[11px] text-emerald-900">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-700" />
                    <span>{statusMsg}</span>
                  </div>
                )}
                <input
                  type="text"
                  required
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  placeholder="Enter 6-digit OTP from Supabase"
                  className="w-full rounded-lg border border-slate-200 px-2.5 py-2 text-center font-mono text-sm tracking-widest"
                />
                {err && <div className="rounded-lg border border-rose-200 bg-rose-50 p-2 text-[11px] text-rose-700">{err}</div>}
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setStep('input');
                      setErr(null);
                    }}
                    className="w-1/3 cursor-pointer rounded-lg border border-slate-200 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    disabled={busy}
                    className="w-2/3 cursor-pointer rounded-lg bg-[#0A3B1E] py-2 text-xs font-bold text-white hover:bg-[#082d17] disabled:opacity-60"
                  >
                    {busy ? 'Verifying...' : 'Verify OTP & Sign In'}
                  </button>
                </div>
              </form>
            )}
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
}
