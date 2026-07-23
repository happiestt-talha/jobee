'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Lock, KeyRound, ShieldAlert, ArrowRight } from 'lucide-react';
import { ThemeToggle } from '@/components/ThemeToggle';

export default function AccessLock({ children }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [inputCode, setInputCode] = useState('');
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(true);

  const requiredCode = process.env.NEXT_PUBLIC_DASHBOARD_ACCESS_CODE || '1234';

  useEffect(() => {
    // Check if authenticated in current browser session
    const authStatus = sessionStorage.getItem('jobee_access_authenticated');
    if (authStatus === 'true') {
      setIsAuthenticated(true);
    }
    setLoading(false);
  }, []);

  const handleUnlock = (e) => {
    e.preventDefault();
    if (inputCode.trim() === requiredCode) {
      sessionStorage.setItem('jobee_access_authenticated', 'true');
      setIsAuthenticated(true);
      setError(false);
    } else {
      setError(true);
    }
  };

  const handleLock = () => {
    sessionStorage.removeItem('jobee_access_authenticated');
    setIsAuthenticated(false);
    setInputCode('');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 flex items-center justify-center">
        <div className="animate-pulse text-zinc-500">Loading...</div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 flex flex-col items-center justify-center p-4 relative">
        <div className="absolute top-6 right-6">
          <ThemeToggle />
        </div>

        <div className="w-full max-w-md space-y-6 text-center">
          <div className="flex flex-col items-center space-y-2">
            <Image
              src="/icon.png"
              alt="Jobee Logo"
              width={64}
              height={64}
              className="h-16 w-16 rounded-2xl shadow-xl border border-zinc-200 dark:border-zinc-800 object-cover"
              priority
            />
            <h2 className="text-2xl font-bold text-zinc-900 dark:text-white mt-2">
              Protected Access
            </h2>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              Enter your access code sir!!!!
            </p>
          </div>

          <Card className="border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 shadow-xl p-2">
            <CardContent className="pt-6">
              <form onSubmit={handleUnlock} className="space-y-4">
                <div className="relative">
                  <KeyRound className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
                  <Input
                    type="password"
                    placeholder="Enter access code..."
                    value={inputCode}
                    onChange={(e) => {
                      setInputCode(e.target.value);
                      setError(false);
                    }}
                    className="pl-10 h-11 text-center tracking-widest text-lg"
                    autoFocus
                  />
                </div>

                {error && (
                  <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-xs flex items-center justify-center gap-2">
                    <ShieldAlert className="h-4 w-4 shrink-0" />
                    <span>Incorrect access code. <br /><span className="text-2xl font-bold">BHAG LAUDE</span></span>
                  </div>
                )}

                <Button
                  type="submit"
                  className="w-full h-11 bg-blue-600 hover:bg-blue-500 text-white font-semibold gap-2 shadow-lg shadow-blue-600/20 rounded-xl"
                >
                  Unlock Dashboard <ArrowRight className="h-4 w-4" />
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <>
      {typeof children === 'function' ? children({ handleLock }) : children}
    </>
  );
}
