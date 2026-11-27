/*
# SEOverse - SEO Agency platform schema

1. New Tables (all single-tenant, shared workspace data):
- `clients`: agency clients — company name, contact, website, status, notes/requirements, project fee.
- `keywords`: tracked keywords per client with current position, previous position, search volume.
- `backlinks`: backlink records per client — source URL, DA/DR, spam flag, status (new/live/lost).
- `audits`: site audits per client — health score, issues JSON list, PDF export metadata.
- `content_items`: content calendar entries — title, client, type, status (draft/review/published), assignee, publish date.
- `tasks`: work items per client with requirement text, status, due date, assignee, time logs rollup.
- `time_logs`: hours logged per task (date, hours, note).
- `transactions`: money received per client (amount, date, method, note).
- `notes`: standalone notes section entries (title, body, pinned).
- `notifications`: in-app bell entries (title, body, type, read flag, link).
2. Security
- RLS enabled on all tables. Single-tenant shared workspace: policies allow anon + authenticated full CRUD (documented intentional).
- Grants: SELECT/INSERT/UPDATE/DELETE to anon + authenticated on all tables.
3. Notes
- All ids uuid default gen_random_uuid(). All timestamps default now().
- No user ownership scoping — this is one agency workspace, no sign-up separation requested beyond a login gate.
*/

CREATE TABLE IF NOT EXISTS clients (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  company text,
  website text,
  email text,
  phone text,
  status text NOT NULL DEFAULT 'active',
  requirements text,
  fee numeric DEFAULT 0,
  avatar_color text DEFAULT '#6366f1',
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS keywords (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id uuid REFERENCES clients(id) ON DELETE CASCADE,
  keyword text NOT NULL,
  position int DEFAULT 0,
  prev_position int DEFAULT 0,
  volume int DEFAULT 0,
  url text,
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS backlinks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id uuid REFERENCES clients(id) ON DELETE CASCADE,
  source_url text NOT NULL,
  target_url text,
  da int DEFAULT 0,
  dr int DEFAULT 0,
  status text NOT NULL DEFAULT 'new',
  spam boolean DEFAULT false,
  anchor text,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS audits (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id uuid REFERENCES clients(id) ON DELETE CASCADE,
  title text NOT NULL,
  health_score int DEFAULT 0,
  issues jsonb DEFAULT '[]'::jsonb,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS content_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id uuid REFERENCES clients(id) ON DELETE CASCADE,
  title text NOT NULL,
  type text DEFAULT 'blog',
  status text NOT NULL DEFAULT 'draft',
  assignee text,
  due_date date,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id uuid REFERENCES clients(id) ON DELETE CASCADE,
  title text NOT NULL,
  requirement text,
  status text NOT NULL DEFAULT 'pending',
  priority text DEFAULT 'medium',
  assignee text,
  due_date date,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS time_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id uuid REFERENCES tasks(id) ON DELETE CASCADE,
  log_date date NOT NULL DEFAULT CURRENT_DATE,
  hours numeric NOT NULL DEFAULT 0,
  note text,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id uuid REFERENCES clients(id) ON DELETE CASCADE,
  amount numeric NOT NULL DEFAULT 0,
  tx_date date NOT NULL DEFAULT CURRENT_DATE,
  method text,
  note text,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS notes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  body text,
  pinned boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  body text,
  type text DEFAULT 'info',
  read boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE keywords ENABLE ROW LEVEL SECURITY;
ALTER TABLE backlinks ENABLE ROW LEVEL SECURITY;
ALTER TABLE audits ENABLE ROW LEVEL SECURITY;
ALTER TABLE content_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE time_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON clients TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON keywords TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON backlinks TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON audits TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON content_items TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON tasks TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON time_logs TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON transactions TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON notes TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON notifications TO anon, authenticated;

DROP POLICY IF EXISTS "clients_public_crud" ON clients;
CREATE POLICY "clients_public_crud" ON clients FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "keywords_public_crud" ON keywords;
CREATE POLICY "keywords_public_crud" ON keywords FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "backlinks_public_crud" ON backlinks;
CREATE POLICY "backlinks_public_crud" ON backlinks FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "audits_public_crud" ON audits;
CREATE POLICY "audits_public_crud" ON audits FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "content_public_crud" ON content_items;
CREATE POLICY "content_public_crud" ON content_items FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "tasks_public_crud" ON tasks;
CREATE POLICY "tasks_public_crud" ON tasks FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "time_logs_public_crud" ON time_logs;
CREATE POLICY "time_logs_public_crud" ON time_logs FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "transactions_public_crud" ON transactions;
CREATE POLICY "transactions_public_crud" ON transactions FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "notes_public_crud" ON notes;
CREATE POLICY "notes_public_crud" ON notes FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "notifications_public_crud" ON notifications;
CREATE POLICY "notifications_public_crud" ON notifications FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);