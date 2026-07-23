import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { TruncatedText } from '@/components/ui/tooltip';
import {
  Building2,
  Globe,
  MapPin,
  Users,
  Briefcase,
  ExternalLink,
  Calendar,
  Layers,
  Sparkles,
  DollarSign,
} from 'lucide-react';
import {
  formatRelativeTime,
  formatDate,
  formatDescription,
  parseBenefits,
  getEmploymentBadgeStyle,
} from '@/lib/utils';

export default function JobDetailDialog({ job, isOpen, onClose }) {
  if (!job) return null;

  const handleApply = () => {
    const targetUrl = job.apply_url || job.link;
    if (targetUrl) {
      window.open(targetUrl, '_blank', 'noopener,noreferrer');
    }
  };

  const getCompanyInitial = (name) => {
    if (!name) return 'C';
    return name.charAt(0).toUpperCase();
  };

  const descriptionParagraphs = formatDescription(
    job.description_text || job.description_html
  );
  const benefitsList = parseBenefits(job.benefits);

  // Address string
  const addressParts = [
    job.company_street_address,
    job.company_address_locality,
    job.company_address_country,
  ].filter(Boolean);
  const fullAddress = addressParts.join(', ');

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto bg-white dark:bg-zinc-950 border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 p-6 sm:p-8">
        {/* Header Section */}
        <DialogHeader className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-4">
              <Avatar className="h-14 w-14 rounded-xl border border-zinc-200 dark:border-zinc-800 shrink-0">
                {job.company_logo && (
                  <AvatarImage src={job.company_logo} alt={job.company_name} />
                )}
                <AvatarFallback className="text-lg">
                  {getCompanyInitial(job.company_name)}
                </AvatarFallback>
              </Avatar>
              <div className="space-y-1 max-w-md">
                <DialogTitle className="text-2xl font-bold text-zinc-900 dark:text-white leading-tight">
                  <TruncatedText text={job.title}>
                    {job.title || 'Untitled Job'}
                  </TruncatedText>
                </DialogTitle>
                <div className="flex flex-wrap items-center gap-2 text-sm text-zinc-600 dark:text-zinc-400">
                  <TruncatedText text={job.company_name} className="font-semibold text-zinc-800 dark:text-zinc-200">
                    {job.company_name || 'Company Name Unspecified'}
                  </TruncatedText>
                  {job.company_website && (
                    <a
                      href={job.company_website.startsWith('http') ? job.company_website : `https://${job.company_website}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center text-xs text-blue-600 dark:text-blue-400 hover:underline gap-0.5 shrink-0"
                    >
                      <Globe className="h-3.5 w-3.5" /> Website
                    </a>
                  )}
                </div>
              </div>
            </div>

            <Button
              onClick={handleApply}
              className="bg-blue-600 hover:bg-blue-500 text-white gap-2 h-11 px-6 text-sm font-semibold shrink-0 shadow-lg shadow-blue-600/20"
            >
              Apply Now <ExternalLink className="h-4 w-4" />
            </Button>
          </div>

          {/* Quick Badges Bar */}
          <div className="flex flex-wrap items-center gap-2 pt-2">
            {job.employment_type && (
              <span
                className={`inline-flex items-center rounded-md border px-2.5 py-1 text-xs font-medium ${getEmploymentBadgeStyle(
                  job.employment_type
                )}`}
              >
                {job.employment_type}
              </span>
            )}
            {job.seniority_level && (
              <Badge variant="secondary" className="bg-zinc-100 dark:bg-zinc-800/80 text-zinc-700 dark:text-zinc-300">
                <TruncatedText text={job.seniority_level} />
              </Badge>
            )}
            {job.location && (
              <Badge variant="outline" className="gap-1 border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 max-w-[250px]">
                <MapPin className="h-3 w-3 text-zinc-400 shrink-0" />
                <TruncatedText text={job.location} />
              </Badge>
            )}
            <Badge variant="outline" className="gap-1 border-zinc-200 dark:border-zinc-700 text-zinc-500 dark:text-zinc-400">
              <Calendar className="h-3 w-3 shrink-0" />
              Posted {formatRelativeTime(job.posted_at)} ({formatDate(job.posted_at)})
            </Badge>
          </div>
        </DialogHeader>

        <hr className="border-zinc-200 dark:border-zinc-800/80 my-2" />

        {/* Overview Stats Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-zinc-50 dark:bg-zinc-900/60 p-4 rounded-xl border border-zinc-200 dark:border-zinc-800/80">
          <div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 font-medium">Job Function</p>
            <div className="mt-0.5">
              <TruncatedText
                text={job.job_function}
                className="text-sm font-semibold text-zinc-800 dark:text-zinc-200 w-full"
              >
                {job.job_function || 'N/A'}
              </TruncatedText>
            </div>
          </div>
          <div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 font-medium">Industry</p>
            <div className="mt-0.5">
              <TruncatedText
                text={job.industries}
                className="text-sm font-semibold text-zinc-800 dark:text-zinc-200 w-full"
              >
                {job.industries || 'N/A'}
              </TruncatedText>
            </div>
          </div>
          <div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 font-medium">Salary</p>
            <div className="mt-0.5">
              <TruncatedText
                text={job.salary}
                className="text-sm font-semibold text-emerald-600 dark:text-emerald-400 w-full"
                fallback="Not specified"
              />
            </div>
          </div>
          <div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 font-medium">Applicants</p>
            <p className="text-sm font-semibold text-zinc-800 dark:text-zinc-200 mt-0.5 truncate">
              {job.applicants_count || 'N/A'}
            </p>
          </div>
        </div>

        {/* Benefits Section if available */}
        {benefitsList.length > 0 && (
          <div className="space-y-2">
            <h4 className="text-sm font-semibold text-zinc-800 dark:text-zinc-300 flex items-center gap-1.5">
              <Sparkles className="h-4 w-4 text-amber-500" /> Key Benefits
            </h4>
            <div className="flex flex-wrap gap-2">
              {benefitsList.map((benefit, index) => (
                <Badge
                  key={index}
                  variant="outline"
                  className="bg-amber-500/10 text-amber-800 dark:text-amber-300 border-amber-500/30 text-xs"
                >
                  <TruncatedText text={benefit} />
                </Badge>
              ))}
            </div>
          </div>
        )}

        {/* Company Info Box if present */}
        {(job.company_slogan || job.company_description || job.company_employees_count || fullAddress) && (
          <div className="space-y-2 bg-zinc-50 dark:bg-zinc-900/40 p-4 rounded-xl border border-zinc-200 dark:border-zinc-800/60">
            <h4 className="text-sm font-semibold text-zinc-900 dark:text-zinc-200 flex items-center gap-2">
              <Building2 className="h-4 w-4 text-blue-600 dark:text-blue-400" /> About {job.company_name || 'Company'}
            </h4>
            {job.company_slogan && (
              <p className="text-xs italic text-blue-600 dark:text-blue-300">"{job.company_slogan}"</p>
            )}
            {job.company_description && (
              <p className="text-xs text-zinc-600 dark:text-zinc-400 line-clamp-3">{job.company_description}</p>
            )}
            <div className="flex flex-wrap gap-4 text-xs text-zinc-500 dark:text-zinc-400 pt-2 border-t border-zinc-200 dark:border-zinc-800/40">
              {job.company_employees_count && (
                <span className="flex items-center gap-1">
                  <Users className="h-3.5 w-3.5 text-zinc-400" />
                  {job.company_employees_count.toLocaleString()} employees
                </span>
              )}
              {fullAddress && (
                <div className="flex items-center gap-1 max-w-md">
                  <MapPin className="h-3.5 w-3.5 text-zinc-400 shrink-0" />
                  <TruncatedText text={fullAddress} className="text-xs" />
                </div>
              )}
            </div>
          </div>
        )}

        {/* Description Text */}
        <div className="space-y-3 pt-2">
          <h4 className="text-base font-semibold text-zinc-900 dark:text-white flex items-center gap-2">
            <Briefcase className="h-4 w-4 text-blue-600 dark:text-blue-400" /> Job Description
          </h4>
          <div className="space-y-3 text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed font-normal">
            {descriptionParagraphs.length > 0 ? (
              descriptionParagraphs.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))
            ) : (
              <p className="text-zinc-500 italic">No description provided for this job listing.</p>
            )}
          </div>
        </div>

        {/* Bottom Apply Action */}
        <div className="pt-6 border-t border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
          <span className="text-xs text-zinc-500">
            Job ID: <code className="text-zinc-700 dark:text-zinc-400">{job.job_id}</code>
          </span>
          <Button onClick={handleApply} className="bg-blue-600 hover:bg-blue-500 text-white gap-2">
            Apply for this position <ExternalLink className="h-4 w-4" />
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
