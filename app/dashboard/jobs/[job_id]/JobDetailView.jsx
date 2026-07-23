'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { supabase } from '@/lib/supabase';
import AccessLock from '@/components/AccessLock';
import { ThemeToggle } from '@/components/ThemeToggle';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { TruncatedText } from '@/components/ui/tooltip';
import JobDetailLoading from './loading';
import {
  ArrowLeft,
  Building2,
  Globe,
  MapPin,
  Users,
  Briefcase,
  ExternalLink,
  Calendar,
  Sparkles,
  FileQuestion,
  Lock,
  DollarSign,
  Share2,
  CheckCircle2,
} from 'lucide-react';
import {
  formatRelativeTime,
  formatDate,
  formatDescription,
  parseBenefits,
  getEmploymentBadgeStyle,
} from '@/lib/utils';

export default function JobDetailView({ jobId }) {
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    async function fetchJobDetail() {
      if (!jobId) return;
      setLoading(true);
      setError(null);

      try {
        const { data, fetchError } = await supabase
          .from('jobs')
          .select('*')
          .eq('job_id', jobId)
          .single();

        if (fetchError) throw fetchError;
        setJob(data);
      } catch (err) {
        console.error('Error fetching job detail:', err.message);
        setError(err.message);
        setJob(null);
      } finally {
        setLoading(false);
      }
    }

    fetchJobDetail();
  }, [jobId]);

  const getCompanyInitial = (name) => {
    if (!name) return 'C';
    return name.charAt(0).toUpperCase();
  };

  const handleApply = () => {
    if (!job) return;
    const targetUrl = job.apply_url || job.link;
    if (targetUrl) {
      window.open(targetUrl, '_blank', 'noopener,noreferrer');
    }
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <AccessLock>
      {({ handleLock }) => (
        <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 pb-16 transition-colors duration-200">
          {/* Top Sticky Header */}
          <div className="sticky top-0 z-30 bg-white/80 dark:bg-zinc-950/80 backdrop-blur-md border-b border-zinc-200 dark:border-zinc-800/80 px-4 sm:px-8 py-3">
            <div className="max-w-7xl mx-auto flex items-center justify-between">
              <Link href="/dashboard">
                <Button
                  variant="ghost"
                  size="sm"
                  className="gap-2 text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white"
                >
                  <ArrowLeft className="h-4 w-4" /> Back to Dashboard
                </Button>
              </Link>

              <div className="flex items-center gap-2.5">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleCopyLink}
                  className="gap-1.5 border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs text-zinc-700 dark:text-zinc-300"
                >
                  {copied ? <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" /> : <Share2 className="h-3.5 w-3.5" />}
                  {copied ? 'Copied Link' : 'Share'}
                </Button>
                <ThemeToggle />
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleLock}
                  className="gap-1.5 border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs text-zinc-700 dark:text-zinc-300"
                  title="Lock Session"
                >
                  <Lock className="h-3.5 w-3.5 text-zinc-500" /> Lock
                </Button>
              </div>
            </div>
          </div>

          {/* Main Layout Container */}
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
            {loading ? (
              <JobDetailLoading />
            ) : error || !job ? (
              /* Job Not Found State */
              <div className="flex flex-col items-center justify-center p-12 text-center bg-white dark:bg-zinc-900/40 rounded-2xl border border-zinc-200 dark:border-zinc-800 space-y-4 max-w-lg mx-auto my-16 shadow-sm">
                <div className="p-4 rounded-full bg-zinc-100 dark:bg-zinc-900 text-zinc-500 border border-zinc-200 dark:border-zinc-800">
                  <FileQuestion className="h-10 w-10 text-zinc-400" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-xl font-bold text-zinc-900 dark:text-white">Job Listing Not Found</h3>
                  <p className="text-sm text-zinc-500 dark:text-zinc-400">
                    The requested job ID (<code className="bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded text-xs">{jobId}</code>) could not be found.
                  </p>
                </div>
                <Link href="/dashboard">
                  <Button className="bg-blue-600 hover:bg-blue-500 text-white gap-2">
                    <ArrowLeft className="h-4 w-4" /> Return to Dashboard
                  </Button>
                </Link>
              </div>
            ) : (
              /* Spacious 2-Column Dashboard Layout */
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                
                {/* Left Column (Main Content - 8 Cols) */}
                <div className="lg:col-span-8 space-y-6">
                  
                  {/* Hero Job Banner */}
                  <div className="bg-white dark:bg-zinc-900/60 p-6 sm:p-8 rounded-2xl border border-zinc-200 dark:border-zinc-800/80 shadow-sm space-y-5">
                    <div className="flex items-start gap-4">
                      <Avatar className="h-16 w-16 sm:h-20 sm:w-20 rounded-2xl border border-zinc-200 dark:border-zinc-800 shrink-0 shadow-md">
                        {job.company_logo && (
                          <AvatarImage src={job.company_logo} alt={job.company_name} />
                        )}
                        <AvatarFallback className="text-2xl font-black">
                          {getCompanyInitial(job.company_name)}
                        </AvatarFallback>
                      </Avatar>

                      <div className="space-y-1.5 flex-1 min-w-0">
                        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-zinc-900 dark:text-white tracking-tight leading-tight">
                          <TruncatedText text={job.title}>
                            {job.title || 'Untitled Job'}
                          </TruncatedText>
                        </h1>
                        
                        <div className="flex flex-wrap items-center gap-3 text-sm text-zinc-600 dark:text-zinc-400">
                          <span className="font-bold text-zinc-900 dark:text-zinc-200 text-base">
                            {job.company_name || 'Company Unspecified'}
                          </span>
                          {job.company_website && (
                            <a
                              href={job.company_website.startsWith('http') ? job.company_website : `https://${job.company_website}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center text-xs text-blue-600 dark:text-blue-400 hover:underline gap-1 font-medium bg-blue-500/10 px-2.5 py-0.5 rounded-md"
                            >
                              <Globe className="h-3.5 w-3.5" /> Official Website
                            </a>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Metadata Pills */}
                    <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-zinc-100 dark:border-zinc-800/60">
                      {job.employment_type && (
                        <span
                          className={`inline-flex items-center rounded-md border px-3 py-1 text-xs font-semibold ${getEmploymentBadgeStyle(
                            job.employment_type
                          )}`}
                        >
                          {job.employment_type}
                        </span>
                      )}
                      {job.seniority_level && (
                        <Badge variant="secondary" className="bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 px-3 py-1 text-xs font-medium">
                          <TruncatedText text={job.seniority_level} />
                        </Badge>
                      )}
                      {job.location && (
                        <Badge variant="outline" className="gap-1.5 border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 px-3 py-1 text-xs">
                          <MapPin className="h-3.5 w-3.5 text-zinc-400 shrink-0" />
                          <TruncatedText text={job.location} />
                        </Badge>
                      )}
                      <Badge variant="outline" className="gap-1.5 border-zinc-200 dark:border-zinc-700 text-zinc-500 dark:text-zinc-400 px-3 py-1 text-xs">
                        <Calendar className="h-3.5 w-3.5 shrink-0" />
                        Posted {formatRelativeTime(job.posted_at)} ({formatDate(job.posted_at)})
                      </Badge>
                    </div>
                  </div>

                  {/* Overview Stats Cards Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <Card className="border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-4 space-y-1">
                      <p className="text-xs text-zinc-500 dark:text-zinc-400 font-medium">Job Function</p>
                      <TruncatedText
                        text={job.job_function}
                        className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 block"
                      >
                        {job.job_function || 'N/A'}
                      </TruncatedText>
                    </Card>

                    <Card className="border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-4 space-y-1">
                      <p className="text-xs text-zinc-500 dark:text-zinc-400 font-medium">Industry</p>
                      <TruncatedText
                        text={job.industries}
                        className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 block"
                      >
                        {job.industries || 'N/A'}
                      </TruncatedText>
                    </Card>

                    <Card className="border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-4 space-y-1">
                      <p className="text-xs text-zinc-500 dark:text-zinc-400 font-medium">Salary</p>
                      <TruncatedText
                        text={job.salary}
                        className="text-sm font-semibold text-emerald-600 dark:text-emerald-400 block"
                        fallback="Not specified"
                      />
                    </Card>

                    <Card className="border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-4 space-y-1">
                      <p className="text-xs text-zinc-500 dark:text-zinc-400 font-medium">Applicants</p>
                      <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                        {job.applicants_count || 'N/A'}
                      </p>
                    </Card>
                  </div>

                  {/* Full Job Description Section */}
                  <div className="bg-white dark:bg-zinc-900/60 p-6 sm:p-8 rounded-2xl border border-zinc-200 dark:border-zinc-800/80 shadow-sm space-y-4">
                    <h3 className="text-xl font-bold text-zinc-900 dark:text-white flex items-center gap-2 border-b border-zinc-100 dark:border-zinc-800 pb-3">
                      <Briefcase className="h-5 w-5 text-blue-600 dark:text-blue-400" /> Full Job Description
                    </h3>
                    <div className="space-y-4 text-sm sm:text-base text-zinc-700 dark:text-zinc-300 leading-relaxed font-normal">
                      {formatDescription(job.description_text || job.description_html).length > 0 ? (
                        formatDescription(job.description_text || job.description_html).map((paragraph, idx) => (
                          <p key={idx}>{paragraph}</p>
                        ))
                      ) : (
                        <p className="text-zinc-500 italic">No detailed description provided for this position.</p>
                      )}
                    </div>
                  </div>

                </div>

                {/* Right Sticky Sidebar (4 Cols) */}
                <div className="lg:col-span-4 space-y-6 lg:sticky lg:top-20">
                  
                  {/* Apply Card */}
                  <div className="bg-white dark:bg-zinc-900/80 p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-md space-y-4">
                    <h3 className="font-bold text-lg text-zinc-900 dark:text-white">Ready to Apply?</h3>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                      Submit your application directly on LinkedIn or the employer's portal.
                    </p>
                    <Button
                      onClick={handleApply}
                      className="w-full bg-blue-600 hover:bg-blue-500 text-white font-semibold h-12 text-base rounded-xl gap-2 shadow-lg shadow-blue-600/20"
                    >
                      Apply Now <ExternalLink className="h-4 w-4" />
                    </Button>
                    <p className="text-[11px] text-zinc-400 text-center">
                      Job ID: <code className="text-zinc-500 dark:text-zinc-400">{job.job_id}</code>
                    </p>
                  </div>

                  {/* Benefits Card */}
                  {parseBenefits(job.benefits).length > 0 && (
                    <div className="bg-white dark:bg-zinc-900/60 p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800/80 shadow-sm space-y-3">
                      <h4 className="text-sm font-semibold text-zinc-900 dark:text-zinc-200 flex items-center gap-1.5">
                        <Sparkles className="h-4 w-4 text-amber-500" /> Key Benefits & Perks
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {parseBenefits(job.benefits).map((benefit, index) => (
                          <Badge
                            key={index}
                            variant="outline"
                            className="bg-amber-500/10 text-amber-800 dark:text-amber-300 border-amber-500/30 text-xs px-2.5 py-1"
                          >
                            <TruncatedText text={benefit} />
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Company Profile Card */}
                  {(job.company_slogan || job.company_description || job.company_employees_count || job.company_street_address || job.company_address_locality) && (
                    <div className="bg-white dark:bg-zinc-900/60 p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800/80 shadow-sm space-y-3">
                      <h4 className="text-sm font-semibold text-zinc-900 dark:text-zinc-200 flex items-center gap-2">
                        <Building2 className="h-4 w-4 text-blue-600 dark:text-blue-400" /> About {job.company_name || 'Company'}
                      </h4>
                      {job.company_slogan && (
                        <p className="text-xs italic text-blue-600 dark:text-blue-300 font-medium">"{job.company_slogan}"</p>
                      )}
                      {job.company_description && (
                        <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed line-clamp-6">
                          {job.company_description}
                        </p>
                      )}
                      <div className="space-y-2 pt-3 border-t border-zinc-100 dark:border-zinc-800/60 text-xs text-zinc-500 dark:text-zinc-400">
                        {job.company_employees_count && (
                          <div className="flex items-center gap-2">
                            <Users className="h-4 w-4 text-zinc-400 shrink-0" />
                            <span>{job.company_employees_count.toLocaleString()} employees</span>
                          </div>
                        )}
                        {(job.company_address_locality || job.company_address_country || job.company_street_address) && (
                          <div className="flex items-start gap-2">
                            <MapPin className="h-4 w-4 text-zinc-400 shrink-0 mt-0.5" />
                            <TruncatedText
                              text={[job.company_street_address, job.company_address_locality, job.company_address_country].filter(Boolean).join(', ')}
                              className="text-xs"
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                </div>

              </div>
            )}
          </div>
        </div>
      )}
    </AccessLock>
  );
}
