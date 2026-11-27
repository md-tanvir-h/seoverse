import { supabase } from './supabase';
import type { Client } from './types';

const ISO = (d: Date) => d.toISOString().slice(0, 10);
const daysFromNow = (n: number) => { const d = new Date(); d.setDate(d.getDate() + n); return ISO(d); };

const uid = () => crypto.randomUUID();

export async function seedIfEmpty() {
  const { count, error } = await supabase.from('clients').select('id', { count: 'exact', head: true });
  if (error || (count ?? 0) > 0) return;

  const clients = [
    { id: uid(), name: 'Rahim Uddin', company: 'DhakaTravels', website: 'https://dhakatravels.com', email: 'rahim@dhakatravels.com', phone: '+880 171 000 0001', status: 'active', requirements: 'Rank for "bangladesh tour package" in top 3. Need 8 blog posts/month. Focus on BD + India routes.', fee: 45000, avatar_color: '#5b76f4' },
    { id: uid(), name: 'Sara Ahmed', company: 'GlowSkin BD', website: 'https://glowskinbd.com', email: 'sara@glowskinbd.com', phone: '+880 181 000 0002', status: 'active', requirements: 'E-commerce SEO: optimize 120 product pages, fix duplicate meta, build 20 links/month.', fee: 60000, avatar_color: '#00c979' },
    { id: uid(), name: 'Tanvir Hasan', company: 'EduSpark', website: 'https://eduspark.com.bd', email: 'tanvir@eduspark.com.bd', phone: '+880 191 000 0003', status: 'active', requirements: 'Local SEO for 3 campuses. Google Business Profile optimization + review strategy.', fee: 38000, avatar_color: '#f59e0b' },
    { id: uid(), name: 'Nusrat Jahan', company: 'FreshMart', website: 'https://freshmart.com.bd', email: 'nusrat@freshmart.com.bd', phone: '+880 161 000 0004', status: 'paused', requirements: 'Paused until new site launches in March. Resume with full technical audit.', fee: 30000, avatar_color: '#ef4444' },
  ];
  const { data: cl, error: e1 } = await supabase.from('clients').insert(clients).select();
  if (e1 || !cl) return;
  const [c1, c2, c3, c4] = cl as Client[];

  const kwSets: Record<string, Array<[string, number, number, number]>> = {
    [c1.id]: [['bangladesh tour package', 2, 5, 8100], ['sundarban tour 3 days', 1, 4, 5400], ['cox\u2019s bazar hotel booking', 4, 3, 6600], ['sajek valley tour cost', 3, 9, 2900], ['bangladesh honeymoon package', 7, 12, 1600], ['sylhet tea garden tour', 5, 5, 1300]],
    [c2.id]: [['vitamin c serum bd', 1, 3, 4400], ['sunscreen price in bangladesh', 2, 6, 9900], ['best moisturizer for oily skin', 6, 11, 3300], ['korean skincare bd', 1, 2, 8100], ['niacinamide serum bd', 3, 3, 1900]],
    [c3.id]: [['best english medium school dhaka', 8, 14, 6600], ['admission going on school bd', 4, 6, 2400], ['jsc result 2026 check', 12, 9, 14800], ['university admission coaching dhaka', 5, 8, 3600]],
    [c4.id]: [['online grocery shopping bd', 9, 7, 12200], ['fresh vegetables delivery dhaka', 6, 8, 2900]],
  };
  const kwRows = Object.entries(kwSets).flatMap(([cid, list]) =>
    list.map(([keyword, position, prev, volume]) => ({ id: uid(), client_id: cid, keyword, position, prev_position: prev, volume, url: 'https://example.com/page' })),
  );
  await supabase.from('keywords').insert(kwRows);

  const blRows: Record<string, unknown>[] = [
    { id: uid(), client_id: c1.id, source_url: 'https://travelblog.org/bangladesh-guide', target_url: 'https://dhakatravels.com/packages', da: 84, dr: 79, status: 'live', spam: false, anchor: 'BD tour packages' },
    { id: uid(), client_id: c1.id, source_url: 'https://nomadicnotes.com/asia', target_url: 'https://dhakatravels.com/blog', da: 72, dr: 68, status: 'new', spam: false, anchor: 'Sundarban tours' },
    { id: uid(), client_id: c1.id, source_url: 'http://cheap-links-directory.net', target_url: 'https://dhakatravels.com', da: 8, dr: 5, status: 'live', spam: true, anchor: 'cheap tickets' },
    { id: uid(), client_id: c1.id, source_url: 'https://lonelyplanet.com/bangladesh', target_url: 'https://dhakatravels.com', da: 91, dr: 88, status: 'lost', spam: false, anchor: 'Dhaka travel agency' },
    { id: uid(), client_id: c2.id, source_url: 'https://allure.com/skincare-guide', target_url: 'https://glowskinbd.com/shop', da: 88, dr: 85, status: 'live', spam: false, anchor: 'Korean skincare BD' },
    { id: uid(), client_id: c2.id, source_url: 'https://reddit.com/r/BangladeshSkincare', target_url: 'https://glowskinbd.com', da: 95, dr: 92, status: 'new', spam: false, anchor: 'vitamin c serum' },
    { id: uid(), client_id: c2.id, source_url: 'https://beautydirectory-spam.info', target_url: 'https://glowskinbd.com', da: 4, dr: 2, status: 'live', spam: true, anchor: 'buy serum' },
    { id: uid(), client_id: c3.id, source_url: 'https://educhatter.com/schools-dhaka', target_url: 'https://eduspark.com.bd', da: 55, dr: 51, status: 'live', spam: false, anchor: 'best school Dhaka' },
    { id: uid(), client_id: c3.id, source_url: 'https://studyabroadportal.com/bd', target_url: 'https://eduspark.com.bd/admissions', da: 61, dr: 58, status: 'new', spam: false, anchor: 'admission coaching' },
    { id: uid(), client_id: c4.id, source_url: 'https://groceryweekly.com/apps-bd', target_url: 'https://freshmart.com.bd', da: 40, dr: 36, status: 'lost', spam: false, anchor: 'grocery delivery' },
  ];
  await supabase.from('backlinks').insert(blRows);

  await supabase.from('audits').insert([
    { id: uid(), client_id: c1.id, title: 'DhakaTravels — Full site audit (Nov)', health_score: 82, issues: [{ title: 'Missing meta descriptions', severity: 'warning', count: 23 }, { title: 'Broken internal links', severity: 'critical', count: 7 }, { title: 'Images without alt text', severity: 'warning', count: 41 }, { title: 'Slow LCP on mobile', severity: 'critical', count: 3 }] },
    { id: uid(), client_id: c2.id, title: 'GlowSkin BD — Product pages audit', health_score: 64, issues: [{ title: 'Duplicate title tags', severity: 'critical', count: 38 }, { title: 'Missing H1 tags', severity: 'warning', count: 12 }, { title: 'No product schema', severity: 'critical', count: 120 }] },
    { id: uid(), client_id: c3.id, title: 'EduSpark — Local SEO audit', health_score: 91, issues: [{ title: 'Inconsistent NAP citations', severity: 'warning', count: 9 }, { title: 'Missing FAQ schema', severity: 'info', count: 5 }] },
    { id: uid(), client_id: c4.id, title: 'FreshMart — Pre-launch audit', health_score: 47, issues: [{ title: 'No XML sitemap', severity: 'critical', count: 1 }, { title: '404 pages linked internally', severity: 'critical', count: 16 }, { title: 'Missing canonical tags', severity: 'warning', count: 54 }] },
  ]);

  await supabase.from('content_items').insert([
    { id: uid(), client_id: c1.id, title: '10 Best Honeymoon Resorts in Cox\u2019s Bazar', type: 'blog', status: 'published', assignee: 'Mim', due_date: daysFromNow(-6) },
    { id: uid(), client_id: c1.id, title: 'Sundarban Tour Packing Checklist', type: 'blog', status: 'review', assignee: 'Arif', due_date: daysFromNow(2) },
    { id: uid(), client_id: c1.id, title: 'Sajek Valley Travel Guide (Video)', type: 'video', status: 'draft', assignee: 'Mim', due_date: daysFromNow(5) },
    { id: uid(), client_id: c2.id, title: 'Vitamin C vs Niacinamide: Which One?', type: 'blog', status: 'review', assignee: 'Sadia', due_date: daysFromNow(1) },
    { id: uid(), client_id: c2.id, title: 'Winter Skincare Routine for BD Weather', type: 'blog', status: 'draft', assignee: 'Sadia', due_date: daysFromNow(4) },
    { id: uid(), client_id: c2.id, title: 'Sunscreen SPF Guide — Infographic', type: 'infographic', status: 'draft', assignee: 'Rafi', due_date: daysFromNow(8) },
    { id: uid(), client_id: c3.id, title: 'Admission Season Landing Page Copy', type: 'landing', status: 'published', assignee: 'Arif', due_date: daysFromNow(-3) },
    { id: uid(), client_id: c3.id, title: 'Scholarship Opportunities 2026', type: 'blog', status: 'draft', assignee: 'Mim', due_date: daysFromNow(6) },
  ]);

  const taskRows = [
    { id: uid(), client_id: c1.id, title: 'Build 10 travel backlinks', requirement: 'DA 40+ only. Mix of guest posts and niche edits. Avoid directories.', status: 'in-progress', priority: 'high', assignee: 'Arif', due_date: daysFromNow(3) },
    { id: uid(), client_id: c1.id, title: 'Optimize 5 package landing pages', requirement: 'Add FAQ schema, compress hero images, rewrite meta titles.', status: 'pending', priority: 'medium', assignee: 'Mim', due_date: daysFromNow(6) },
    { id: uid(), client_id: c2.id, title: 'Fix duplicate meta on 120 products', requirement: 'Use template: {Product} — Buy Online BD | GlowSkin. Max 60 chars.', status: 'in-progress', priority: 'high', assignee: 'Sadia', due_date: daysFromNow(2) },
    { id: uid(), client_id: c2.id, title: 'Add product schema markup', requirement: 'JSON-LD Product + Offer + AggregateRating on all product URLs.', status: 'pending', priority: 'high', assignee: 'Rafi', due_date: daysFromNow(7) },
    { id: uid(), client_id: c3.id, title: 'GBP posts for 3 campuses', requirement: '2 posts/week per campus with admission-season CTAs.', status: 'done', priority: 'medium', assignee: 'Arif', due_date: daysFromNow(-4) },
    { id: uid(), client_id: c3.id, title: 'Citation cleanup — top 15 directories', requirement: 'Ensure exact NAP match with website footer.', status: 'pending', priority: 'low', assignee: 'Rafi', due_date: daysFromNow(10) },
    { id: uid(), client_id: c4.id, title: 'Prepare pre-launch audit presentation', requirement: 'Summarize audit + 90-day roadmap for the client meeting.', status: 'pending', priority: 'medium', assignee: 'Mim', due_date: daysFromNow(1) },
  ];
  const { data: tasks, error: e2 } = await supabase.from('tasks').insert(taskRows).select();
  if (!e2 && tasks) {
    const logs: Record<string, unknown>[] = [];
    (tasks as { id: string; title: string }[]).forEach((tk) => {
      const n = tk.title.includes('schema') ? 2 : 3;
      for (let i = 0; i < n; i++) {
        logs.push({ id: uid(), task_id: tk.id, log_date: daysFromNow(-i - 1), hours: 1 + ((i * 7) % 5) * 0.5, note: i === 0 ? 'Outreach & setup' : 'Progress work' });
      }
    });
    await supabase.from('time_logs').insert(logs);
  }

  const txRows: Record<string, unknown>[] = [];
  const fees: Record<string, number> = { [c1.id]: 45000, [c2.id]: 60000, [c3.id]: 38000, [c4.id]: 30000 };
  (Object.keys(fees) as string[]).forEach((cid) => {
    const methods = ['bKash', 'Bank transfer', 'Card'];
    for (let m = 0; m < 4; m++) {
      const d = new Date(); d.setMonth(d.getMonth() - m); d.setDate(5);
      txRows.push({ id: uid(), client_id: cid, amount: fees[cid], tx_date: ISO(d), method: methods[m % 3], note: `${m === 0 ? 'November' : 'Month ' + m} retainer` });
    }
  });
  await supabase.from('transactions').insert(txRows);

  await supabase.from('notes').insert([
    { id: uid(), title: 'Renewals in December', body: 'DhakaTravels contract ends Dec 15 — prepare case study before renewal call.', pinned: true },
    { id: uid(), title: 'Outreach template ideas', body: 'A/B test two subject lines for guest post outreach. Keep one BD-language version.', pinned: false },
    { id: uid(), title: 'Tool budget review', body: 'Check whether we can consolidate rank-tracking + crawl tools into one plan next quarter.', pinned: false },
  ]);

  await supabase.from('notifications').insert([
    { id: uid(), title: 'Task due tomorrow', body: '"Fix duplicate meta on 120 products" — GlowSkin BD', type: 'task', read: false },
    { id: uid(), title: 'Keyword entered top 3', body: '"sundarban tour 3 days" is now #1 for DhakaTravels', type: 'keyword', read: false },
    { id: uid(), title: 'Payment received', body: 'GlowSkin BD paid ৳60,000 via bKash', type: 'payment', read: false },
    { id: uid(), title: 'Audit finished', body: 'EduSpark local SEO audit scored 91/100', type: 'audit', read: true },
  ]);
}
