import { useState } from 'react';
import {
  CheckCircle2,
  Eye,
  Flag,
  RotateCcw,
  ShieldAlert,
  Trash2,
  UserCheck,
  UserX,
  XCircle,
} from 'lucide-react';
import { formatDate, useApp } from '../context/AppContext';

type AdminTab = 'pending' | 'resources' | 'reports' | 'students';

export function AdminView() {
  const {
    currentUser,
    users,
    resources,
    reports,
    moderateResource,
    deleteResource,
    resolveReport,
    toggleUserActive,
    toggleUserRole,
    openPreview,
    resetDemoData,
    isLiveBackend,
  } = useApp();

  const [activeTab, setActiveTab] = useState<AdminTab>('pending');

  if (currentUser?.role !== 'admin') {
    return (
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-10 text-center max-w-lg mx-auto">
        <ShieldAlert className="h-10 w-10 text-amber-600 mx-auto" />
        <h2 className="mt-3 font-display text-lg font-semibold text-slate-900 dark:text-white">
          Administrator Access Required
        </h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Switch to the Admin role in the sidebar or sign in with an administrator account to moderate resources and manage students.
        </p>
      </div>
    );
  }

  const pendingResources = resources.filter((r) => r.status === 'pending');
  const openReports = reports.filter((r) => r.status === 'open');
  const totalDownloads = resources.reduce((sum, r) => sum + r.downloadsCount, 0);

  return (
    <div className="space-y-6">
      {/* Header + Reset */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            Platform Moderation & Analytics
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Approve student uploads, resolve content reports, and manage registered accounts
          </p>
        </div>

        {!isLiveBackend && (
          <button
            type="button"
            onClick={resetDemoData}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors self-start"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Demo Dataset
          </button>
        )}
      </div>

      {/* Admin Metrics */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">Registered Users</p>
          <p className="mt-1 font-display text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
            {users.length}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">Pending Approvals</p>
          <p className="mt-1 font-display text-2xl font-bold text-amber-600 dark:text-amber-400 tabular-nums">
            {pendingResources.length}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">Total Downloads</p>
          <p className="mt-1 font-display text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
            {totalDownloads}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">Open Reports</p>
          <p className="mt-1 font-display text-2xl font-bold text-rose-600 dark:text-rose-400 tabular-nums">
            {openReports.length}
          </p>
        </div>
      </section>

      {/* Segmented Tabs */}
      <div className="flex flex-wrap gap-1.5 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-fit">
        {(
          [
            { id: 'pending', label: `Pending Queue (${pendingResources.length})` },
            { id: 'resources', label: `All Files (${resources.length})` },
            { id: 'reports', label: `Reports (${openReports.length})` },
            { id: 'students', label: `Students (${users.length})` },
          ] as { id: AdminTab; label: string }[]
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              activeTab === tab.id
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'pending' && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
          {pendingResources.length === 0 ? (
            <div className="p-10 text-center text-sm text-slate-500 dark:text-slate-400">
              All uploaded study materials have been reviewed.
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {pendingResources.map((item) => (
                <div
                  key={item.id}
                  className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="space-y-1 min-w-0">
                    <p className="text-xs font-medium text-violet-600 dark:text-violet-400">
                      {item.category} · {item.subject} · Sem {item.semester}
                    </p>
                    <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                      {item.title}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                      {item.description}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Uploaded by {item.uploaderName} · {item.college} · {formatDate(item.createdAt)}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => openPreview(item)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      Inspect
                    </button>
                    <button
                      type="button"
                      onClick={() => moderateResource(item.id, 'approved')}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-medium text-white"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Approve
                    </button>
                    <button
                      type="button"
                      onClick={() => moderateResource(item.id, 'rejected')}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-xs font-medium text-white"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'resources' && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 text-xs text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3 font-medium">Title</th>
                  <th className="px-4 py-3 font-medium">Uploader</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium text-right">Downloads</th>
                  <th className="px-4 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {resources.map((res) => (
                  <tr key={res.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="px-4 py-3 font-medium text-slate-900 dark:text-slate-100 max-w-xs truncate">
                      {res.title}
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-400 whitespace-nowrap">
                      {res.uploaderName}
                    </td>
                    <td className="px-4 py-3 text-xs font-medium whitespace-nowrap">
                      <span
                        className={
                          res.status === 'approved'
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : res.status === 'pending'
                            ? 'text-amber-700 dark:text-amber-400'
                            : 'text-rose-700 dark:text-rose-400'
                        }
                      >
                        {res.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-xs tabular-nums text-slate-600 dark:text-slate-300">
                      {res.downloadsCount}
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openPreview(res)}
                          className="p-1.5 rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                          title="Preview"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        {res.status !== 'approved' && (
                          <button
                            type="button"
                            onClick={() => moderateResource(res.id, 'approved')}
                            className="p-1.5 rounded-md text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/40"
                            title="Approve"
                          >
                            <CheckCircle2 className="h-4 w-4" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => deleteResource(res.id)}
                          className="p-1.5 rounded-md text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                          title="Remove inappropriate file"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'reports' && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
          {reports.length === 0 ? (
            <div className="p-10 text-center text-sm text-slate-500 dark:text-slate-400">
              No content reports submitted.
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {reports.map((rep) => {
                const target = resources.find((r) => r.id === rep.resourceId);
                return (
                  <div
                    key={rep.id}
                    className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-xs font-medium">
                        <Flag className="h-3.5 w-3.5 text-rose-600 dark:text-rose-400" />
                        <span className="text-rose-700 dark:text-rose-400">{rep.reason}</span>
                        <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
                        <span className="text-slate-500 dark:text-slate-400 capitalize">
                          Status: {rep.status}
                        </span>
                      </div>
                      <p className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                        {rep.resourceTitle}
                      </p>
                      <p className="text-xs text-slate-600 dark:text-slate-400">
                        {rep.details || 'No additional notes provided.'}
                      </p>
                      <p className="text-xs text-slate-400">
                        Reported by {rep.reporterName} · {formatDate(rep.createdAt)}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {target && (
                        <button
                          type="button"
                          onClick={() => openPreview(target)}
                          className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                        >
                          View File
                        </button>
                      )}
                      {rep.status === 'open' && (
                        <>
                          <button
                            type="button"
                            onClick={() => resolveReport(rep.id, 'dismissed')}
                            className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                          >
                            Dismiss
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (target) deleteResource(target.id);
                              resolveReport(rep.id, 'resolved');
                            }}
                            className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-xs font-medium text-white"
                          >
                            Remove File
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {activeTab === 'students' && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 text-xs text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3 font-medium">Name</th>
                  <th className="px-4 py-3 font-medium">College & Branch</th>
                  <th className="px-4 py-3 font-medium">Role</th>
                  <th className="px-4 py-3 font-medium">Account</th>
                  <th className="px-4 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-900 dark:text-white">{u.fullName}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{u.email}</p>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-400">
                      <p>{u.college}</p>
                      <p>
                        {u.course} · {u.branch} · Sem {u.semester}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-xs font-medium capitalize text-slate-700 dark:text-slate-300">
                      {u.role}
                    </td>
                    <td className="px-4 py-3 text-xs font-medium">
                      <span
                        className={
                          u.isActive
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : 'text-rose-700 dark:text-rose-400'
                        }
                      >
                        {u.isActive ? 'Active' : 'Suspended'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => toggleUserRole(u.id)}
                          className="px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                        >
                          {u.role === 'admin' ? 'Make Student' : 'Make Admin'}
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleUserActive(u.id)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium ${
                            u.isActive
                              ? 'text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40'
                              : 'text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40'
                          }`}
                        >
                          {u.isActive ? (
                            <>
                              <UserX className="h-3.5 w-3.5" />
                              Suspend
                            </>
                          ) : (
                            <>
                              <UserCheck className="h-3.5 w-3.5" />
                              Activate
                            </>
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
