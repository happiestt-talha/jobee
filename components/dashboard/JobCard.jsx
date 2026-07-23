import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { ExternalLink, MapPin, Users, Clock } from 'lucide-react';
import { formatRelativeTime, getEmploymentBadgeStyle } from '@/lib/utils';

export default function JobCard({ job }) {
  const router = useRouter();

  const handleCardClick = () => {
    if (job?.job_id) {
      router.push(`/dashboard/jobs/${job.job_id}`);
    }
  };

  const handleApplyClick = (e) => {
    e.stopPropagation();
    const targetUrl = job.apply_url || job.link;
    if (targetUrl) {
      window.open(targetUrl, '_blank', 'noopener,noreferrer');
    }
  };

  const getCompanyInitial = (name) => {
    if (!name) return 'C';
    return name.charAt(0).toUpperCase();
  };

  const detailUrl = `/dashboard/jobs/${job.job_id}`;

  return (
    <Card
      onClick={handleCardClick}
      className="cursor-pointer border-zinc-200 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/50 hover:bg-zinc-50 dark:hover:bg-zinc-800/40 hover:border-zinc-300 dark:hover:border-zinc-700 transition-all p-4"
    >
      <CardContent className="p-0 flex flex-col space-y-3">
        {/* Company Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <Avatar className="h-10 w-10 rounded-lg border border-zinc-200 dark:border-zinc-800 shrink-0">
              {job.company_logo && <AvatarImage src={job.company_logo} alt={job.company_name} />}
              <AvatarFallback>{getCompanyInitial(job.company_name)}</AvatarFallback>
            </Avatar>
            <div>
              <Link
                href={detailUrl}
                onClick={(e) => e.stopPropagation()}
                className="font-semibold text-zinc-900 dark:text-zinc-100 line-clamp-1 hover:text-blue-600 dark:hover:text-blue-400"
              >
                {job.title || 'Untitled Position'}
              </Link>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">{job.company_name || 'Unknown Company'}</p>
            </div>
          </div>
          <span
            className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium shrink-0 ${getEmploymentBadgeStyle(
              job.employment_type
            )}`}
          >
            {job.employment_type || 'Full-time'}
          </span>
        </div>

        {/* Metadata Details */}
        <div className="flex flex-wrap items-center gap-y-1.5 gap-x-4 text-xs text-zinc-500 dark:text-zinc-400 pt-1">
          <span className="flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5 text-zinc-400" />
            {job.location || 'Remote'}
          </span>
          <span className="flex items-center gap-1">
            <Clock className="h-3.5 w-3.5 text-zinc-400" />
            {formatRelativeTime(job.posted_at)}
          </span>
          {job.applicants_count && (
            <span className="flex items-center gap-1">
              <Users className="h-3.5 w-3.5 text-zinc-400" />
              {job.applicants_count}
            </span>
          )}
        </div>

        {/* Action Row */}
        <div className="flex items-center justify-between pt-2 border-t border-zinc-200 dark:border-zinc-800/60">
          <span className="text-xs text-zinc-500 dark:text-zinc-400">
            {job.seniority_level || 'General'}
          </span>
          <Button
            size="sm"
            variant="outline"
            onClick={handleApplyClick}
            className="h-8 text-xs gap-1 border-blue-500/30 bg-blue-500/10 text-blue-600 dark:text-blue-400 hover:bg-blue-600 hover:text-white"
          >
            Apply <ExternalLink className="h-3 w-3" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
