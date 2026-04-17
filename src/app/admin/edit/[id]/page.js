'use client';
import { useEffect, useState, use } from 'react';
import ResourceForm from '@/components/ResourceForm';

export default function EditResource({ params }) {
  const unwrappedParams = use(params);
  const [resource, setResource] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchResource = async () => {
      try {
        const res = await fetch(`/api/resources/${unwrappedParams.id}`);
        const data = await res.json();
        if (data.resource) {
          setResource(data.resource);
        }
      } catch (error) {
        console.error('Failed to fetch resource');
      } finally {
        setLoading(false);
      }
    };
    fetchResource();
  }, [unwrappedParams.id]);

  if (loading) return <div className="p-8 text-[var(--color-primary)]">Loading resource data...</div>;
  if (!resource) return <div className="p-8 text-red-400">Resource not found.</div>;

  return (
    <div className="glass-card p-8">
      <h1 className="text-2xl font-bold mb-6">Edit Resource</h1>
      <ResourceForm initialData={resource} />
    </div>
  );
}
