// src/pages/CreatorAnalytics.tsx
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, BarChart2, TrendingUp, Eye, Heart, Users, Calendar } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { getCreatorAnalytics } from '../services/analyticsService';
import { formatNumber } from '../lib/utils';
import { LoadingState } from '../components/ui/LoadingState';

export const CreatorAnalytics: React.FC = () => {
  const { user } = useAuth();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      if (!user) return;
      try {
        setLoading(true);
        const res = await getCreatorAnalytics(user.id);
        setData(res);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [user]);

  if (loading) {
    return <LoadingState message="Loading performance analytics..." className="min-h-[70vh]" />;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 pb-16">
      <div className="flex items-center gap-3">
        <Link
          to="/creator"
          className="p-2 hover:bg-zinc-800 rounded-xl text-zinc-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-extrabold text-white">Audience & Readership Analytics</h1>
          <p className="text-xs text-zinc-400 mt-0.5">
            Real-time insights across your manga chapters, readership engagement, and growth.
          </p>
        </div>
      </div>

      {data && (
        <div className="space-y-8">
          {/* Top Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-5 bg-zinc-900/80 border border-zinc-800 rounded-2xl">
              <span className="text-xs text-zinc-400 font-medium">Monthly Views</span>
              <div className="text-3xl font-extrabold text-white mt-1">
                {formatNumber(data.totalReads)}
              </div>
              <span className="text-xs text-emerald-400 font-medium flex items-center gap-1 mt-2">
                <TrendingUp className="w-3.5 h-3.5" /> +18.4% vs last period
              </span>
            </div>

            <div className="p-5 bg-zinc-900/80 border border-zinc-800 rounded-2xl">
              <span className="text-xs text-zinc-400 font-medium">Community Followers</span>
              <div className="text-3xl font-extrabold text-white mt-1">
                {formatNumber(data.followersCount)}
              </div>
              <span className="text-xs text-emerald-400 font-medium flex items-center gap-1 mt-2">
                <TrendingUp className="w-3.5 h-3.5" /> +320 new this week
              </span>
            </div>

            <div className="p-5 bg-zinc-900/80 border border-zinc-800 rounded-2xl">
              <span className="text-xs text-zinc-400 font-medium">Reader Engagement Rate</span>
              <div className="text-3xl font-extrabold text-white mt-1">94.2%</div>
              <span className="text-xs text-indigo-400 font-medium mt-2 block">
                Average chapter completion rate
              </span>
            </div>
          </div>

          {/* Daily Views Bar Chart */}
          <div className="p-6 bg-zinc-900/80 border border-zinc-800 rounded-2xl space-y-4">
            <h3 className="font-bold text-white text-base">Weekly Reading Activity</h3>
            <div className="h-48 flex items-end justify-between gap-3 pt-6">
              {data.dailyViews?.map((day: any) => {
                const max = 35000;
                const heightPercent = Math.round((day.views / max) * 100);
                return (
                  <div key={day.date} className="flex-1 flex flex-col items-center gap-2 group">
                    <div className="text-[10px] text-zinc-400 opacity-0 group-hover:opacity-100 transition-opacity">
                      {formatNumber(day.views)}
                    </div>
                    <div className="w-full bg-zinc-800 hover:bg-indigo-600 rounded-t-xl transition-all relative">
                      <div
                        className="bg-indigo-500 hover:bg-indigo-400 rounded-t-xl transition-all"
                        style={{ height: `${heightPercent * 1.5}px` }}
                      />
                    </div>
                    <span className="text-xs font-semibold text-zinc-400">{day.date}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Traffic Sources */}
          <div className="p-6 bg-zinc-900/80 border border-zinc-800 rounded-2xl space-y-4">
            <h3 className="font-bold text-white text-base">Audience Discovery Channels</h3>
            <div className="space-y-3">
              {data.trafficSources?.map((src: any) => (
                <div key={src.name} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-medium text-zinc-300">{src.name}</span>
                    <span className="font-bold text-white">{src.percent}%</span>
                  </div>
                  <div className="w-full h-2 bg-zinc-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-indigo-500 rounded-full"
                      style={{ width: `${src.percent}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
