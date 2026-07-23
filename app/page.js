'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ThemeToggle } from '@/components/ThemeToggle';

export default function Home() {
  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 flex flex-col items-center justify-center p-6 relative overflow-hidden transition-colors duration-200">
      {/* Top right Theme Toggle */}
      <div className="absolute top-6 right-6 z-20">
        <ThemeToggle />
      </div>

      {/* Background Glow */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-blue-600/15 blur-[120px] rounded-full pointer-events-none" />

      <div className="max-w-2xl text-center space-y-6 relative z-10 flex flex-col items-center">
        {/* App Logo */}
        <Image
          src="/icon.png"
          alt="Jobee Logo"
          width={64}
          height={64}
          className="h-16 w-16 rounded-2xl shadow-xl border border-zinc-200 dark:border-zinc-800 object-cover"
          priority
        />

        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-600 dark:text-blue-400 text-xs font-semibold">
          <Sparkles className="h-3.5 w-3.5" /> LinkedIn Job Scrape Intelligence
        </div>

        <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-zinc-900 dark:text-white leading-tight">
          Jobee Listings & Analytics Dashboard
        </h1>

        <p className="text-base text-zinc-600 dark:text-zinc-400 max-w-xl mx-auto">
          Explore real-time LinkedIn job postings, track applicant numbers, filter by seniority or location, and apply directly.
        </p>

        <div className="flex items-center justify-center pt-4">
          <Link href="/dashboard">
            <Button className="bg-blue-600 hover:bg-blue-500 text-white h-12 px-8 rounded-xl font-semibold text-base gap-2.5 shadow-lg shadow-blue-600/25">
              Launch Protected Dashboard <ArrowRight className="h-5 w-5" />
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
