import { useEffect, useState } from 'react';
import { Eye, KeyRound, Save, Trash2, UploadCloud } from 'lucide-react';
import { formatDate, useApp } from '../context/AppContext';
import { BRANCHES, COLLEGES, COURSES, SEMESTERS } from '../types';

export function ProfileView() {
  const {
    currentUser,
    updateProfile,
    resources,
    deleteResource,
    openPreview,
    setActiveView,
    sendPasswordReset,
    openAuthModal,
  } = useApp();

  const [fullName, setFullName] = useState(currentUser?.fullName || '');
  const [college, setCollege] = useState<string>(currentUser?.college || COLLEGES[0]);
  const [course, setCourse] = useState<string>(currentUser?.course || COURSES[0]);
  const [branch, setBranch] = useState<string>(currentUser?.branch || BRANCHES[0]);
  const [semester, setSemester] = useState<number>(currentUser?.semester || 1);
  const [bio, setBio] = useState(currentUser?.bio || '');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (currentUser) {
      setFullName(currentUser.fullName);
      setCollege(currentUser.college);
      setCourse(currentUser.course);
      setBranch(currentUser.branch);
      setSemester(currentUser.semester);
      setBio(currentUser.bio);
    }
  }, [currentUser]);

  if (!currentUser) {
    return (
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-10 text-center max-w-lg mx-auto">
        <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
          Sign in to manage your student profile
        </h2>
        <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
          Update your college details, view uploaded resources, and manage saved bookmarks.
        </p>
        <button
          type="button"
          onClick={() => openAuthModal('login')}
          className="mt-5 px-5 py-2.5 rounded-lg bg-violet-600 hover:bg-violet-500 text-sm font-medium text-white transition-colors"
        >
          Student Sign In
        </button>
      </div>
    );
  }

  const myUploads = resources.filter((r) => r.uploaderId === currentUser.id);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    await updateProfile({ fullName, college, course, branch, semester, bio });
    setSaving(false);
  };

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile Summary Card */}
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5 h-fit">
          <div className="flex items-center gap-4">
            {currentUser.avatarUrl ? (
              <img
                src={currentUser.avatarUrl}
                alt={currentUser.fullName}
                referrerPolicy="no-referrer"
                className="h-16 w-16 rounded-xl object-cover shrink-0 bg-slate-100 dark:bg-slate-800"
              />
            ) : (
              <span className="flex h-16 w-16 items-center justify-center rounded-xl bg-violet-600 text-lg font-bold text-white shrink-0">
                {currentUser.fullName
                  .split(' ')
                  .map((n) => n[0])
                  .slice(0, 2)
                  .join('')
                  .toUpperCase()}
              </span>
            )}
            <div className="min-w-0">
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white truncate">
                {currentUser.fullName}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                {currentUser.email}
              </p>
              <p className="mt-1 text-xs font-medium text-violet-600 dark:text-violet-400 capitalize">
                {currentUser.role} Account · Semester {currentUser.semester}
              </p>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2 text-xs text-slate-600 dark:text-slate-400">
            <p>
              <span className="font-medium text-slate-900 dark:text-slate-200">College:</span>{' '}
              {currentUser.college}
            </p>
            <p>
              <span className="font-medium text-slate-900 dark:text-slate-200">Program:</span>{' '}
              {currentUser.course} · {currentUser.branch}
            </p>
            <p>
              <span className="font-medium text-slate-900 dark:text-slate-200">Uploads:</span>{' '}
              <span className="tabular-nums">{myUploads.length}</span>
            </p>
          </div>

          <button
            type="button"
            onClick={() => sendPasswordReset(currentUser.email)}
            className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <KeyRound className="h-3.5 w-3.5" />
            Send Password Reset Link
          </button>
        </section>

        {/* Edit Profile Form */}
        <section className="lg:col-span-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
          <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            Academic Profile Settings
          </h3>
          <form onSubmit={handleSave} className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Full Name
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-violet-600"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                College / University
              </label>
              <select
                value={college}
                onChange={(e) => setCollege(e.target.value)}
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-violet-600"
              >
                {COLLEGES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Course
              </label>
              <select
                value={course}
                onChange={(e) => setCourse(e.target.value)}
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-violet-600"
              >
                {COURSES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Semester
              </label>
              <select
                value={semester}
                onChange={(e) => setSemester(Number(e.target.value))}
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-violet-600"
              >
                {SEMESTERS.map((s) => (
                  <option key={s} value={s}>
                    Semester {s}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Branch
              </label>
              <select
                value={branch}
                onChange={(e) => setBranch(e.target.value)}
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-violet-600"
              >
                {BRANCHES.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Short Bio
              </label>
              <textarea
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-violet-600"
              />
            </div>

            <div className="sm:col-span-2 flex justify-end pt-2">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-violet-600 hover:bg-violet-500 text-sm font-medium text-white transition-colors"
              >
                <Save className="h-4 w-4" />
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </section>
      </div>

      {/* My Uploaded Materials */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
              My Uploaded Study Materials
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Track moderation status and manage your shared files
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActiveView('upload')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900 dark:bg-violet-600 text-xs font-medium text-white hover:bg-slate-800 dark:hover:bg-violet-500 transition-colors"
          >
            <UploadCloud className="h-3.5 w-3.5" />
            Upload New
          </button>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
          {myUploads.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
              You have not uploaded any study materials yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 text-xs text-slate-500 dark:text-slate-400">
                  <tr>
                    <th className="px-4 py-3 font-medium">Title</th>
                    <th className="px-4 py-3 font-medium">Subject</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 font-medium text-right">Downloads</th>
                    <th className="px-4 py-3 font-medium text-right">Uploaded</th>
                    <th className="px-4 py-3 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {myUploads.map((item) => (
                    <tr
                      key={item.id}
                      className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <td className="px-4 py-3 font-medium text-slate-900 dark:text-slate-100 max-w-xs truncate">
                        {item.title}
                      </td>
                      <td className="px-4 py-3 text-slate-600 dark:text-slate-400 whitespace-nowrap">
                        {item.subject}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-xs font-medium">
                        <span
                          className={
                            item.status === 'approved'
                              ? 'text-emerald-700 dark:text-emerald-400'
                              : item.status === 'pending'
                              ? 'text-amber-700 dark:text-amber-400'
                              : 'text-rose-700 dark:text-rose-400'
                          }
                        >
                          {item.status === 'approved'
                            ? 'Approved'
                            : item.status === 'pending'
                            ? 'Pending Review'
                            : 'Rejected'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-xs tabular-nums text-slate-600 dark:text-slate-300">
                        {item.downloadsCount}
                      </td>
                      <td className="px-4 py-3 text-right text-xs tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap">
                        {formatDate(item.createdAt)}
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openPreview(item)}
                            className="p-1.5 rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                            title="Preview"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteResource(item.id)}
                            className="p-1.5 rounded-md text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                            title="Delete upload"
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
          )}
        </div>
      </section>
    </div>
  );
}
