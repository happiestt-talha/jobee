import React from 'react';
import { supabase } from '@/lib/supabase';
import JobDetailView from './JobDetailView';

export async function generateMetadata({ params }) {
  const resolvedParams = await params;
  const jobId = resolvedParams?.job_id;

  if (!jobId) {
    return { title: 'Job Details | Jobee' };
  }

  try {
    const { data: job } = await supabase
      .from('jobs')
      .select('title, company_name')
      .eq('job_id', jobId)
      .single();

    if (job && job.title) {
      const companyName = job.company_name ? ` at ${job.company_name}` : '';
      return {
        title: `${job.title}${companyName}`,
        description: `Apply for ${job.title}${companyName} on Jobee job listings dashboard.`,
      };
    }
  } catch (err) {
    console.error('Error generating job metadata:', err.message);
  }

  return { title: 'Job Details | Jobee' };
}

export default async function JobDetailPage({ params }) {
  const resolvedParams = await params;
  const jobId = resolvedParams?.job_id;

  return <JobDetailView jobId={jobId} />;
}
