import { BookMarked, Compass } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ResourceCard } from './ResourceCard';

export function BookmarksView() {
  const { resources, bookmarks, setActiveView } = useApp();

  const savedResources = resources.filter(
    (r) => bookmarks.includes(r.id) && r.status === 'approved'
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
            Saved Study Resources
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Quick access to your bookmarked notes, PYQs, and practical manuals
          </p>
        </div>
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
          {savedResources.length} saved
        </span>
      </div>

      {savedResources.length === 0 ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-12 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-violet-50 dark:bg-violet-950/60 text-violet-600 dark:text-violet-400">
            <BookMarked className="h-6 w-6" />
          </div>
          <h3 className="mt-4 font-display text-base font-semibold text-slate-900 dark:text-white">
            No bookmarks saved yet
          </h3>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            Click the bookmark icon on any note or question paper to keep it handy for exam revision.
          </p>
          <button
            type="button"
            onClick={() => setActiveView('explore')}
            className="mt-5 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-violet-600 hover:bg-violet-500 text-sm font-medium text-white transition-colors"
          >
            <Compass className="h-4 w-4" />
            Explore Notes
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {savedResources.map((resource) => (
            <ResourceCard key={resource.id} resource={resource} />
          ))}
        </div>
      )}
    </div>
  );
}
