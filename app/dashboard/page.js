'use client';

import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { supabase } from '@/lib/supabase';
import StatsCards from '@/components/dashboard/StatsCards';
import JobFilters from '@/components/dashboard/JobFilters';
import JobTableRow from '@/components/dashboard/JobTableRow';
import JobCard from '@/components/dashboard/JobCard';
import Image from 'next/image';
import { ThemeToggle } from '@/components/ThemeToggle';
import AccessLock from '@/components/AccessLock';
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from '@/components/ui/table';
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
  PaginationEllipsis,
} from '@/components/ui/pagination';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import {
  SearchX,
  Briefcase,
  Sparkles,
  RefreshCw,
  AlertTriangle,
  Play,
  CheckCircle2,
  Loader2,
  Lock,
} from 'lucide-react';

const PAGE_SIZE = 20;

export default function DashboardPage() {
  const [jobs, setJobs] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [statsLoading, setStatsLoading] = useState(true);
  const [locations, setLocations] = useState([]);
  const [dbError, setDbError] = useState(null);

  // Scrape trigger states
  const [isConfirmScrapeOpen, setIsConfirmScrapeOpen] = useState(false);
  const [scraping, setScraping] = useState(false);
  const [scrapeNotification, setScrapeNotification] = useState(null);

  const [stats, setStats] = useState({
    totalJobs: 0,
    jobsToday: 0,
    uniqueCompanies: 0,
    uniqueLocations: 0,
  });

  const [filters, setFilters] = useState({
    search: '',
    location: '',
    employmentType: '',
    seniorityLevel: '',
    sort: 'newest',
  });

  // Fetch summary statistics & distinct locations
  const fetchStatsAndOptions = useCallback(async () => {
    setStatsLoading(true);
    try {
      // 1. Total Jobs Count
      const { count: total, error: countErr } = await supabase
        .from('jobs')
        .select('*', { count: 'exact', head: true });

      if (countErr) throw countErr;

      // 2. Jobs Added Today (first_seen >= start of today)
      const startOfToday = new Date();
      startOfToday.setHours(0, 0, 0, 0);

      const { count: todayCount } = await supabase
        .from('jobs')
        .select('*', { count: 'exact', head: true })
        .gte('first_seen', startOfToday.toISOString());

      // 3. Sample data for unique companies and locations dropdown
      const { data: sampleData } = await supabase
        .from('jobs')
        .select('company_name, location')
        .limit(1000);

      let companiesCount = 0;
      let locArray = [];

      if (sampleData && sampleData.length > 0) {
        const uniqueComps = new Set(
          sampleData.map((j) => j.company_name).filter(Boolean)
        );
        companiesCount = uniqueComps.size;

        const uniqueLocs = new Set(
          sampleData.map((j) => j.location).filter(Boolean)
        );
        locArray = Array.from(uniqueLocs).sort();
      }

      setStats({
        totalJobs: total || 0,
        jobsToday: todayCount || 0,
        uniqueCompanies: companiesCount,
        uniqueLocations: locArray.length,
      });
      setLocations(locArray);
    } catch (err) {
      console.warn('Error fetching stats:', err.message);
      setDbError(err.message);
    } finally {
      setStatsLoading(false);
    }
  }, []);

  // Fetch Paginated Jobs
  const fetchJobs = useCallback(async () => {
    setLoading(true);
    setDbError(null);

    try {
      const from = (page - 1) * PAGE_SIZE;
      const to = from + PAGE_SIZE - 1;

      let query = supabase
        .from('jobs')
        .select('*', { count: 'exact' });

      // Apply Search Filter (title or company_name)
      if (filters.search) {
        const term = `%${filters.search.trim()}%`;
        query = query.or(`title.ilike.${term},company_name.ilike.${term}`);
      }

      // Apply Location Filter
      if (filters.location) {
        query = query.eq('location', filters.location);
      }

      // Apply Employment Type Filter
      if (filters.employmentType) {
        query = query.ilike('employment_type', `%${filters.employmentType}%`);
      }

      // Apply Seniority Level Filter
      if (filters.seniorityLevel) {
        query = query.ilike('seniority_level', `%${filters.seniorityLevel}%`);
      }

      // Apply Sorting
      const isAsc = filters.sort === 'oldest';
      query = query.order('posted_at', { ascending: isAsc, nullsFirst: false });

      // Pagination
      query = query.range(from, to);

      const { data, count, error } = await query;

      if (error) throw error;

      setJobs(data || []);
      setTotalCount(count || 0);
    } catch (err) {
      console.error('Error fetching jobs:', err.message);
      setDbError(err.message);
      setJobs([]);
      setTotalCount(0);
    } finally {
      setLoading(false);
    }
  }, [page, filters]);

  useEffect(() => {
    fetchStatsAndOptions();
  }, [fetchStatsAndOptions]);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setPage(1); // Reset to page 1 on filter change
  };

  const handleResetFilters = () => {
    setFilters({
      search: '',
      location: '',
      employmentType: '',
      seniorityLevel: '',
      sort: 'newest',
    });
    setPage(1);
  };

  // Trigger n8n scrape execution upon modal confirmation
  const handleConfirmScrape = async () => {
    setIsConfirmScrapeOpen(false);
    setScraping(true);
    setScrapeNotification(null);

    try {
      const webhookUrl = process.env.NEXT_PUBLIC_N8N_TEST_URL;
      if (!webhookUrl) {
        throw new Error('NEXT_PUBLIC_N8N_TEST_URL is not configured in .env');
      }

      await axios.get(webhookUrl);

      setScrapeNotification({
        type: 'success',
        message: 'Scrape triggered successfully! New job postings are being processed in the background.',
      });

      // Refresh job listings & stats after triggering
      setTimeout(() => {
        fetchStatsAndOptions();
        fetchJobs();
      }, 2000);
    } catch (err) {
      console.error('Scrape trigger error:', err);
      setScrapeNotification({
        type: 'error',
        message: `Failed to trigger scrape: ${err.message || 'Network error'}`,
      });
    } finally {
      setScraping(false);
    }
  };

  const totalPages = Math.ceil(totalCount / PAGE_SIZE) || 1;

  return (
    <AccessLock>
      {({ handleLock }) => (
        <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 p-4 sm:p-6 lg:p-8 space-y-6 transition-colors duration-200">
          {/* Top Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-200 dark:border-zinc-800/80 pb-5">
            <div className="flex items-center gap-3">
              <Image src="/icon.png" alt="Jobee Logo" width={40} height={40} className="h-10 w-10 rounded-xl shadow-md border border-zinc-200 dark:border-zinc-800 object-cover shrink-0" priority />
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
                    Jobee Dashboard
                  </h1>
                  <span className="bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20 text-xs px-2.5 py-0.5 rounded-full font-semibold">
                    Live Scrapes
                  </span>
                </div>
                <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">
                  Real-time overview of LinkedIn job postings, metrics, and applicant stats.
                </p>
              </div>
            </div>

            {/* Action Controls Header */}
            <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
              <ThemeToggle />

              {/* Lock Session Button */}
              <Button
                variant="outline"
                size="sm"
                onClick={handleLock}
                className="gap-1.5 border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/80 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300"
                title="Lock Dashboard"
              >
                <Lock className="h-3.5 w-3.5 text-zinc-500" /> Lock
              </Button>

              {/* Refresh Button */}
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  fetchStatsAndOptions();
                  fetchJobs();
                }}
                className="gap-2 border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/80 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300"
              >
                <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} /> Refresh Data
              </Button>

              {/* Trigger Scrape Button */}
              <Button
                size="sm"
                onClick={() => setIsConfirmScrapeOpen(true)}
                disabled={scraping}
                className="gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-medium shadow-md shadow-emerald-600/20"
              >
                {scraping ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> Triggering...
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4 fill-current" /> Run Scrape
                  </>
                )}
              </Button>
            </div>
          </div>

          {/* Scrape Notification Alert Banner */}
          {scrapeNotification && (
            <div
              className={`p-4 rounded-xl text-sm flex items-center justify-between border transition-all ${
                scrapeNotification.type === 'success'
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-800 dark:text-emerald-300'
                  : 'bg-red-500/10 border-red-500/30 text-red-800 dark:text-red-300'
              }`}
            >
              <div className="flex items-center gap-2.5">
                {scrapeNotification.type === 'success' ? (
                  <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0" />
                ) : (
                  <AlertTriangle className="h-5 w-5 text-red-500 shrink-0" />
                )}
                <span>{scrapeNotification.message}</span>
              </div>
              <button
                onClick={() => setScrapeNotification(null)}
                className="text-xs font-semibold underline ml-4 hover:opacity-80"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* Database Warning if credentials missing */}
          {dbError && (
            <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-800 dark:text-amber-300 text-sm flex items-start gap-3">
              <AlertTriangle className="h-5 w-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">Supabase Connection Notice</p>
                <p className="text-xs text-amber-700 dark:text-amber-400/90 mt-0.5">
                  {dbError}. Ensure <code className="bg-amber-100 dark:bg-amber-950 px-1 py-0.5 rounded">NEXT_PUBLIC_SUPABASE_URL</code> and <code className="bg-amber-100 dark:bg-amber-950 px-1 py-0.5 rounded">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> are configured in your <code className="bg-amber-100 dark:bg-amber-950 px-1 py-0.5 rounded">.env</code> file.
                </p>
              </div>
            </div>
          )}

          {/* Stats Cards Row */}
          <StatsCards stats={stats} loading={statsLoading} />

          {/* Filter Bar */}
          <JobFilters
            filters={filters}
            onFilterChange={handleFilterChange}
            onResetFilters={handleResetFilters}
            locations={locations}
          />

          {/* Main Table / Grid Content */}
          <div className="space-y-4">
            {loading ? (
              // Skeleton Loader
              <div className="space-y-3">
                <div className="hidden md:block rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/40 p-4 space-y-3">
                  {[...Array(6)].map((_, i) => (
                    <div key={i} className="flex items-center space-x-4 py-2">
                      <Skeleton className="h-9 w-9 rounded-lg" />
                      <Skeleton className="h-5 w-1/4" />
                      <Skeleton className="h-5 w-1/6" />
                      <Skeleton className="h-5 w-1/6" />
                      <Skeleton className="h-5 w-20" />
                      <Skeleton className="h-8 w-20 ml-auto" />
                    </div>
                  ))}
                </div>
                <div className="grid grid-cols-1 gap-3 md:hidden">
                  {[...Array(4)].map((_, i) => (
                    <Skeleton key={i} className="h-32 w-full rounded-xl" />
                  ))}
                </div>
              </div>
            ) : jobs.length > 0 ? (
              <>
                {/* Desktop Table View */}
                <div className="hidden md:block">
                  <Table>
                    <TableHeader>
                      <TableRow className="hover:bg-transparent">
                        <TableHead className="w-[30%]">Job Title</TableHead>
                        <TableHead className="w-[20%]">Company</TableHead>
                        <TableHead className="w-[18%]">Location</TableHead>
                        <TableHead className="w-[14%]">Type</TableHead>
                        <TableHead className="w-[10%]">Posted</TableHead>
                        <TableHead className="w-[8%]">Applicants</TableHead>
                        <TableHead className="text-right w-[10%]">Action</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {jobs.map((job) => (
                        <JobTableRow
                          key={job.job_id}
                          job={job}
                        />
                      ))}
                    </TableBody>
                  </Table>
                </div>

                {/* Mobile Stacked Card View */}
                <div className="grid grid-cols-1 gap-3 md:hidden">
                  {jobs.map((job) => (
                    <JobCard
                      key={job.job_id}
                      job={job}
                    />
                  ))}
                </div>

                {/* Pagination Controls */}
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-zinc-200 dark:border-zinc-800/80">
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    Showing{' '}
                    <span className="font-semibold text-zinc-900 dark:text-zinc-200">
                      {Math.min((page - 1) * PAGE_SIZE + 1, totalCount)}
                    </span>{' '}
                    to{' '}
                    <span className="font-semibold text-zinc-900 dark:text-zinc-200">
                      {Math.min(page * PAGE_SIZE, totalCount)}
                    </span>{' '}
                    of <span className="font-semibold text-zinc-900 dark:text-zinc-200">{totalCount}</span> jobs
                  </p>

                  <Pagination className="w-auto mx-0">
                    <PaginationContent>
                      <PaginationItem>
                        <PaginationPrevious
                          onClick={() => setPage((p) => Math.max(1, p - 1))}
                          disabled={page === 1}
                          className={page === 1 ? 'pointer-events-none opacity-40' : 'cursor-pointer'}
                        />
                      </PaginationItem>

                      {/* Page numbers indicator */}
                      <PaginationItem>
                        <span className="px-3 py-1 text-xs text-zinc-700 dark:text-zinc-300 font-medium bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md">
                          Page {page} of {totalPages}
                        </span>
                      </PaginationItem>

                      <PaginationItem>
                        <PaginationNext
                          onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                          disabled={page >= totalPages}
                          className={page >= totalPages ? 'pointer-events-none opacity-40' : 'cursor-pointer'}
                        />
                      </PaginationItem>
                    </PaginationContent>
                  </Pagination>
                </div>
              </>
            ) : (
              /* Empty State */
              <div className="flex flex-col items-center justify-center p-12 text-center bg-white dark:bg-zinc-900/30 rounded-2xl border border-zinc-200 dark:border-zinc-800/80 space-y-4">
                <div className="p-4 rounded-full bg-zinc-100 dark:bg-zinc-900 text-zinc-500 border border-zinc-200 dark:border-zinc-800">
                  <SearchX className="h-10 w-10 text-zinc-400" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-lg font-bold text-zinc-900 dark:text-white">No job listings found</h3>
                  <p className="text-sm text-zinc-500 dark:text-zinc-400 max-w-sm">
                    We couldn't find any job postings matching your current search criteria. Try adjusting your filters or search keywords.
                  </p>
                </div>
                <Button
                  onClick={handleResetFilters}
                  variant="outline"
                  className="border-zinc-300 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                >
                  Clear All Filters
                </Button>
              </div>
            )}
          </div>

          {/* Confirmation Modal for Scraping */}
          <AlertDialog open={isConfirmScrapeOpen} onOpenChange={setIsConfirmScrapeOpen}>
            <AlertDialogContent>
              <AlertDialogHeader>
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                    <AlertTriangle className="h-6 w-6" />
                  </div>
                  <AlertDialogTitle>Confirm Scrape Execution</AlertDialogTitle>
                </div>
                <AlertDialogDescription className="pt-2">
                  Are you sure you want to trigger a new LinkedIn job scrape?
                  <br />
                  <span className="text-xs text-amber-600 dark:text-amber-400 font-medium block mt-1.5 bg-amber-50 dark:bg-amber-950/40 p-2.5 rounded-lg border border-amber-200 dark:border-amber-800/40">
                    ⚠️ Warning: Starting this workflow will send a trigger request to your n8n automation pipeline and consume API tokens/credits.
                  </span>
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  onClick={handleConfirmScrape}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold gap-2"
                >
                  <Play className="h-4 w-4 fill-current" /> Yes, Start Scraping
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      )}
    </AccessLock>
  );
}
