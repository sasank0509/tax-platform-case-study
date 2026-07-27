export type Role =
  | "client"
  | "business_owner"
  | "preparer"
  | "reviewer"
  | "admin"
  | "seasonal_staff";

export type DataState = "ai_generated" | "verified" | "locked" | "editable" | "needs_review";

export type ReturnStatus =
  | "not_started"
  | "gathering_documents"
  | "in_preparation"
  | "pending_review"
  | "client_action_needed"
  | "ready_to_file"
  | "filed";

export interface User {
  id: string;
  name: string;
  roles: Role[];
  title: string;
  avatarInitials: string;
  firmEmployeeWithOwnReturn?: boolean;
}

export interface DocumentSourceRegion {
  page: number;
  label: string; // e.g. "Box 1 - Wages"
  boundingBox: { x: number; y: number; w: number; h: number }; // percentages
  rawText: string;
}

export interface SourceDocument {
  id: string;
  name: string;
  type: "W-2" | "1099-INT" | "1099-NEC" | "1098" | "K-1" | "Receipt" | "Prior Year Return";
  uploadedBy: string;
  uploadedAt: string;
  pages: number;
  regions: DocumentSourceRegion[];
  returnId: string;
}

export interface FieldTransformation {
  step: string;
  detail: string;
}

export interface ReturnField {
  id: string;
  label: string; // "Form 1040, Line 1a - Wages"
  value: string;
  dataState: DataState;
  confidence?: number; // 0-1, only for ai_generated/needs_review
  sourceDocumentId?: string;
  sourceRegionLabel?: string;
  transformations?: FieldTransformation[];
}

export interface AIInsight {
  id: string;
  fieldId?: string;
  kind: "recommendation" | "warning" | "extraction" | "correction_suggestion";
  summary: string;
  reasoning: string;
  evidence: string[];
  confidence: number;
  suggestedAction: string;
  status: "unreviewed" | "accepted" | "corrected" | "dismissed";
}

export interface TaskItem {
  id: string;
  returnId: string;
  title: string;
  owner: "client" | "preparer" | "reviewer";
  ownerName: string;
  dueDate?: string;
  urgency: "low" | "medium" | "high";
  status: "open" | "blocked" | "done";
  linkedDocumentId?: string;
  linkedMessageId?: string;
}

export interface Message {
  id: string;
  returnId: string;
  threadId: string;
  authorId: string;
  authorName: string;
  visibility: "internal" | "client_visible";
  body: string;
  timestamp: string;
  linkedDocumentId?: string;
  linkedFieldId?: string;
  linkedTaskId?: string;
}

export interface Thread {
  id: string;
  returnId: string;
  subject: string;
  linkedDocumentId?: string;
  linkedIssue?: string;
  owner: string;
  ownerRole: Role;
  status: "open" | "waiting_on_client" | "waiting_on_firm" | "resolved";
}

export interface TaxReturn {
  id: string;
  clientName: string;
  entityType: "Individual" | "Business";
  taxYear: number;
  status: ReturnStatus;
  assignedPreparer: string;
  assignedReviewer?: string;
  dueDate: string;
  urgency: "low" | "medium" | "high";
  blockingReason?: string;
  progressPct: number;
  fields: ReturnField[];
}
