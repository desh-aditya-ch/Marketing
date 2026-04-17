'use client';
import { useEffect, useState } from 'react';
import { MousePointerClick, TrendingUp, Globe, BarChart3 } from 'lucide-react';

export default function AnalyticsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/analytics/stats')
      .then(r => r.json())
      .then(d => setData(d))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="text-center py-20 text-primary">Loading analytics...</div>;
  }

  if (!data) {
    return <div className="text-center py-20 text-red-400">Failed to load analytics.</div>;
  }

  const { totalClicks, resources = [], dailyTrend = [], sourceBreakdown = [] } = data;

  // Chart helpers
  const maxDaily = Math.max(...dailyTrend.map(d => d.count), 1);
  const maxResource = Math.max(...resources.map(r => r.clicks), 1);
  const totalSourceClicks = sourceBreakdown.reduce((s, x) => s + x.count, 0) || 1;

  const sourceColors = [
    'bg-primary',
    'bg-blue-400',
    'bg-purple-400',
    'bg-yellow-400',
    'bg-pink-400',
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Analytics</h1>
        <p className="text-text-muted mt-2">Click tracking and traffic insights</p>
      </div>

      {/* Top stat cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-card p-6 flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center border border-primary/20">
            <MousePointerClick className="text-primary w-6 h-6" />
          </div>
          <div>
            <p className="text-text-muted text-sm font-medium">Total Clicks</p>
            <h3 className="text-3xl font-bold">{totalClicks}</h3>
          </div>
        </div>
        <div className="glass-card p-6 flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-blue-500/10 flex items-center justify-center border border-blue-500/20">
            <TrendingUp className="text-blue-400 w-6 h-6" />
          </div>
          <div>
            <p className="text-text-muted text-sm font-medium">Last 14 Days</p>
            <h3 className="text-3xl font-bold">
              {dailyTrend.reduce((s, d) => s + d.count, 0)}
            </h3>
          </div>
        </div>
        <div className="glass-card p-6 flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-purple-500/10 flex items-center justify-center border border-purple-500/20">
            <Globe className="text-purple-400 w-6 h-6" />
          </div>
          <div>
            <p className="text-text-muted text-sm font-medium">Traffic Sources</p>
            <h3 className="text-3xl font-bold">{sourceBreakdown.length}</h3>
          </div>
        </div>
      </div>

      {/* Daily Trend Chart */}
      <div className="glass-card p-6">
        <div className="flex items-center gap-2 mb-6">
          <TrendingUp className="text-primary" size={20} />
          <h2 className="text-lg font-bold">Daily Clicks — Last 14 Days</h2>
        </div>
        <div className="flex items-end gap-1.5 h-40">
          {dailyTrend.map((day) => {
            const heightPct = maxDaily > 0 ? (day.count / maxDaily) * 100 : 0;
            const label = day.date.slice(5); // MM-DD
            return (
              <div key={day.date} className="flex-1 flex flex-col items-center gap-1 group">
                <div className="relative w-full flex justify-center">
                  {/* Tooltip */}
                  <span className="absolute -top-7 text-xs bg-white/10 text-white px-2 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
                    {day.count}
                  </span>
                  <div
                    className="w-full rounded-t bg-primary/70 hover:bg-primary transition-colors"
                    style={{ height: `${Math.max(heightPct, 2)}%`, minHeight: '3px' }}
                  />
                </div>
                <span className="text-[10px] text-text-muted rotate-45 origin-left mt-1 hidden md:block">
                  {label}
                </span>
              </div>
            );
          })}
        </div>
        <div className="flex justify-between mt-4 text-xs text-text-muted">
          <span>{dailyTrend[0]?.date}</span>
          <span>{dailyTrend[dailyTrend.length - 1]?.date}</span>
        </div>
      </div>

      {/* Per-resource + Source side by side */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

        {/* Per-resource breakdown */}
        <div className="glass-card p-6">
          <div className="flex items-center gap-2 mb-6">
            <BarChart3 className="text-primary" size={20} />
            <h2 className="text-lg font-bold">Clicks by Resource</h2>
          </div>
          <div className="space-y-4">
            {resources.length === 0 ? (
              <p className="text-text-muted text-sm">No resources yet.</p>
            ) : (
              resources.map((r) => {
                const pct = maxResource > 0 ? (r.clicks / maxResource) * 100 : 0;
                return (
                  <div key={r._id || r.slug}>
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-sm font-medium truncate max-w-[70%]">{r.title}</span>
                      <div className="flex items-center gap-2">
                        <span className={`text-xs px-2 py-0.5 rounded-full border ${r.isPublished ? 'text-primary border-primary/30 bg-primary/10' : 'text-yellow-400 border-yellow-500/30 bg-yellow-500/10'}`}>
                          {r.isPublished ? 'Live' : 'Draft'}
                        </span>
                        <span className="text-sm font-bold text-primary">{r.clicks}</span>
                      </div>
                    </div>
                    <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-primary/70 rounded-full transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Source breakdown */}
        <div className="glass-card p-6">
          <div className="flex items-center gap-2 mb-6">
            <Globe className="text-primary" size={20} />
            <h2 className="text-lg font-bold">Traffic Sources</h2>
          </div>
          <div className="space-y-4">
            {sourceBreakdown.length === 0 ? (
              <p className="text-text-muted text-sm">No click data yet.</p>
            ) : (
              sourceBreakdown.map((s, i) => {
                const pct = (s.count / totalSourceClicks) * 100;
                return (
                  <div key={s.source}>
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-sm font-medium capitalize">{s.source || 'direct'}</span>
                      <span className="text-sm font-bold text-text-muted">
                        {s.count} <span className="text-xs">({pct.toFixed(1)}%)</span>
                      </span>
                    </div>
                    <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${sourceColors[i % sourceColors.length]}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Full resource table */}
      <div className="glass-card overflow-hidden">
        <div className="p-6 border-b border-card-border">
          <h2 className="text-lg font-bold">All Resources</h2>
        </div>
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-card-border text-text-muted text-xs uppercase tracking-wider">
              <th className="p-4 font-medium">Resource</th>
              <th className="p-4 font-medium">Status</th>
              <th className="p-4 font-medium text-right">Total Clicks</th>
            </tr>
          </thead>
          <tbody>
            {resources.map((r) => (
              <tr key={r._id || r.slug} className="border-b border-card-border last:border-0 hover:bg-white/5 transition-colors">
                <td className="p-4">
                  <div className="flex items-center gap-3">
                    {r.thumbnail && (
                      <div className="w-8 h-8 rounded overflow-hidden bg-white/10 shrink-0">
                        <img src={r.thumbnail} alt="" className="w-full h-full object-cover" />
                      </div>
                    )}
                    <div>
                      <p className="font-medium text-sm">{r.title}</p>
                      <p className="text-text-muted text-xs">/p/{r.slug}</p>
                    </div>
                  </div>
                </td>
                <td className="p-4">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium border ${r.isPublished ? 'bg-primary/10 text-primary border-primary/30' : 'bg-yellow-500/10 text-yellow-400 border-yellow-500/30'}`}>
                    {r.isPublished ? 'Published' : 'Draft'}
                  </span>
                </td>
                <td className="p-4 text-right font-bold text-primary">{r.clicks}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
