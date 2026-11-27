import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AdminView } from './components/AdminView';
import { AuthModal } from './components/AuthModal';
import { BookmarksView } from './components/BookmarksView';
import { DashboardView } from './components/DashboardView';
import { DownloadsView } from './components/DownloadsView';
import { ExploreView } from './components/ExploreView';
import { ProfileView } from './components/ProfileView';
import { ResourcePreviewModal } from './components/ResourcePreviewModal';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { UploadView } from './components/UploadView';
import { AppProvider, useApp } from './context/AppContext';

function CampusNotesWorkspace() {
  const { activeView, toasts } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const renderView = () => {
    switch (activeView) {
      case 'dashboard':
        return <DashboardView />;
      case 'explore':
        return <ExploreView />;
      case 'upload':
        return <UploadView />;
      case 'bookmarks':
        return <BookmarksView />;
      case 'downloads':
        return <DownloadsView />;
      case 'profile':
        return <ProfileView />;
      case 'admin':
        return <AdminView />;
      default:
        return <DashboardView />;
    }
  };

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <Sidebar
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <TopBar onOpenMobileMenu={() => setMobileMenuOpen(true)} />

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 max-w-6xl w-full mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeView}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            >
              {renderView()}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      <AuthModal />
      <ResourcePreviewModal />

      {/* Toast Stack */}
      <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 pointer-events-none max-w-sm">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto rounded-xl border px-4 py-2.5 text-xs font-medium shadow-lg ${
              t.tone === 'success'
                ? 'bg-emerald-950 text-emerald-100 border-emerald-800'
                : t.tone === 'error'
                ? 'bg-rose-950 text-rose-100 border-rose-800'
                : 'bg-slate-900 text-slate-100 border-slate-700'
            }`}
          >
            {t.title}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <CampusNotesWorkspace />
    </AppProvider>
  );
}
