import {
  BookMarked,
  Compass,
  Download,
  GraduationCap,
  LayoutDashboard,
  LogIn,
  LogOut,
  ShieldCheck,
  UploadCloud,
  UserCog,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { AppView } from '../types';

interface SidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({ mobileOpen, onCloseMobile }: SidebarProps) {
  const {
    activeView,
    setActiveView,
    currentUser,
    bookmarks,
    resources,
    reports,
    switchDemoRole,
    openAuthModal,
    logout,
    isLiveBackend,
  } = useApp();

  const pendingCount = resources.filter((r) => r.status === 'pending').length;
  const openReportsCount = reports.filter((r) => r.status === 'open').length;

  const navItems: { id: AppView; label: string; icon: typeof LayoutDashboard; badge?: number }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'explore', label: 'Explore Notes', icon: Compass },
    { id: 'upload', label: 'Upload Material', icon: UploadCloud },
    { id: 'bookmarks', label: 'Bookmarks', icon: BookMarked, badge: bookmarks.length || undefined },
    { id: 'downloads', label: 'Download History', icon: Download },
    { id: 'profile', label: 'My Profile', icon: UserCog },
  ];

  if (currentUser?.role === 'admin') {
    navItems.push({
      id: 'admin',
      label: 'Admin Console',
      icon: ShieldCheck,
      badge: pendingCount + openReportsCount || undefined,
    });
  }

  const handleSelect = (view: AppView) => {
    setActiveView(view);
    onCloseMobile();
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-slate-900 text-slate-100 border-r border-slate-800">
      <div className="flex items-center justify-between px-5 py-5 border-b border-slate-800">
        <button
          type="button"
          onClick={() => handleSelect('dashboard')}
          className="flex items-center gap-2.5 text-left focus-visible:outline-none"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-violet-600 text-white shrink-0">
            <GraduationCap className="h-5 w-5" />
          </span>
          <span className="font-display text-lg font-bold tracking-tight text-white whitespace-nowrap">
            CampusNotes
          </span>
        </button>

        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation"
          className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelect(item.id)}
              className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                isActive
                  ? 'bg-violet-600 text-white'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/80'
              }`}
            >
              <span className="flex items-center gap-3 min-w-0">
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </span>
              {item.badge !== undefined && item.badge > 0 && (
                <span
                  className={`text-xs font-mono tabular-nums ${
                    isActive ? 'text-violet-100' : 'text-slate-400'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {!isLiveBackend && (
        <div className="mx-3 mb-3 rounded-lg border border-slate-800 bg-slate-950/60 p-3">
          <p className="text-xs font-medium text-slate-300 mb-2">Demo Role Switch</p>
          <div className="grid grid-cols-2 gap-1.5 bg-slate-900 p-1 rounded-md border border-slate-800">
            <button
              type="button"
              onClick={() => switchDemoRole('student')}
              className={`px-2 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                currentUser?.role === 'student'
                  ? 'bg-violet-600 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Student
            </button>
            <button
              type="button"
              onClick={() => switchDemoRole('admin')}
              className={`px-2 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                currentUser?.role === 'admin'
                  ? 'bg-violet-600 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Admin
            </button>
          </div>
        </div>
      )}

      <div className="border-t border-slate-800 p-4">
        {currentUser ? (
          <div className="flex items-center justify-between gap-2.5">
            <button
              type="button"
              onClick={() => handleSelect('profile')}
              className="flex items-center gap-2.5 min-w-0 text-left hover:opacity-90"
            >
              {currentUser.avatarUrl ? (
                <img
                  src={currentUser.avatarUrl}
                  alt={currentUser.fullName}
                  referrerPolicy="no-referrer"
                  className="h-9 w-9 rounded-lg object-cover shrink-0 bg-slate-800"
                />
              ) : (
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-violet-700 text-xs font-semibold text-white shrink-0">
                  {currentUser.fullName
                    .split(' ')
                    .map((n) => n[0])
                    .slice(0, 2)
                    .join('')
                    .toUpperCase()}
                </span>
              )}
              <div className="min-w-0">
                <p className="text-sm font-medium text-white truncate">{currentUser.fullName}</p>
                <p className="text-xs text-slate-400 truncate capitalize">
                  {currentUser.role} · Sem {currentUser.semester}
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={logout}
              title="Sign out"
              aria-label="Sign out"
              className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 shrink-0"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => openAuthModal('login')}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-violet-600 hover:bg-violet-500 text-sm font-medium text-white transition-colors"
          >
            <LogIn className="h-4 w-4" />
            Student Sign In
          </button>
        )}
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block w-64 shrink-0 h-screen sticky top-0">
        {sidebarContent}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={onCloseMobile}
          />
          <aside className="relative w-72 max-w-[85vw] h-full z-10">{sidebarContent}</aside>
        </div>
      )}
    </>
  );
}
