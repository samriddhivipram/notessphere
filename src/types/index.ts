// src/types/index.ts
// Central type definitions for NotesSphere

export type Role = 'STUDENT' | 'TEACHER' | 'ADMIN';

export type NoteStatus = 'PENDING_REVIEW' | 'APPROVED' | 'REJECTED' | 'REMOVED';

export type NoteType = 'STUDENT_UPLOAD' | 'TEACHER_LECTURE';

export type RequestStatus = 'OPEN' | 'FULFILLED' | 'CLOSED';

// ─────────────────────────────────────────────
// AUTH
// ─────────────────────────────────────────────

export interface JWTPayload {
  sub: string;       // user ID
  email: string;
  role: Role;
  name: string;
  iat?: number;
  exp?: number;
}

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: Role;
  institution?: string | null;
  avatarUrl?: string | null;
  emailVerified: boolean;
  isSuspended: boolean;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  name: string;
  role?: Role;
  institution?: string;
}

export interface AuthResponse {
  token: string;
  user: AuthUser;
  expiresAt: string;
}

// ─────────────────────────────────────────────
// NOTES
// ─────────────────────────────────────────────

export interface Subject {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  color: string;
}

export interface TopicTag {
  id: string;
  name: string;
  slug: string;
  subjectId: string;
}

export interface NoteAuthor {
  id: string;
  name: string;
  role: Role;
  avatarUrl?: string | null;
  institution?: string | null;
}

export interface NoteListItem {
  id: string;
  title: string;
  description: string;
  status: NoteStatus;
  noteType: NoteType;
  fileName: string;
  fileMimeType: string;
  fileSizeBytes: number;
  pageCount?: number | null;
  downloadCount: number;
  viewCount: number;
  isPublic: boolean;
  subject: Subject;
  uploader: NoteAuthor;
  tags: TopicTag[];
  averageRating: number;
  ratingCount: number;
  commentCount: number;
  isBookmarked?: boolean;
  userRating?: number | null;
  publishedAt?: string | null;
  createdAt: string;
}

export interface NoteDetail extends NoteListItem {
  fileUrl?: string;           // presigned URL (short-lived)
  shareToken?: string;
  rejectionReason?: string | null;
  removalReason?: string | null;
  reviewer?: NoteAuthor | null;
  reviewedAt?: string | null;
  comments: Comment[];
}

export interface Comment {
  id: string;
  text: string;
  isTeacher: boolean;
  author: NoteAuthor;
  parentId?: string | null;
  replies?: Comment[];
  createdAt: string;
  updatedAt: string;
}

export interface Rating {
  id: string;
  stars: number;
  noteId: string;
  userId: string;
  createdAt: string;
}

export interface Bookmark {
  id: string;
  noteId: string;
  userId: string;
  note: NoteListItem;
  createdAt: string;
}

// ─────────────────────────────────────────────
// REQUESTS
// ─────────────────────────────────────────────

export interface NoteRequest {
  id: string;
  title: string;
  description?: string | null;
  status: RequestStatus;
  voteCount: number;
  subject?: Subject | null;
  requestedBy: NoteAuthor;
  fulfilledBy?: NoteAuthor | null;
  fulfilledNoteId?: string | null;
  createdAt: string;
  updatedAt: string;
}

// ─────────────────────────────────────────────
// ADMIN
// ─────────────────────────────────────────────

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: Role;
  institution?: string | null;
  isActive: boolean;
  isSuspended: boolean;
  suspensionReason?: string | null;
  emailVerified: boolean;
  uploadCount: number;
  downloadCount: number;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  action: string;
  entityType?: string | null;
  entityId?: string | null;
  metadata?: Record<string, unknown> | null;
  ipAddress?: string | null;
  userId?: string | null;
  user?: { name: string; email: string } | null;
  createdAt: string;
}

export interface AnalyticsSummary {
  totalUsers: number;
  totalNotes: number;
  totalDownloads: number;
  totalApproved: number;
  totalPending: number;
  totalRejected: number;
  approvalRate: number;
  notesBySubject: { subject: string; count: number }[];
  downloadsOverTime: { date: string; downloads: number }[];
  uploadsOverTime: { date: string; uploads: number }[];
  topNotes: NoteListItem[];
  newUsersThisWeek: number;
}

// ─────────────────────────────────────────────
// NOTIFICATIONS
// ─────────────────────────────────────────────

export interface Notification {
  id: string;
  type: string;
  title: string;
  body: string;
  isRead: boolean;
  metadata?: Record<string, unknown> | null;
  createdAt: string;
}

export interface NotificationPreferences {
  emailOnApproval: boolean;
  emailOnRejection: boolean;
  emailOnComment: boolean;
  emailOnDownload: boolean;
  weeklyDigest: boolean;
}

// ─────────────────────────────────────────────
// API RESPONSES
// ─────────────────────────────────────────────

export interface ApiResponse<T = void> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

// ─────────────────────────────────────────────
// UPLOAD
// ─────────────────────────────────────────────

export const ALLOWED_MIME_TYPES = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'image/png',
  'image/jpeg',
] as const;

export type AllowedMimeType = (typeof ALLOWED_MIME_TYPES)[number];

export const MAX_FILE_SIZE_BYTES = 50 * 1024 * 1024; // 50 MB
