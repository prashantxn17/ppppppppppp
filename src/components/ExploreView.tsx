import { useMemo, useState } from 'react';
import { RotateCcw, Search } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BRANCHES, CATEGORIES, COLLEGES, COURSES, SEMESTERS, type ResourceCategory } from '../types';
import { ResourceCard } from './ResourceCard';

type SortOption = 'latest' | 'downloads' | 'rating';

export function ExploreView() {
  const { resources, globalSearch, setGlobalSearch } = useApp();

  const [category, setCategory] = useState<'All' | ResourceCategory>('All');
  const [college, setCollege] = useState<string>('All');
  const [course, setCourse] = useState<string>('All');
  const [branch, setBranch] = useState<string>('All');
  const [semester, setSemester] = useState<string>('All');
  const [sortBy, setSortBy] = useState<SortOption>('latest');

  const approvedResources = useMemo(
    () => resources.filter((r) => r.status === 'approved'),
    [resources]
  );

  const filtered = useMemo(() => {
    const query = globalSearch.trim().toLowerCase();
    const list = approvedResources.filter((r) => {
      if (category !== 'All' && r.category !== category) return false;
      if (college !== 'All' && r.college !== college) return false;
      if (course !== 'All' && r.course !== course) return false;
      if (branch !== 'All' && r.branch !== branch) return false;
      if (semester !== 'All' && r.semester !== Number(semester)) return false;
      if (query) {
        const haystack = `${r.title} ${r.description} ${r.subject} ${r.subjectCode} ${r.branch} ${r.college}`.toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'downloads') return b.downloadsCount - a.downloadsCount;
      if (sortBy === 'rating') return b.avgRating - a.avgRating;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [approvedResources, globalSearch, category, college, course, branch, semester, sortBy]);

  const resetFilters = () => {
    setGlobalSearch('');
    setCategory('All');
    setCollege('All');
    setCourse('All');
    setBranch('All');
    setSemester('All');
    setSortBy('latest');
  };

  return (
    <div className="space-y-6">
      {/* Search & Filter Toolbar */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center gap-3">
          <div className="relative flex-1">
            <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={globalSearch}
              onChange={(e) => setGlobalSearch(e.target.value)}
              placeholder="Search by subject, topic, course code (e.g. DBMS, CS-501, OS)..."
              className="w-full pl-10 pr-4 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-600"
            />
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <select
              aria-label="Sort resources"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="px-3 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-600"
            >
              <option value="latest">Sort: Latest</option>
              <option value="downloads">Sort: Most Downloaded</option>
              <option value="rating">Sort: Highest Rated</option>
            </select>

            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 px-3 py-2.5 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
          </div>
        </div>

        {/* Interactive Category Segmented Control */}
        <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-lg bg-slate-100 dark:bg-slate-950 w-fit">
          {(['All', ...CATEGORIES] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                category === cat
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Academic Dropdown Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <select
            aria-label="Filter by college"
            value={college}
            onChange={(e) => setCollege(e.target.value)}
            className="px-3 py-2 text-xs sm:text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-600"
          >
            <option value="All">All Colleges</option>
            {COLLEGES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by course"
            value={course}
            onChange={(e) => setCourse(e.target.value)}
            className="px-3 py-2 text-xs sm:text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-600"
          >
            <option value="All">All Courses</option>
            {COURSES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by branch"
            value={branch}
            onChange={(e) => setBranch(e.target.value)}
            className="px-3 py-2 text-xs sm:text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-600"
          >
            <option value="All">All Branches</option>
            {BRANCHES.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by semester"
            value={semester}
            onChange={(e) => setSemester(e.target.value)}
            className="px-3 py-2 text-xs sm:text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-600"
          >
            <option value="All">All Semesters</option>
            {SEMESTERS.map((s) => (
              <option key={s} value={String(s)}>
                Semester {s}
              </option>
            ))}
          </select>
        </div>
      </section>

      {/* Results Header */}
      <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
        <span className="tabular-nums">
          Showing <strong className="text-slate-900 dark:text-white">{filtered.length}</strong>{' '}
          {filtered.length === 1 ? 'resource' : 'resources'}
        </span>
      </div>

      {/* Results Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-12 text-center">
          <p className="font-display text-base font-semibold text-slate-900 dark:text-white">
            No matching study materials found
          </p>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Try clearing one or more filters or searching with broader subject keywords.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-4 px-4 py-2 rounded-lg bg-violet-600 hover:bg-violet-500 text-sm font-medium text-white transition-colors"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((resource) => (
            <ResourceCard key={resource.id} resource={resource} />
          ))}
        </div>
      )}
    </div>
  );
}
