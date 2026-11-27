import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  createDemoPdfUrl,
  INITIAL_DOWNLOADS,
  INITIAL_NOTIFICATIONS,
  INITIAL_REPORTS,
  INITIAL_RESOURCES,
  INITIAL_REVIEWS,
  INITIAL_USERS,
} from '../data/demoData';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type {
  AppView,
  DownloadRecord,
  NotificationItem,
  ReportItem,
  ResourceCategory,
  ResourceReview,
  ResourceStatus,
  StudyResource,
  ThemeMode,
  UserProfile,
  UserRole,
} from '../types';

const STORAGE_KEY = 'campusnotes_state_v1';
const THEME_KEY = 'campusnotes_theme_v1';

interface PersistedState {
  users: UserProfile[];
  currentUserId: string | null;
  resources: StudyResource[];
  bookmarksByUser: Record<string, string[]>;
  downloads: DownloadRecord[];
  reviews: ResourceReview[];
  reports: ReportItem[];
  notifications: NotificationItem[];
  recentlyViewedByUser: Record<string, string[]>;
}

interface UploadPayload {
  title: string;
  description: string;
  subject: string;
  subjectCode: string;
  category: ResourceCategory;
  college: string;
  course: string;
  branch: string;
  semester: number;
  file: File;
}

interface RegisterPayload {
  fullName: string;
  email: string;
  password: string;
  college: string;
  course: string;
  branch: string;
  semester: number;
}

interface ToastMessage {
  id: string;
  title: string;
  tone: 'success' | 'error' | 'info';
}

