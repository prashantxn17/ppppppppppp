import { Compass, Download, Eye } from 'lucide-react';
import { formatBytes, formatDate, useApp } from '../context/AppContext';

export function DownloadsView() {
  const { currentUser, downloads, resources, openPreview, downloadResource, setActiveView } = useApp();

  const myDownloads = currentUser
    ? downloads.filter((d) => d.userId === currentUser.id)
    : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
            Download History
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            All study materials you have downloaded from CampusNotes
          </p>
        </div>
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
          {myDownloads.length} total downloads
        </span>
      </div>

      {myDownloads.length === 0 ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-12 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-violet-50 dark:bg-violet-950/60 text-violet-600 dark:text-violet-400">
            <Download className="h-6 w-6" />
          </div>
          <h3 className="mt-4 font-display text-base font-semibold text-slate-900 dark:text-white">
            No downloads recorded yet
          </h3>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Any notes, assignments, or PYQs you download will appear here for quick re-access.
          </p>
          <button
            type="button"
            onClick={() => setActiveView('explore')}
            className="mt-5 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-violet-600 hover:bg-violet-500 text-sm font-medium text-white transition-colors"
          >
            <Compass className="h-4 w-4" />
            Browse Materials
          </button>
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 text-xs text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3 font-medium">Resource Title</th>
                  <th className="px-4 py-3 font-medium">Subject</th>
                  <th className="px-4 py-3 font-medium">Category</th>
                  <th className="px-4 py-3 font-medium text-right">Size</th>
                  <th className="px-4 py-3 font-medium text-right">Date</th>
                  <th className="px-4 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {myDownloads.map((record) => {
                  const res = resources.find((r) => r.id === record.resourceId);
                  return (
                    <tr
                      key={record.id}
                      className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <td className="px-4 py-3 font-medium text-slate-900 dark:text-slate-100 max-w-xs truncate">
                        {record.resourceTitle}
                      </td>
                      <td className="px-4 py-3 text-slate-600 dark:text-slate-400 whitespace-nowrap">
                        {record.subject}
                      </td>
                      <td className="px-4 py-3 text-slate-600 dark:text-slate-400 whitespace-nowrap">
                        {record.category}
                      </td>
                      <td className="px-4 py-3 text-right text-slate-500 dark:text-slate-400 font-mono text-xs tabular-nums whitespace-nowrap">
                        {formatBytes(record.fileSizeBytes)}
                      </td>
                      <td className="px-4 py-3 text-right text-slate-500 dark:text-slate-400 text-xs tabular-nums whitespace-nowrap">
                        {formatDate(record.downloadedAt)}
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        {res ? (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => openPreview(res)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700"
                            >
                              <Eye className="h-3.5 w-3.5" />
                              Preview
                            </button>
                            <button
                              type="button"
                              onClick={() => downloadResource(res)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium text-white bg-slate-900 dark:bg-violet-600 hover:bg-slate-800 dark:hover:bg-violet-500"
                            >
                              <Download className="h-3.5 w-3.5" />
                              Again
                            </button>
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400">Removed</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
