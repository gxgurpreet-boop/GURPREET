// src/services/analyticsService.ts
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { UserReport } from '../types/user';
import { getStoredItem, setStoredItem } from '../lib/utils';
import { ReportInput } from '../lib/validations';

const REPORTS_STORAGE_KEY = 'mangaverse_reports';

const DEFAULT_REPORTS: UserReport[] = [
  {
    id: 'rep-01',
    reporter_id: 'usr-ayumi-02',
    reporter_username: 'ayumi_tales',
    target_type: 'manga',
    target_id: 'manga-01',
    target_title: 'Moonlit Ronin',
    reason: 'inappropriate',
    description: 'Please review content rating tags for younger audiences in chapter 2.',
    status: 'pending',
    reviewed_by: null,
    created_at: new Date(Date.now() - 172800000).toISOString(),
    updated_at: new Date(Date.now() - 172800000).toISOString(),
  },
  {
    id: 'rep-02',
    reporter_id: 'usr-kenji-01',
    reporter_username: 'kenji_art',
    target_type: 'comment',
    target_id: 'cmt-spam-9',
    target_title: 'External link promotion',
    reason: 'spam',
    description: 'Suspicious bot account posting external links repeatedly in discussion thread.',
    status: 'resolved',
    reviewed_by: 'usr-admin-01',
    created_at: new Date(Date.now() - 432000000).toISOString(),
    updated_at: new Date(Date.now() - 86400000).toISOString(),
  },
];

export async function submitReport(
  reporterId: string,
  reporterUsername: string,
  targetType: string,
  targetId: string,
  targetTitle: string,
  input: ReportInput
): Promise<UserReport> {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase
      .from('reports')
      .insert({
        reporter_id: reporterId,
        target_type: targetType,
        target_id: targetId,
        reason: input.reason,
        description: input.description,
        status: 'pending',
      })
      .select()
      .single();

    if (error) throw error;
    return data as any;
  }

  const newReport: UserReport = {
    id: `rep-${Date.now()}`,
    reporter_id: reporterId,
    reporter_username: reporterUsername,
    target_type: targetType,
    target_id: targetId,
    target_title: targetTitle,
    reason: input.reason,
    description: input.description,
    status: 'pending',
    reviewed_by: null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  const reports = getStoredItem<UserReport[]>(REPORTS_STORAGE_KEY, DEFAULT_REPORTS);
  setStoredItem(REPORTS_STORAGE_KEY, [newReport, ...reports]);
  return newReport;
}

export async function getReports(status = 'all'): Promise<UserReport[]> {
  if (isSupabaseConfigured) {
    let query = supabase.from('reports').select('*, reporter:profiles(*)');
    if (status !== 'all') query = query.eq('status', status as any);
    const { data, error } = await query;
    if (error) return [];
    return (data as any) || [];
  }

  const reports = getStoredItem<UserReport[]>(REPORTS_STORAGE_KEY, DEFAULT_REPORTS);
  if (status !== 'all') {
    return reports.filter((r) => r.status === status);
  }
  return reports;
}

export const getReportsList = getReports;

export async function updateReportStatus(
  reportId: string,
  status: 'pending' | 'reviewed' | 'resolved' | 'rejected',
  adminId: string
): Promise<void> {
  if (isSupabaseConfigured) {
    await supabase
      .from('reports')
      .update({
        status,
        reviewed_by: adminId,
        updated_at: new Date().toISOString(),
      })
      .eq('id', reportId);
    return;
  }

  const reports = getStoredItem<UserReport[]>(REPORTS_STORAGE_KEY, DEFAULT_REPORTS);
  const updated = reports.map((r) =>
    r.id === reportId ? { ...r, status, reviewed_by: adminId, updated_at: new Date().toISOString() } : r
  );
  setStoredItem(REPORTS_STORAGE_KEY, updated);
}

export const resolveReport = async (reportId: string, adminId: string) => {
  return updateReportStatus(reportId, 'resolved', adminId);
};

export async function getCreatorAnalytics(creatorId: string) {
  return {
    totalReads: 313500,
    totalLikes: 42700,
    followersCount: 14200,
    publishedMangaCount: 2,
    publishedChaptersCount: 20,
    dailyViews: [
      { date: 'Mon', views: 12400 },
      { date: 'Tue', views: 14800 },
      { date: 'Wed', views: 16200 },
      { date: 'Thu', views: 19100 },
      { date: 'Fri', views: 24500 },
      { date: 'Sat', views: 32000 },
      { date: 'Sun', views: 28400 },
    ],
    trafficSources: [
      { name: 'Browse & Discover', percent: 54 },
      { name: 'Direct & Bookmarks', percent: 28 },
      { name: 'Creator Profile', percent: 12 },
      { name: 'External Referrals', percent: 6 },
    ],
  };
}

export async function getAdminStats() {
  const reps = await getReports('all');
  const pendingCount = reps.filter((r) => r.status === 'pending').length;
  return {
    totalUsers: 8420,
    activeCreators: 340,
    totalManga: 1240,
    totalChapters: 18900,
    totalBooks: 480,
    pendingReportsCount: pendingCount,
    serverHealth: 'Optimal (99.98% Uptime)',
  };
}