interface AppContextValue {
  isLiveBackend: boolean;
  theme: ThemeMode;
  toggleTheme: () => void;
  activeView: AppView;
  setActiveView: (view: AppView) => void;
  globalSearch: string;
  setGlobalSearch: (q: string) => void;
  currentUser: UserProfile | null;
  users: UserProfile[];
  resources: StudyResource[];
  bookmarks: string[];
  downloads: DownloadRecord[];
  reviews: ResourceReview[];
  reports: ReportItem[];
  notifications: NotificationItem[];
  recentlyViewedIds: string[];
  previewResource: StudyResource | null;
  openPreview: (resource: StudyResource) => void;
  closePreview: () => void;
  authModalOpen: boolean;
  authModalMode: 'login' | 'register' | 'forgot';
  openAuthModal: (mode?: 'login' | 'register' | 'forgot') => void;
  closeAuthModal: () => void;
  login: (email: string, password: string) => Promise<{ ok: boolean; message: string }>;
  register: (payload: RegisterPayload) => Promise<{ ok: boolean; message: string }>;
  sendPasswordReset: (email: string) => Promise<{ ok: boolean; message: string }>;
  logout: () => Promise<void>;
  switchDemoRole: (role: UserRole) => void;
  updateProfile: (updates: Partial<UserProfile>) => Promise<void>;
  uploadResource: (payload: UploadPayload) => Promise<{ ok: boolean; message: string }>;
  deleteResource: (resourceId: string) => Promise<void>;
  downloadResource: (resource: StudyResource) => Promise<void>;
  toggleBookmark: (resourceId: string) => void;
  submitReview: (resourceId: string, rating: number, comment: string) => Promise<void>;
  submitReport: (resourceId: string, reason: string, details: string) => Promise<void>;
  moderateResource: (resourceId: string, status: ResourceStatus) => Promise<void>;
  resolveReport: (reportId: string, status: 'resolved' | 'dismissed') => void;
  toggleUserActive: (userId: string) => void;
  toggleUserRole: (userId: string) => void;
  markNotificationRead: (notificationId: string) => void;
  markAllNotificationsRead: () => void;
  toasts: ToastMessage[];
  pushToast: (title: string, tone?: 'success' | 'error' | 'info') => void;
  resetDemoData: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as PersistedState;
      if (parsed && Array.isArray(parsed.resources) && Array.isArray(parsed.users)) {
        return parsed;
      }
    }
  } catch {
    // Fallback to clean defaults
  }
  return {
    users: INITIAL_USERS,
    currentUserId: INITIAL_USERS[0].id,
    resources: INITIAL_RESOURCES,
    bookmarksByUser: {
      'stu-1': ['res-2', 'res-6'],
      'adm-1': ['res-1'],
    },
    downloads: INITIAL_DOWNLOADS,
    reviews: INITIAL_REVIEWS,
    reports: INITIAL_REPORTS,
    notifications: INITIAL_NOTIFICATIONS,
    recentlyViewedByUser: {
      'stu-1': ['res-2', 'res-1'],
    },
  };
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '');
    reader.onerror = () => reject(new Error('Unable to read file'));
    reader.readAsDataURL(file);
  });
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PersistedState>(loadInitialState);
  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      return localStorage.getItem(THEME_KEY) === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });
  const [activeView, setActiveView] = useState<AppView>('dashboard');
  const [globalSearch, setGlobalSearch] = useState('');
  const [previewResourceId, setPreviewResourceId] = useState<string | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register' | 'forgot'>('login');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const pushToast = (title: string, tone: 'success' | 'error' | 'info' = 'info') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, title, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  };

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors on large file data URLs
    }
  }, [state]);

  // Optional live Supabase session listener when configured
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;
    const client = supabase;

    const syncSupabaseSession = async () => {
      const { data } = await client.auth.getUser();
      if (!data.user) return;
      const { data: profile } = await client
        .from('profiles')
        .select('*')
        .eq('id', data.user.id)
        .single();
      if (profile) {
        const mapped: UserProfile = {
          id: profile.id,
          fullName: profile.full_name,
          email: profile.email,
          role: profile.role,
          college: profile.college,
          course: profile.course,
          branch: profile.branch,
          semester: profile.semester,
          bio: profile.bio || '',
          avatarUrl: profile.avatar_url || '',
          isActive: profile.is_active,
          createdAt: profile.created_at,
        };
        setState((prev) => ({
          ...prev,
          users: [mapped, ...prev.users.filter((u) => u.id !== mapped.id)],
          currentUserId: mapped.id,
        }));
      }
    };

    syncSupabaseSession();
  }, []);

  const currentUser = useMemo(
    () => state.users.find((u) => u.id === state.currentUserId) ?? null,
    [state.users, state.currentUserId]
  );

  const bookmarks = useMemo(
    () => (currentUser ? state.bookmarksByUser[currentUser.id] ?? [] : []),
    [currentUser, state.bookmarksByUser]
  );

  const recentlyViewedIds = useMemo(
    () => (currentUser ? state.recentlyViewedByUser[currentUser.id] ?? [] : []),
    [currentUser, state.recentlyViewedByUser]
  );

  const userNotifications = useMemo(
    () =>
      currentUser
        ? state.notifications.filter((n) => n.userId === currentUser.id)
        : [],
    [currentUser, state.notifications]
  );

  const previewResource = useMemo(
    () => state.resources.find((r) => r.id === previewResourceId) ?? null,
    [state.resources, previewResourceId]
  );

  const toggleTheme = () => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));

  const openAuthModal = (mode: 'login' | 'register' | 'forgot' = 'login') => {
    setAuthModalMode(mode);
    setAuthModalOpen(true);
  };

  const closeAuthModal = () => setAuthModalOpen(false);

  const openPreview = (resource: StudyResource) => {
    setPreviewResourceId(resource.id);
    if (currentUser) {
      setState((prev) => {
        const currentList = prev.recentlyViewedByUser[currentUser.id] ?? [];
        const updated = [resource.id, ...currentList.filter((id) => id !== resource.id)].slice(0, 8);
        return {
          ...prev,
          recentlyViewedByUser: {
            ...prev.recentlyViewedByUser,
            [currentUser.id]: updated,
          },
        };
      });
    }
  };

  const closePreview = () => setPreviewResourceId(null);

  const login = async (email: string, password: string) => {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password.trim()) {
      return { ok: false, message: 'Please enter both email and password.' };
    }

    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password,
      });
      if (error || !data.user) {
        return { ok: false, message: error?.message || 'Invalid login credentials.' };
      }
      pushToast('Signed in with Supabase', 'success');
      setAuthModalOpen(false);
      return { ok: true, message: 'Signed in successfully.' };
    }

    const found = state.users.find((u) => u.email.toLowerCase() === cleanEmail);
    if (!found) {
      return { ok: false, message: 'No account found with that email. Try demo login or register.' };
    }
    if (!found.isActive) {
      return { ok: false, message: 'This account has been suspended by an administrator.' };
    }
    setState((prev) => ({ ...prev, currentUserId: found.id }));
    setAuthModalOpen(false);
    pushToast(`Welcome back, ${found.fullName}`, 'success');
    return { ok: true, message: 'Signed in successfully.' };
  };

  const register = async (payload: RegisterPayload) => {
    const cleanEmail = payload.email.trim().toLowerCase();
    if (!payload.fullName.trim() || !cleanEmail || payload.password.length < 6) {
      return { ok: false, message: 'Provide name, valid email, and a password of at least 6 characters.' };
    }

    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.auth.signUp({
        email: cleanEmail,
        password: payload.password,
        options: {
          data: {
            full_name: payload.fullName.trim(),
            college: payload.college,
            course: payload.course,
            branch: payload.branch,
            semester: payload.semester,
          },
        },
      });
      if (error) {
        return { ok: false, message: error.message };
      }
      setAuthModalOpen(false);
      pushToast('Account created! Check your email if verification is enabled.', 'success');
      return { ok: true, message: 'Account registered.' };
    }

    if (state.users.some((u) => u.email.toLowerCase() === cleanEmail)) {
      return { ok: false, message: 'An account with this email already exists.' };
    }

    const newUser: UserProfile = {
      id: `stu-${Date.now()}`,
      fullName: payload.fullName.trim(),
      email: cleanEmail,
      role: 'student',
      college: payload.college,
      course: payload.course,
      branch: payload.branch,
      semester: payload.semester,
      bio: `${payload.course} ${payload.branch} student (Semester ${payload.semester}).`,
      avatarUrl: '',
      isActive: true,
      createdAt: new Date().toISOString(),
    };

    const welcomeNotif: NotificationItem = {
      id: `notif-${Date.now()}`,
      userId: newUser.id,
      title: 'Welcome to CampusNotes',
      message: 'Your student workspace is ready. Start exploring or uploading study notes.',
      type: 'success',
      isRead: false,
      createdAt: new Date().toISOString(),
    };

    setState((prev) => ({
      ...prev,
      users: [newUser, ...prev.users],
      currentUserId: newUser.id,
      notifications: [welcomeNotif, ...prev.notifications],
    }));
    setAuthModalOpen(false);
    pushToast(`Account created for ${newUser.fullName}`, 'success');
    return { ok: true, message: 'Registered successfully.' };
  };

  const sendPasswordReset = async (email: string) => {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      return { ok: false, message: 'Enter a valid registered email address.' };
    }
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
        redirectTo: window.location.origin,
      });
      if (error) return { ok: false, message: error.message };
    }
    pushToast('Password reset link sent to your email', 'info');
    return {
      ok: true,
      message: `Password reset instructions have been sent to ${cleanEmail}.`,
    };
  };

  const logout = async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    }
    setState((prev) => ({ ...prev, currentUserId: null }));
    setActiveView('explore');
    pushToast('Signed out', 'info');
  };

  const switchDemoRole = (role: UserRole) => {
    const target = state.users.find((u) => u.role === role && u.isActive);
    if (!target) return;
    setState((prev) => ({ ...prev, currentUserId: target.id }));
    if (role === 'student' && activeView === 'admin') {
      setActiveView('dashboard');
    } else if (role === 'admin') {
      setActiveView('admin');
    }
    pushToast(`Switched workspace to ${target.fullName} (${role})`, 'info');
  };

  const updateProfile = async (updates: Partial<UserProfile>) => {
    if (!currentUser) return;
    if (isSupabaseConfigured && supabase) {
      await supabase
        .from('profiles')
        .update({
          full_name: updates.fullName ?? currentUser.fullName,
          college: updates.college ?? currentUser.college,
          course: updates.course ?? currentUser.course,
          branch: updates.branch ?? currentUser.branch,
          semester: updates.semester ?? currentUser.semester,
          bio: updates.bio ?? currentUser.bio,
        })
        .eq('id', currentUser.id);
    }

    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.id === currentUser.id ? { ...u, ...updates } : u)),
      resources: prev.resources.map((r) =>
        r.uploaderId === currentUser.id && updates.fullName
          ? { ...r, uploaderName: updates.fullName }
          : r
      ),
    }));
    pushToast('Profile updated', 'success');
  };

  const uploadResource = async (payload: UploadPayload) => {
    if (!currentUser) {
      openAuthModal('login');
      return { ok: false, message: 'Please sign in to upload study materials.' };
    }

    let fileUrl = '';
    if (isSupabaseConfigured && supabase) {
      const storagePath = `${currentUser.id}/${Date.now()}-${payload.file.name}`;
      const { error: uploadErr } = await supabase.storage
        .from('study-materials')
        .upload(storagePath, payload.file);
      if (uploadErr) {
        return { ok: false, message: uploadErr.message };
      }
      const { data: urlData } = supabase.storage
        .from('study-materials')
        .getPublicUrl(storagePath);
      fileUrl = urlData.publicUrl;

      await supabase.from('resources').insert({
        title: payload.title,
        description: payload.description,
        subject: payload.subject,
        subject_code: payload.subjectCode,
        category: payload.category,
        college: payload.college,
        course: payload.course,
        branch: payload.branch,
        semester: payload.semester,
        file_name: payload.file.name,
        file_path: storagePath,
        file_url: fileUrl,
        file_size_bytes: payload.file.size,
        file_type: payload.file.type || 'application/pdf',
        status: currentUser.role === 'admin' ? 'approved' : 'pending',
        uploader_id: currentUser.id,
      });
    } else {
      // Store Data URL for small files (< 3MB) so it persists cleanly across reloads
      if (payload.file.size <= 3 * 1024 * 1024) {
        fileUrl = await readFileAsDataUrl(payload.file);
      } else {
        fileUrl = URL.createObjectURL(payload.file);
      }
    }

    const autoApproved = currentUser.role === 'admin';
    const newResource: StudyResource = {
      id: `res-${Date.now()}`,
      title: payload.title.trim(),
      description: payload.description.trim(),
      subject: payload.subject.trim(),
      subjectCode: payload.subjectCode.trim().toUpperCase(),
      category: payload.category,
      college: payload.college,
      course: payload.course,
      branch: payload.branch,
      semester: payload.semester,
      fileName: payload.file.name,
      fileUrl,
      fileSizeBytes: payload.file.size,
      fileType: payload.file.type || 'application/pdf',
      status: autoApproved ? 'approved' : 'pending',
      downloadsCount: 0,
      avgRating: 0,
      reviewsCount: 0,
      uploaderId: currentUser.id,
      uploaderName: currentUser.fullName,
      createdAt: new Date().toISOString(),
      previewHighlights: [
        `Uploaded file: ${payload.file.name}`,
        `Subject: ${payload.subject} · ${payload.course} (${payload.branch})`,
        payload.description.trim(),
      ],
    };

    const adminNotifs: NotificationItem[] = state.users
      .filter((u) => u.role === 'admin')
      .map((adm) => ({
        id: `notif-${Date.now()}-${adm.id}`,
        userId: adm.id,
        title: 'New Upload Pending Review',
        message: `${currentUser.fullName} uploaded "${newResource.title}".`,
        type: 'warning',
        isRead: false,
        createdAt: new Date().toISOString(),
      }));

    setState((prev) => ({
      ...prev,
      resources: [newResource, ...prev.resources],
      notifications: autoApproved ? prev.notifications : [...adminNotifs, ...prev.notifications],
    }));

    pushToast(
      autoApproved
        ? 'Study material published directly'
        : 'Uploaded! Submitted for admin approval',
      'success'
    );
    return { ok: true, message: 'Upload successful.' };
  };

  const deleteResource = async (resourceId: string) => {
    if (isSupabaseConfigured && supabase) {
      await supabase.from('resources').delete().eq('id', resourceId);
    }
    setState((prev) => ({
      ...prev,
      resources: prev.resources.filter((r) => r.id !== resourceId),
      reports: prev.reports.filter((rep) => rep.resourceId !== resourceId),
    }));
    if (previewResourceId === resourceId) {
      setPreviewResourceId(null);
    }
    pushToast('Resource removed', 'info');
  };

  const downloadResource = async (resource: StudyResource) => {
    const href = resource.fileUrl || createDemoPdfUrl(resource);
    const link = document.createElement('a');
    link.href = href;
    link.download = resource.fileName || `${resource.title}.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    if (isSupabaseConfigured && supabase && currentUser) {
      await supabase.from('downloads').insert({
        user_id: currentUser.id,
        resource_id: resource.id,
      });
    }

    const newRecord: DownloadRecord | null = currentUser
      ? {
          id: `dl-${Date.now()}`,
          userId: currentUser.id,
          resourceId: resource.id,
          resourceTitle: resource.title,
          subject: resource.subject,
          category: resource.category,
          fileSizeBytes: resource.fileSizeBytes,
          downloadedAt: new Date().toISOString(),
        }
      : null;

    setState((prev) => ({
      ...prev,
      resources: prev.resources.map((r) =>
        r.id === resource.id ? { ...r, downloadsCount: r.downloadsCount + 1 } : r
      ),
      downloads: newRecord ? [newRecord, ...prev.downloads] : prev.downloads,
    }));
    pushToast(`Downloading ${resource.fileName}`, 'success');
  };

  const toggleBookmark = (resourceId: string) => {
    if (!currentUser) {
      openAuthModal('login');
      return;
    }
    const existing = state.bookmarksByUser[currentUser.id] ?? [];
    const isSaved = existing.includes(resourceId);
    const updated = isSaved
      ? existing.filter((id) => id !== resourceId)
      : [resourceId, ...existing];

    if (isSupabaseConfigured && supabase) {
      if (isSaved) {
        supabase
          .from('bookmarks')
          .delete()
          .match({ user_id: currentUser.id, resource_id: resourceId });
      } else {
        supabase
          .from('bookmarks')
          .insert({ user_id: currentUser.id, resource_id: resourceId });
      }
    }

    setState((prev) => ({
      ...prev,
      bookmarksByUser: {
        ...prev.bookmarksByUser,
        [currentUser.id]: updated,
      },
    }));
    pushToast(isSaved ? 'Removed from bookmarks' : 'Saved to bookmarks', 'info');
  };

  const submitReview = async (resourceId: string, rating: number, comment: string) => {
    if (!currentUser) {
      openAuthModal('login');
      return;
    }
    if (!comment.trim()) return;

    if (isSupabaseConfigured && supabase) {
      await supabase.from('reviews').upsert({
        resource_id: resourceId,
        user_id: currentUser.id,
        rating,
        comment: comment.trim(),
      });
    }

    setState((prev) => {
      const otherReviews = prev.reviews.filter(
        (rev) => !(rev.resourceId === resourceId && rev.userId === currentUser.id)
      );
      const nextReview: ResourceReview = {
        id: `rev-${Date.now()}`,
        resourceId,
        userId: currentUser.id,
        userName: currentUser.fullName,
        rating,
        comment: comment.trim(),
        createdAt: new Date().toISOString(),
      };
      const allReviews = [nextReview, ...otherReviews];
      const forResource = allReviews.filter((r) => r.resourceId === resourceId);
      const avg =
        forResource.reduce((sum, r) => sum + r.rating, 0) / Math.max(forResource.length, 1);

      return {
        ...prev,
        reviews: allReviews,
        resources: prev.resources.map((res) =>
          res.id === resourceId
            ? {
                ...res,
                avgRating: Number(avg.toFixed(1)),
                reviewsCount: forResource.length,
              }
            : res
        ),
      };
    });
    pushToast('Review submitted', 'success');
  };

  const submitReport = async (resourceId: string, reason: string, details: string) => {
    if (!currentUser) {
      openAuthModal('login');
      return;
    }
    const target = state.resources.find((r) => r.id === resourceId);
    if (!target) return;

    if (isSupabaseConfigured && supabase) {
      await supabase.from('reports').insert({
        resource_id: resourceId,
        reporter_id: currentUser.id,
        reason,
        details,
      });
    }

    const newReport: ReportItem = {
      id: `rep-${Date.now()}`,
      resourceId,
      resourceTitle: target.title,
      reporterId: currentUser.id,
      reporterName: currentUser.fullName,
      reason,
      details,
      status: 'open',
      createdAt: new Date().toISOString(),
    };

    const adminNotifs: NotificationItem[] = state.users
      .filter((u) => u.role === 'admin')
      .map((adm) => ({
        id: `notif-${Date.now()}-${adm.id}`,
        userId: adm.id,
        title: 'Content Report Submitted',
        message: `"${target.title}" was flagged for: ${reason}`,
        type: 'warning',
        isRead: false,
        createdAt: new Date().toISOString(),
      }));

    setState((prev) => ({
      ...prev,
      reports: [newReport, ...prev.reports],
      notifications: [...adminNotifs, ...prev.notifications],
    }));
    pushToast('Report sent to moderators', 'info');
  };

  const moderateResource = async (resourceId: string, status: ResourceStatus) => {
    const target = state.resources.find((r) => r.id === resourceId);
    if (!target) return;

    if (isSupabaseConfigured && supabase) {
      await supabase.from('resources').update({ status }).eq('id', resourceId);
    }

    const uploaderNotif: NotificationItem = {
      id: `notif-${Date.now()}`,
      userId: target.uploaderId,
      title: status === 'approved' ? 'Resource Approved' : 'Resource Rejected',
      message:
        status === 'approved'
          ? `Your upload "${target.title}" is now live in Explore.`
          : `Your upload "${target.title}" was not approved by moderators.`,
      type: status === 'approved' ? 'success' : 'warning',
      isRead: false,
      createdAt: new Date().toISOString(),
    };

    setState((prev) => ({
      ...prev,
      resources: prev.resources.map((r) => (r.id === resourceId ? { ...r, status } : r)),
      notifications: [uploaderNotif, ...prev.notifications],
    }));
    pushToast(`Resource marked as ${status}`, status === 'approved' ? 'success' : 'info');
  };

  const resolveReport = (reportId: string, status: 'resolved' | 'dismissed') => {
    setState((prev) => ({
      ...prev,
      reports: prev.reports.map((rep) => (rep.id === reportId ? { ...rep, status } : rep)),
    }));
    pushToast(`Report ${status}`, 'info');
  };

  const toggleUserActive = (userId: string) => {
    if (currentUser?.id === userId) {
      pushToast('You cannot suspend your own active session', 'error');
      return;
    }
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.id === userId ? { ...u, isActive: !u.isActive } : u)),
    }));
    pushToast('Student account status updated', 'info');
  };

  const toggleUserRole = (userId: string) => {
    if (currentUser?.id === userId) {
      pushToast('Cannot change your own role while signed in', 'error');
      return;
    }
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id === userId ? { ...u, role: u.role === 'admin' ? 'student' : 'admin' } : u
      ),
    }));
    pushToast('User role updated', 'info');
  };

  const markNotificationRead = (notificationId: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.id === notificationId ? { ...n, isRead: true } : n
      ),
    }));
  };

  const markAllNotificationsRead = () => {
    if (!currentUser) return;
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.userId === currentUser.id ? { ...n, isRead: true } : n
      ),
    }));
  };

  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState({
      users: INITIAL_USERS,
      currentUserId: INITIAL_USERS[0].id,
      resources: INITIAL_RESOURCES,
      bookmarksByUser: {
        'stu-1': ['res-2', 'res-6'],
        'adm-1': ['res-1'],
      },
      downloads: INITIAL_DOWNLOADS,
      reviews: INITIAL_REVIEWS,
      reports: INITIAL_REPORTS,
      notifications: INITIAL_NOTIFICATIONS,
      recentlyViewedByUser: {
        'stu-1': ['res-2', 'res-1'],
      },
    });
    pushToast('Demo workspace reset to initial dataset', 'info');
  };

  return (
    <AppContext.Provider
      value={{
        isLiveBackend: isSupabaseConfigured,
        theme,
        toggleTheme,
        activeView,
        setActiveView,
        globalSearch,
        setGlobalSearch,
        currentUser,
        users: state.users,
        resources: state.resources,
        bookmarks,
        downloads: state.downloads,
        reviews: state.reviews,
        reports: state.reports,
        notifications: userNotifications,
        recentlyViewedIds,
        previewResource,
        openPreview,
        closePreview,
        authModalOpen,
        authModalMode,
        openAuthModal,
        closeAuthModal,
        login,
        register,
        sendPasswordReset,
        logout,
        switchDemoRole,
        updateProfile,
        uploadResource,
        deleteResource,
        downloadResource,
        toggleBookmark,
        submitReview,
        submitReport,
        moderateResource,
        resolveReport,
        toggleUserActive,
        toggleUserRole,
        markNotificationRead,
        markAllNotificationsRead,
        toasts,
        pushToast,
        resetDemoData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}

export function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return '0 KB';
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function formatDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}
