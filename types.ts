export enum EmailSource {
  GMAIL = 'Gmail',
  OUTLOOK = 'Outlook',
}

export enum EmailCategory {
  URGENT = 'Urgent',
  APPROVAL_REQUIRED = 'Approval',
  INFORMATION = 'Information',
  MEETING = 'Meeting',
  SPAM_LOW_PRIORITY = 'Low Priority',
  UNPROCESSED = 'Unprocessed',
}

export interface EmailAnalysis {
  summary: string;
  category: EmailCategory;
  priorityScore: number; // 0-100
  actionRequired: boolean;
  suggestedAction?: string;
  deadline?: string;
  isPrecisionCritical: boolean; // Flag for "Must not miss"
}

export interface Email {
  id: string;
  source: EmailSource;
  from: string;
  fromName: string;
  subject: string;
  body: string;
  receivedAt: Date;
  isRead: boolean;
  analysis?: EmailAnalysis;
  isProcessing?: boolean;
}

export interface AppState {
  emails: Email[];
  selectedEmailId: string | null;
  filter: EmailCategory | 'All';
  isProcessingAll: boolean;
}

export type ProcessingStatus = 'idle' | 'processing' | 'completed' | 'error';
