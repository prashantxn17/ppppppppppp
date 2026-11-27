import { ArrowRight, BookMarked, Clock, Download, FileUp, UploadCloud } from 'lucide-react';
import { formatBytes, formatDate, useApp } from '../context/AppContext';
import { HERO_LIBRARY_IMAGE } from '../data/demoData';
import { ResourceCard } from './ResourceCard';

export function DashboardView() {
  const {
    currentUser,
    resources,
    bookmarks,
    downloads,
    recentlyViewedIds,
    setActiveView,
    openPreview,
    downloadResource,
    openAuthModal,
  } = useApp();

  const approvedResources = resources.filter((r) => r.status === 'approved');
  const myUploads = currentUser
    ? resources.filter((r) => r.uploaderId === currentUser.id)
    : [];
  const myDownloads = currentUser
    ? downloads.filter((d) => d.userId === currentUser.id)
    : [];
  const recentUploads = [...approvedResources]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 4);
  const recentlyViewedResources = recentlyViewedIds
    .map((id) => resources.find((r) => r.id === id))
    .filter((r): r is NonNullable<typeof r> => Boolean(r))
    .slice(0, 3);

  const stats = [
    {
      label: 'Uploaded Notes',
      value: myUploads.length,
      helper: 'Your contributions',
      icon: FileUp,
      action: () => setActiveView('profile'),
    },
    {
      label: 'Saved Resources',
      value: bookmarks.length,
      helper: 'Bookmarked items',
      icon: BookMarked,
      action: () => setActiveView('bookmarks'),
    },
    {
      label: 'Downloads Made',
      value: myDownloads.length,
      helper: 'Personal history',
      icon: Download,
      action: () => setActiveView('downloads'),
    },
    {
      label: 'Recently Viewed',
      value: recentlyViewedResources.length,
      helper: 'Last opened docs',
      icon: Clock,
      action: () => setActiveView('explore'),
    },
  ];

  return (
    <div className="space-y-8">
      {/* Personalized Welcome Banner */}
      <section className="relative overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-900">
        <img
          src={HERO_LIBRARY_IMAGE}
          alt="University library study hall"
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover opacity-40"
        />
        <div className="relative z-10 bg-gradient-to-r from-slate-950/90 via-slate-900/80 to-slate-900/55 px-6 py-8 sm:px-8 sm:py-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-violet-300">
              {currentUser
                ? `${currentUser.college} · ${currentUser.course} ${currentUser.branch} · Semester ${currentUser.semester}`
                : 'Smart College Learning & Resource Sharing'}
            </p>
            <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
              {currentUser
                ? `Welcome back, ${currentUser.fullName.split(' ')[0]}`
                : 'Welcome to CampusNotes'}
            </h2>
            <p className="mt-2 text-sm sm:text-base text-slate-200 leading-relaxed max-w-xl">
              Discover verified lecture notes, semester PYQs, assignments, and practical files shared by students across engineering branches.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setActiveView('explore')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-white text-slate-900 hover:bg-slate-100 text-sm font-medium transition-colors whitespace-nowrap"
            >
              Explore Library
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => (currentUser ? setActiveView('upload') : openAuthModal('login'))}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-sm font-medium transition-colors whitespace-nowrap"
            >
              <UploadCloud className="h-4 w-4" />
              Share Notes
            </button>
          </div>
        </div>
      </section>

      {/* 4-Column KPI Row */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <button
              key={stat.label}
              type="button"
              onClick={stat.action}
              className="text-left rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 hover:border-violet-300 dark:hover:border-violet-700 transition-colors"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {stat.label}
                </span>
                <Icon className="h-4 w-4 text-violet-600 dark:text-violet-400" />
              </div>
              <p className="mt-2 font-display text-3xl font-bold text-slate-900 dark:text-white tabular-nums">
                {stat.value}
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{stat.helper}</p>
            </button>
          );
        })}
      </section>

      {/* Recently Viewed Strip (if any) */}
      {recentlyViewedResources.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
              Continue Studying
            </h3>
            <button
              type="button"
              onClick={() => setActiveView('explore')}
              className="text-xs font-medium text-violet-600 dark:text-violet-400 hover:underline"
            >
              Browse all materials
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {recentlyViewedResources.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex items-center justify-between gap-3"
              >
                <button
                  type="button"
                  onClick={() => openPreview(item)}
                  className="min-w-0 text-left"
                >
                  <p className="text-xs font-medium text-violet-600 dark:text-violet-400">
                    {item.subject} · {item.category}
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-slate-900 dark:text-white truncate hover:text-violet-600 dark:hover:text-violet-400">
                    {item.title}
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => downloadResource(item)}
                  aria-label={`Download ${item.title}`}
                  className="p-2 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0"
                >
                  <Download className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Recently Uploaded Notes */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
              Recently Uploaded Notes
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Latest approved study resources across colleges
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActiveView('explore')}
            className="text-xs font-medium text-violet-600 dark:text-violet-400 hover:underline whitespace-nowrap"
          >
            View all ({approvedResources.length})
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {recentUploads.map((resource) => (
            <ResourceCard key={resource.id} resource={resource} />
          ))}
        </div>
      </section>

      {/* Download History Snapshot */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
            Recent Download History
          </h3>
          <button
            type="button"
            onClick={() => setActiveView('downloads')}
            className="text-xs font-medium text-violet-600 dark:text-violet-400 hover:underline"
          >
            Full history
          </button>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
          {myDownloads.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
              No downloads yet. Open Explore Notes to download your first PDF.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 text-xs text-slate-500 dark:text-slate-400">
                  <tr>
                    <th className="px-4 py-3 font-medium">Resource</th>
                    <th className="px-4 py-3 font-medium">Subject</th>
                    <th className="px-4 py-3 font-medium">Category</th>
                    <th className="px-4 py-3 font-medium text-right">Size</th>
                    <th className="px-4 py-3 font-medium text-right">Downloaded</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {myDownloads.slice(0, 5).map((dl) => (
                    <tr
                      key={dl.id}
                      className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <td className="px-4 py-3 font-medium text-slate-900 dark:text-slate-100 max-w-xs truncate">
                        {dl.resourceTitle}
                      </td>
                      <td className="px-4 py-3 text-slate-600 dark:text-slate-400 whitespace-nowrap">
                        {dl.subject}
                      </td>
                      <td className="px-4 py-3 text-slate-600 dark:text-slate-400 whitespace-nowrap">
                        {dl.category}
                      </td>
                      <td className="px-4 py-3 text-right text-slate-500 dark:text-slate-400 font-mono text-xs tabular-nums whitespace-nowrap">
                        {formatBytes(dl.fileSizeBytes)}
                      </td>
                      <td className="px-4 py-3 text-right text-slate-500 dark:text-slate-400 text-xs tabular-nums whitespace-nowrap">
                        {formatDate(dl.downloadedAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
