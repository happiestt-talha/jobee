import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

/**
 * Returns relative time string like "2 days ago", "Today", "Just now"
 */
export function formatRelativeTime(dateString) {
  if (!dateString) return 'N/A';
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return dateString;

  const now = new Date();
  const diffInSeconds = Math.floor((now - date) / 1000);

  if (diffInSeconds < 60) return 'Just now';
  
  const diffInMinutes = Math.floor(diffInSeconds / 60);
  if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
  
  const diffInHours = Math.floor(diffInMinutes / 60);
  if (diffInHours < 24) return `${diffInHours}h ago`;
  
  const diffInDays = Math.floor(diffInHours / 24);
  if (diffInDays === 0) return 'Today';
  if (diffInDays === 1) return 'Yesterday';
  if (diffInDays < 30) return `${diffInDays}d ago`;
  
  const diffInMonths = Math.floor(diffInDays / 30);
  if (diffInMonths < 12) return `${diffInMonths}mo ago`;
  
  const diffInYears = Math.floor(diffInMonths / 12);
  return `${diffInYears}y ago`;
}

/**
 * Format date to standard string (e.g. Jul 24, 2026)
 */
export function formatDate(dateString) {
  if (!dateString) return 'N/A';
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return dateString;

  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  }).format(date);
}

/**
 * Color badge mapping based on employment type
 */
export function getEmploymentBadgeStyle(employmentType) {
  if (!employmentType) return 'bg-zinc-800 text-zinc-300 border-zinc-700';
  const type = employmentType.toLowerCase();

  if (type.includes('full-time') || type.includes('full time')) {
    return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
  }
  if (type.includes('part-time') || type.includes('part time')) {
    return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
  }
  if (type.includes('contract') || type.includes('freelance')) {
    return 'bg-purple-500/10 text-purple-400 border-purple-500/20';
  }
  if (type.includes('intern') || type.includes('trainee')) {
    return 'bg-sky-500/10 text-sky-400 border-sky-500/20';
  }
  return 'bg-zinc-800 text-zinc-300 border-zinc-700';
}

/**
 * Parse benefits JSON string safely
 */
export function parseBenefits(benefitsString) {
  if (!benefitsString) return [];
  try {
    const parsed = typeof benefitsString === 'string' ? JSON.parse(benefitsString) : benefitsString;
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    return [];
  }
}

/**
 * Format long text/HTML into readable paragraphs array
 */
export function formatDescription(textOrHtml) {
  if (!textOrHtml) return [];
  // Strip simple HTML tags if present
  const cleanText = textOrHtml
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n\n')
    .replace(/<[^>]+>/g, '');

  return cleanText
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter((p) => p.length > 0);
}
