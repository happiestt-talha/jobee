import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { TableRow, TableCell } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { TruncatedText } from '@/components/ui/tooltip';
import { ExternalLink, MapPin, Users, Clock } from 'lucide-react';
import { formatRelativeTime, getEmploymentBadgeStyle } from '@/lib/utils';

export default function JobTableRow({ job }) {
  const router = useRouter();

  const handleRowClick = () => {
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
    <TableRow onClick={handleRowClick} className="group hover:bg-zinc-100/80 dark:hover:bg-zinc-800/50 cursor-pointer">
      {/* Job Title & Seniority */}
      <TableCell className="font-medium">
        <div className="flex flex-col">
          <Link
            href={detailUrl}
            onClick={(e) => e.stopPropagation()}
            className="font-semibold text-zinc-900 dark:text-zinc-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors"
          >
            <TruncatedText text={job.title}>
              {job.title || 'Untitled Position'}
            </TruncatedText>
          </Link>
          {job.seniority_level && (
            <span className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">{job.seniority_level}</span>
          )}
        </div>
      </TableCell>

      {/* Company Name & Logo */}
      <TableCell>
        <Link
          href={detailUrl}
          onClick={(e) => e.stopPropagation()}
          className="flex items-center gap-3"
        >
          <Avatar className="h-8 w-8 rounded-lg border-zinc-200 dark:border-zinc-800 shrink-0">
            {job.company_logo && <AvatarImage src={job.company_logo} alt={job.company_name} />}
            <AvatarFallback>{getCompanyInitial(job.company_name)}</AvatarFallback>
          </Avatar>
          <TruncatedText
            text={job.company_name}
            className="text-sm text-zinc-700 dark:text-zinc-200 font-medium max-w-[160px]"
          >
            {job.company_name || 'Unknown Company'}
          </TruncatedText>
        </Link>
      </TableCell>

      {/* Location */}
      <TableCell>
        <div className="flex items-center text-xs text-zinc-600 dark:text-zinc-300 gap-1.5 max-w-[150px]">
          <MapPin className="h-3.5 w-3.5 text-zinc-400 shrink-0" />
          <TruncatedText text={job.location} className="text-xs">
            {job.location || 'Remote / Unspecified'}
          </TruncatedText>
        </div>
      </TableCell>

      {/* Employment Type */}
      <TableCell>
        <span
          className={`inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-medium ${getEmploymentBadgeStyle(
            job.employment_type
          )}`}
        >
          {job.employment_type || 'Full-time'}
        </span>
      </TableCell>

      {/* Posted At */}
      <TableCell>
        <div className="flex items-center text-xs text-zinc-500 dark:text-zinc-400 gap-1.5 whitespace-nowrap">
          <Clock className="h-3.5 w-3.5 shrink-0" />
          {formatRelativeTime(job.posted_at)}
        </div>
      </TableCell>

      {/* Applicants Count */}
      <TableCell>
        <div className="flex items-center text-xs text-zinc-500 dark:text-zinc-400 gap-1.5 whitespace-nowrap">
          <Users className="h-3.5 w-3.5 shrink-0" />
          {job.applicants_count || 'N/A'}
        </div>
      </TableCell>

      {/* Apply Action */}
      <TableCell className="text-right">
        <Button
          size="sm"
          variant="outline"
          onClick={handleApplyClick}
          className="h-8 text-xs gap-1 border-blue-500/30 bg-blue-500/10 text-blue-600 dark:text-blue-400 hover:bg-blue-600 hover:text-white hover:border-blue-600 transition-all"
        >
          Apply <ExternalLink className="h-3 w-3" />
        </Button>
      </TableCell>
    </TableRow>
  );
}
