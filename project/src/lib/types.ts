export type Lang = 'en' | 'bn';
export type Theme = 'dark' | 'light' | 'comfort';

export interface Client {
  id: string;
  name: string;
  company: string | null;
  website: string | null;
  email: string | null;
  phone: string | null;
  status: string;
  requirements: string | null;
  fee: number;
  avatar_color: string;
  created_at: string;
}

export interface Keyword {
  id: string;
  client_id: string;
  keyword: string;
  position: number;
  prev_position: number;
  volume: number;
  url: string | null;
}

export interface Backlink {
  id: string;
  client_id: string;
  source_url: string;
  target_url: string | null;
  da: number;
  dr: number;
  status: 'new' | 'live' | 'lost';
  spam: boolean;
  anchor: string | null;
}

export interface AuditIssue {
  title: string;
  severity: 'critical' | 'warning' | 'info';
  count: number;
}

export interface Audit {
  id: string;
  client_id: string;
  title: string;
  health_score: number;
  issues: AuditIssue[];
  created_at: string;
}

export interface ContentItem {
  id: string;
  client_id: string;
  title: string;
  type: string;
  status: 'draft' | 'review' | 'published';
  assignee: string | null;
  due_date: string | null;
}

export interface Task {
  id: string;
  client_id: string;
  title: string;
  requirement: string | null;
  status: 'pending' | 'in-progress' | 'done';
  priority: 'low' | 'medium' | 'high';
  assignee: string | null;
  due_date: string | null;
  time_logs?: TimeLog[];
}

export interface TimeLog {
  id: string;
  task_id: string;
  log_date: string;
  hours: number;
  note: string | null;
}

export interface Transaction {
  id: string;
  client_id: string;
  amount: number;
  tx_date: string;
  method: string | null;
  note: string | null;
}

export interface Note {
  id: string;
  title: string;
  body: string | null;
  pinned: boolean;
  created_at: string;
}

export interface Notification {
  id: string;
  title: string;
  body: string | null;
  type: string;
  read: boolean;
  created_at: string;
}

export interface DbRow { id: string }

export function isDbData<T>(res: { data: T | null; error: { message: string } | null }): T {
  if (res.error) throw new Error(res.error.message);
  return (res.data ?? []) as T;
}
