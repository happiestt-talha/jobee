import React, { useState, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Search, X, RotateCcw, Filter } from 'lucide-react';

export default function JobFilters({
  filters,
  onFilterChange,
  onResetFilters,
  locations = [],
}) {
  const [searchTerm, setSearchTerm] = useState(filters.search || '');

  // Handle debounced search input
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchTerm !== filters.search) {
        onFilterChange('search', searchTerm);
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [searchTerm, filters.search, onFilterChange]);

  const hasActiveFilters =
    filters.search ||
    filters.location ||
    filters.employmentType ||
    filters.seniorityLevel ||
    filters.sort !== 'newest';

  const employmentTypes = [
    'Full-time',
    'Part-time',
    'Contract',
    'Internship',
    'Temporary',
  ];

  const seniorityLevels = [
    'Entry level',
    'Associate',
    'Mid-Senior level',
    'Director',
    'Executive',
  ];

  return (
    <div className="flex flex-col space-y-4 bg-white dark:bg-zinc-900/60 p-4 rounded-xl border border-zinc-200 dark:border-zinc-800/80 backdrop-blur-md shadow-sm">
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
        {/* Search Input */}
        <div className="relative col-span-1 sm:col-span-2 lg:col-span-2">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
          <Input
            type="text"
            placeholder="Search by job title or company..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9 pr-8"
          />
          {searchTerm && (
            <button
              onClick={() => {
                setSearchTerm('');
                onFilterChange('search', '');
              }}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700 dark:hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Location Dropdown */}
        <div>
          <Select
            value={filters.location || 'all'}
            onValueChange={(val) => onFilterChange('location', val === 'all' ? '' : val)}
          >
            <SelectTrigger>
              <SelectValue placeholder="All Locations" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Locations</SelectItem>
              {locations.map((loc) => (
                <SelectItem key={loc} value={loc}>
                  {loc}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Employment Type Dropdown */}
        <div>
          <Select
            value={filters.employmentType || 'all'}
            onValueChange={(val) => onFilterChange('employmentType', val === 'all' ? '' : val)}
          >
            <SelectTrigger>
              <SelectValue placeholder="All Employment Types" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Employment Types</SelectItem>
              {employmentTypes.map((type) => (
                <SelectItem key={type} value={type}>
                  {type}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Seniority Level Dropdown */}
        <div>
          <Select
            value={filters.seniorityLevel || 'all'}
            onValueChange={(val) => onFilterChange('seniorityLevel', val === 'all' ? '' : val)}
          >
            <SelectTrigger>
              <SelectValue placeholder="All Seniority Levels" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Seniority Levels</SelectItem>
              {seniorityLevels.map((lvl) => (
                <SelectItem key={lvl} value={lvl}>
                  {lvl}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Second Row: Sorting and Clear Filters */}
      <div className="flex items-center justify-between pt-2 border-t border-zinc-200 dark:border-zinc-800/60 text-xs">
        <div className="flex items-center space-x-2">
          <span className="text-zinc-500 dark:text-zinc-400 font-medium flex items-center gap-1">
            <Filter className="h-3.5 w-3.5" /> Sort by:
          </span>
          <Select
            value={filters.sort || 'newest'}
            onValueChange={(val) => onFilterChange('sort', val)}
          >
            <SelectTrigger className="h-8 text-xs w-[140px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="newest">Posted: Newest</SelectItem>
              <SelectItem value="oldest">Posted: Oldest</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {hasActiveFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setSearchTerm('');
              onResetFilters();
            }}
            className="h-8 text-xs text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white gap-1.5"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset Filters
          </Button>
        )}
      </div>
    </div>
  );
}
