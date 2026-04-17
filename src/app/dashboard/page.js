'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';

export default function UserDashboard() {
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchResources = async () => {
      try {
        const res = await fetch('/api/resources/published');
        const data = await res.json();
        if (data.resources) {
          setResources(data.resources);
        }
      } catch (error) {
        console.error('Failed to fetch resources');
      } finally {
        setLoading(false);
      }
    };
    fetchResources();
  }, []);

  if (loading) {
    return <div className="text-center py-20 text-[var(--color-primary)]">Loading library...</div>;
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Resource Library</h1>
        <p className="text-text-muted mt-2">Access all your premium digital products here.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {resources.length === 0 ? (
          <div className="col-span-full p-12 text-center text-text-muted glass-card">
            No resources are currently available. Check back later!
          </div>
        ) : (
          resources.map((resource) => (
            <div key={resource._id} className="glass-card flex flex-col overflow-hidden hover:border-[var(--color-primary)]/50 transition-colors group">
              <div className="w-full aspect-video bg-black/30 relative overflow-hidden">
                <img src={resource.thumbnail} alt={resource.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                <div className="absolute top-3 right-3 bg-black/60 backdrop-blur-md px-2 py-1 rounded text-xs font-semibold text-[var(--color-primary)] border border-[var(--color-primary)]/30">
                  {resource.category}
                </div>
              </div>
              <div className="p-5 flex-1 flex flex-col">
                <h3 className="text-xl font-bold mb-2">{resource.title}</h3>
                <p className="text-text-muted text-sm line-clamp-2 mb-6">{resource.description}</p>
                
                <Link href={`/p/${resource.slug}`} className="mt-auto btn-outline text-center w-full block py-2 text-sm">
                  View Details
                </Link>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
