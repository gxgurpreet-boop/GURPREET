// src/pages/AdminDashboard.tsx
import React, { useState, useEffect } from 'react';
import {
  ShieldAlert,
  Users,
  BookOpen,
  Eye,
  CheckCircle,
  XCircle,
  Flag,
  AlertTriangle,
  Search,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { getAdminStats, getReportsList, resolveReport } from '../services/analyticsService';
import { Badge } from '../components/ui/Badge';
import { LoadingState } from '../components/ui/LoadingState';
import { formatNumber, formatDate } from '../lib/utils';
import { useToast } from '../components/ui/ToastContext';

export const AdminDashboard: React.FC = () => {
  const { profile } = useAuth();
  const { success, error } = useToast();
  const [stats, setStats] = useState<any>(null);
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<'pending' | 'resolved' | 'dismissed'>('pending');

  const loadData = async () => {
    try {
      setLoading(true);
      const [s, r] = await Promise.all([getAdminStats(), getReportsList()]);
      setStats(s);
      setReports(r);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleResolve = async (id: string, action: 'resolved' | 'dismissed') => {
    try {
      await resolveReport(id, action);
      success(`Report marked as ${action}`);
      setReports((prev) =>
        prev.map((rep) => (rep.id === id ? { ...rep, status: action } : rep))
      );
    } catch (err: any) {
      error(err.message);
    }
  };

  if (loading) {
    return <LoadingState message="Loading Admin & Moderation Console..." className="min-h-[70vh]" />;
  }

  const filteredReports = reports.filter((r) => r.status === filterStatus);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 pb-16">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white">Platform Moderation</h1>
            <Badge variant="purple">ADMIN SECURE ZONE</Badge>
          </div>
          <p className="text-xs sm:text-sm text-zinc-400 mt-1">
            Monitor community safety, review content reports, and enforce MangaVerse publishing guidelines.
          </p>
        </div>
      </div>

      {/* Global Stats */}
      {stats && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-5 bg-zinc-900/80 border border-zinc-800 rounded-2xl space-y-1">
            <div className="flex items-center justify-between text-zinc-400">
              <span className="text-xs font-medium">Registered Users</span>
              <Users className="w-4 h-4 text-indigo-400" />
            </div>
            <div className="text-2xl font-bold text-white">{formatNumber(stats.totalUsers)}</div>
            <span className="text-[11px] text-zinc-400 font-medium">
              {stats.creatorsCount} verified creators
            </span>
          </div>

          <div className="p-5 bg-zinc-900/80 border border-zinc-800 rounded-2xl space-y-1">
            <div className="flex items-center justify-between text-zinc-400">
              <span className="text-xs font-medium">Manga Titles</span>
              <BookOpen className="w-4 h-4 text-purple-400" />
            </div>
            <div className="text-2xl font-bold text-white">{stats.totalManga}</div>
            <span className="text-[11px] text-zinc-400 font-medium">
              {stats.totalChapters} published chapters
            </span>
          </div>

          <div className="p-5 bg-zinc-900/80 border border-zinc-800 rounded-2xl space-y-1">
            <div className="flex items-center justify-between text-zinc-400">
              <span className="text-xs font-medium">Pending Moderation</span>
              <Flag className="w-4 h-4 text-rose-400" />
            </div>
            <div className="text-2xl font-bold text-rose-400">{stats.pendingReports}</div>
            <span className="text-[11px] text-zinc-400 font-medium">Items requiring review</span>
          </div>

          <div className="p-5 bg-zinc-900/80 border border-zinc-800 rounded-2xl space-y-1">
            <div className="flex items-center justify-between text-zinc-400">
              <span className="text-xs font-medium">All-Time Reads</span>
              <Eye className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="text-2xl font-bold text-white">{formatNumber(stats.totalReads)}</div>
            <span className="text-[11px] text-emerald-400 font-medium">Verified views</span>
          </div>
        </div>
      )}

      {/* Moderation Queue */}
      <div className="space-y-4">
        <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-indigo-400" />
            <span>Reported Content Queue</span>
          </h2>

          <div className="flex items-center gap-2">
            {(['pending', 'resolved', 'dismissed'] as const).map((status) => (
              <button
                key={status}
                onClick={() => setFilterStatus(status)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-colors ${
                  filterStatus === status
                    ? 'bg-indigo-600 text-white'
                    : 'bg-zinc-900 text-zinc-400 hover:text-white border border-zinc-800'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        {filteredReports.length === 0 ? (
          <div className="p-12 text-center bg-zinc-900/40 border border-zinc-800 rounded-2xl">
            <CheckCircle className="w-10 h-10 text-emerald-400 mx-auto mb-2" />
            <h3 className="text-sm font-semibold text-white">Queue Clear</h3>
            <p className="text-xs text-zinc-400 mt-1">No {filterStatus} reports to display.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredReports.map((report) => (
              <div
                key={report.id}
                className="p-5 bg-zinc-900/80 border border-zinc-800 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <Badge variant="warning">{report.reason?.toUpperCase() || 'FLAG'}</Badge>
                    <span className="text-xs font-semibold text-white">
                      Target: {report.target_title || report.target_id} ({report.target_type})
                    </span>
                  </div>
                  <p className="text-xs text-zinc-300">
                    "{report.details?.description || report.reason}"
                  </p>
                  <p className="text-[11px] text-zinc-500">
                    Reported by @{report.reporter_username} • {formatDate(report.created_at)}
                  </p>
                </div>

                {report.status === 'pending' && (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleResolve(report.id, 'resolved')}
                      className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-xl flex items-center gap-1 shadow-sm"
                    >
                      <CheckCircle className="w-3.5 h-3.5" />
                      <span>Take Down / Resolve</span>
                    </button>
                    <button
                      onClick={() => handleResolve(report.id, 'dismissed')}
                      className="px-3.5 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-medium rounded-xl flex items-center gap-1"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      <span>Dismiss</span>
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
