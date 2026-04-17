'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Edit, Trash2, ExternalLink, MousePointerClick, Eye, EyeOff } from 'lucide-react';

export default function AdminDashboard() {
  const [resources, setResources] = useState([]);
  const [stats, setStats] = useState({ totalClicks: 0 });
  const [loading, setLoading] = useState(true);
  const [togglingId, setTogglingId] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [resResources, resStats] = await Promise.all([
        fetch('/api/resources'),
        fetch('/api/analytics/stats'),
      ]);
      const dataResources = await resResources.json();
      const dataStats = await resStats.json();
      if (dataResources.resources) setResources(dataResources.resources);
      if (dataStats.totalClicks !== undefined) setStats(dataStats);
    } catch (error) {
      console.error('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this resource?')) return;
    try {
      const res = await fetch(`/api/resources/${id}`, { method: 'DELETE' });
      if (res.ok) setResources(resources.filter(r => r._id !== id));
    } catch (error) {
      console.error('Failed to delete');
    }
  };

  const handleTogglePublish = async (id) => {
    setTogglingId(id);
    try {
      const res = await fetch(`/api/resources/${id}/publish`, { method: 'PATCH' });
      const data = await res.json();
      if (res.ok) {
        setResources(resources.map(r =>
          r._id === id ? { ...r, isPublished: data.isPublished } : r
        ));
      }
    } catch (error) {
      console.error('Failed to toggle publish');
    } finally {
      setTogglingId(null);
    }
  };

  if (loading) {
    return <div className="text-center py-20 text-primary">Loading resources...</div>;
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold">Resources</h1>
          <p className="text-text-muted mt-2">Manage your digital products and landing pages</p>
        </div>
        <Link href="/admin/create" className="btn-primary flex items-center gap-2">
          Create New
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="glass-card p-6 flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center border border-primary/20">
            <MousePointerClick className="text-primary w-6 h-6" />
          </div>
          <div>
            <p className="text-text-muted text-sm font-medium">Total Clicks</p>
            <h3 className="text-2xl font-bold">{stats.totalClicks}</h3>
          </div>
        </div>
        <div className="glass-card p-6 flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-green-500/10 flex items-center justify-center border border-green-500/20">
            <Eye className="text-green-400 w-6 h-6" />
          </div>
          <div>
            <p className="text-text-muted text-sm font-medium">Published</p>
            <h3 className="text-2xl font-bold">{resources.filter(r => r.isPublished).length}</h3>
          </div>
        </div>
        <div className="glass-card p-6 flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-yellow-500/10 flex items-center justify-center border border-yellow-500/20">
            <EyeOff className="text-yellow-400 w-6 h-6" />
          </div>
          <div>
            <p className="text-text-muted text-sm font-medium">Drafts</p>
            <h3 className="text-2xl font-bold">{resources.filter(r => !r.isPublished).length}</h3>
          </div>
        </div>
      </div>

      {/* Resource Table */}
      <div className="glass-card overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-card-border text-text-muted text-sm">
              <th className="p-4 font-medium uppercase tracking-wider">Title</th>
              <th className="p-4 font-medium uppercase tracking-wider">Category</th>
              <th className="p-4 font-medium uppercase tracking-wider">Clicks</th>
              <th className="p-4 font-medium uppercase tracking-wider">Status</th>
              <th className="p-4 font-medium text-right uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody>
            {resources.length === 0 ? (
              <tr>
                <td colSpan="5" className="p-12 text-center text-text-muted">
                  <div className="flex flex-col items-center justify-center">
                    <p className="mb-4">No resources found.</p>
                    <Link href="/admin/create" className="btn-outline text-sm py-2 px-4">
                      Create your first resource
                    </Link>
                  </div>
                </td>
              </tr>
            ) : (
              resources.map((resource) => (
                <tr key={resource._id} className="border-b border-card-border last:border-0 hover:bg-white/5 transition-colors">
                  <td className="p-4 font-medium">
                    <div className="flex items-center gap-3">
                      {resource.thumbnail && (
                        <div className="w-10 h-10 rounded overflow-hidden bg-white/10 shrink-0">
                          <img src={resource.thumbnail} alt="" className="w-full h-full object-cover" />
                        </div>
                      )}
                      <span className="line-clamp-1">{resource.title}</span>
                    </div>
                  </td>
                  <td className="p-4 text-text-muted">{resource.category}</td>
                  <td className="p-4 font-medium text-primary">{resource.clicks || 0}</td>
                  <td className="p-4">
                    <button
                      onClick={() => handleTogglePublish(resource._id)}
                      disabled={togglingId === resource._id}
                      title={resource.isPublished ? 'Click to unpublish' : 'Click to publish'}
                      className={`px-3 py-1 rounded-full text-xs font-medium border transition-all cursor-pointer disabled:opacity-50 ${
                        resource.isPublished
                          ? 'bg-primary/10 text-primary border-primary/30 hover:bg-red-500/10 hover:text-red-400 hover:border-red-500/30'
                          : 'bg-yellow-500/10 text-yellow-400 border-yellow-500/30 hover:bg-primary/10 hover:text-primary hover:border-primary/30'
                      }`}
                    >
                      {togglingId === resource._id ? '...' : resource.isPublished ? 'Published' : 'Draft'}
                    </button>
                  </td>
                  <td className="p-4">
                    <div className="flex justify-end gap-3 items-center">
                      <Link href={`/p/${resource.slug}`} target="_blank" className="text-text-muted hover:text-primary transition-colors" title="View Landing Page">
                        <ExternalLink size={18} />
                      </Link>
                      <Link href={`/admin/edit/${resource._id}`} className="text-text-muted hover:text-blue-400 transition-colors" title="Edit">
                        <Edit size={18} />
                      </Link>
                      <button onClick={() => handleDelete(resource._id)} className="text-text-muted hover:text-red-400 transition-colors" title="Delete">
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
