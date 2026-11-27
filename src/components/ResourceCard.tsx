import { Bookmark, Download, Eye, FileText, Star } from 'lucide-react';
import { formatBytes, formatDate, useApp } from '../context/AppContext';
import type { StudyResource } from '../types';

interface ResourceCardProps {
  resource: StudyResource;
  showStatus?: boolean;
}

export function ResourceCard({ resource, showStatus = false }: ResourceCardProps) {
  const { bookmarks, toggleBookmark, downloadResource, openPreview } = useApp();
  const isBookmarked = bookmarks.includes(resource.id);

  const statusTone =
    resource.status === 'approved'
      ? 'text-emerald-700 dark:text-emerald-400'
      : resource.status === 'pending'
      ? 'text-amber-700 dark:text-amber-400'
      : 'text-rose-700 dark:text-rose-400';

  const statusLabel =
    resource.status === 'approved'
      ? 'Approved'
      : resource.status === 'pending'
      ? 'Pending Review'
      : 'Rejected';

  return (
    <article className="group flex flex-col justify-between rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 transition-colors hover:border-violet-300 dark:hover:border-violet-700">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-medium text-violet-700 dark:text-violet-400">
            <FileText className="h-3.5 w-3.5 shrink-0" />
            <span>{resource.category}</span>
            <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
            <span className="text-slate-500 dark:text-slate-400 font-mono tabular-nums">
              {resource.subjectCode || `SEM-${resource.semester}`}
            </span>
          </div>

          <button
            type="button"
            onClick={() => toggleBookmark(resource.id)}
            aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark resource'}
            className={`p-1.5 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-600 ${
              isBookmarked
                ? 'text-violet-600 dark:text-violet-400 bg-violet-50 dark:bg-violet-950/60'
                : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Bookmark className={`h-4 w-4 ${isBookmarked ? 'fill-current' : ''}`} />
          </button>
        </div>

        <button
          type="button"
          onClick={() => openPreview(resource)}
          className="mt-2.5 block text-left focus-visible:outline-none"
        >
          <h3 className="font-display text-base font-semibold leading-snug text-slate-900 dark:text-slate-100 group-hover:text-violet-700 dark:group-hover:text-violet-400 transition-colors line-clamp-2">
            {resource.title}
          </h3>
        </button>

        <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
          {resource.description}
        </p>

        <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
          <span className="font-medium text-slate-700 dark:text-slate-300">{resource.subject}</span>
          <span aria-hidden="true">·</span>
          <span>{resource.branch}</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">Sem {resource.semester}</span>
          {showStatus && (
            <>
              <span aria-hidden="true">·</span>
              <span className={`font-medium ${statusTone}`}>{statusLabel}</span>
            </>
          )}
        </div>
      </div>

      <div className="mt-4 pt-3.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
          <span className="inline-flex items-center gap-1 text-slate-700 dark:text-slate-200 font-medium">
            <Star className="h-3.5 w-3.5 text-amber-500 fill-amber-500" />
            {resource.avgRating > 0 ? resource.avgRating.toFixed(1) : 'New'}
          </span>
          <span aria-hidden="true">·</span>
          <span>{resource.downloadsCount} downloads</span>
          <span aria-hidden="true" className="hidden sm:inline">·</span>
          <span className="hidden sm:inline">{formatBytes(resource.fileSizeBytes)}</span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => openPreview(resource)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0"
          >
            <Eye className="h-3.5 w-3.5" />
            Preview
          </button>
          <button
            type="button"
            onClick={() => downloadResource(resource)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-white bg-slate-900 dark:bg-violet-600 hover:bg-slate-800 dark:hover:bg-violet-500 transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5" />
            Get PDF
          </button>
        </div>
      </div>

      <div className="mt-2.5 flex items-center justify-between text-[11px] text-slate-400 dark:text-slate-500">
        <span className="truncate">{resource.college}</span>
        <span className="shrink-0 tabular-nums">{formatDate(resource.createdAt)}</span>
      </div>
    </article>
  );
}
