export type UserRole = 'student' | 'admin';

export type ResourceCategory = 'Notes' | 'Assignments' | 'PYQs' | 'Practical Files';

export type ResourceStatus = 'approved' | 'pending' | 'rejected';

export type AppView =
  | 'dashboard'
  | 'explore'
  | 'upload'
  | 'bookmarks'
  | 'downloads'
  | 'profile'
  | 'admin';

export type ThemeMode = 'light' | 'dark';

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  college: string;
  course: string;
  branch: string;
  semester: number;
  bio: string;
  avatarUrl: string;
  isActive: boolean;
  createdAt: string;
}

export interface StudyResource {
  id: string;
  title: string;
  description: string;
  subject: string;
  subjectCode: string;
  category: ResourceCategory;
  college: string;
  course: string;
  branch: string;
  semester: number;
  fileName: string;
  fileUrl: string;
  fileSizeBytes: number;
  fileType: string;
  status: ResourceStatus;
  downloadsCount: number;
  avgRating: number;
  reviewsCount: number;
  uploaderId: string;
  uploaderName: string;
  createdAt: string;
  previewHighlights?: string[];
}

export interface ResourceReview {
  id: string;
  resourceId: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface DownloadRecord {
  id: string;
  userId: string;
  resourceId: string;
  resourceTitle: string;
  subject: string;
  category: ResourceCategory;
  fileSizeBytes: number;
  downloadedAt: string;
}

export interface ReportItem {
  id: string;
  resourceId: string;
  resourceTitle: string;
  reporterId: string;
  reporterName: string;
  reason: string;
  details: string;
  status: 'open' | 'resolved' | 'dismissed';
  createdAt: string;
}

export interface NotificationItem {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning';
  isRead: boolean;
  createdAt: string;
}

export const COLLEGES = [
  'National Institute of Technology',
  'Delhi Technological University',
  'Vellore Institute of Technology',
  'College of Engineering Pune',
] as const;

export const COURSES = ['B.Tech', 'B.E.', 'BCA', 'MCA', 'M.Tech'] as const;

export const BRANCHES = [
  'Computer Science',
  'Information Technology',
  'Electronics & Communication',
  'Mechanical Engineering',
  'Civil Engineering',
  'Data Science & AI',
] as const;

export const SEMESTERS = [1, 2, 3, 4, 5, 6, 7, 8] as const;

export const CATEGORIES: ResourceCategory[] = [
  'Notes',
  'Assignments',
  'PYQs',
  'Practical Files',
];
