'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, X } from 'lucide-react';

export default function ResourceForm({ initialData = null }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    title: initialData?.title || '',
    description: initialData?.description || '',
    gumroadLink: initialData?.gumroadLink || '',
    thumbnail: initialData?.thumbnail || '',
    verticalImage: initialData?.verticalImage || '',
    category: initialData?.category || 'General',
    slug: initialData?.slug || '',
    pinterestTitle: initialData?.pinterestTitle || '',
    pinterestDescription: initialData?.pinterestDescription || '',
    keywords: initialData?.keywords?.join(', ') || '',
    isPublished: initialData?.isPublished || false,
  });

  const [benefits, setBenefits] = useState(initialData?.benefits || []);
  const [benefitInput, setBenefitInput] = useState('');

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const addBenefit = () => {
    const trimmed = benefitInput.trim();
    if (!trimmed) return;
    setBenefits(prev => [...prev, trimmed]);
    setBenefitInput('');
  };

  const removeBenefit = (index) => {
    setBenefits(prev => prev.filter((_, i) => i !== index));
  };

  const handleBenefitKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addBenefit();
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const url = initialData ? `/api/resources/${initialData._id}` : '/api/resources';
    const method = initialData ? 'PUT' : 'POST';

    try {
      const payload = {
        ...formData,
        keywords: formData.keywords.split(',').map(k => k.trim()).filter(k => k),
        benefits,
      };

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Something went wrong');
        setLoading(false);
        return;
      }

      router.push('/admin');
      router.refresh();
    } catch (err) {
      setError('Failed to save resource');
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="p-3 bg-red-500/10 text-red-400 rounded-lg border border-red-500/30 text-sm">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* LEFT COLUMN */}
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1 text-text-muted">Title *</label>
            <input type="text" name="title" value={formData.title} onChange={handleChange} required className="input-field" placeholder="E.g., Complete Next.js Guide" />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1 text-text-muted">Slug (optional)</label>
            <input type="text" name="slug" value={formData.slug} onChange={handleChange} className="input-field" placeholder="auto-generated-if-empty" />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1 text-text-muted">Category</label>
            <input type="text" name="category" value={formData.category} onChange={handleChange} className="input-field" placeholder="E.g., Ebook, Template" />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1 text-text-muted">Gumroad Link *</label>
            <input type="url" name="gumroadLink" value={formData.gumroadLink} onChange={handleChange} required className="input-field" placeholder="https://gumroad.com/l/..." />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1 text-text-muted">Description *</label>
            <textarea name="description" value={formData.description} onChange={handleChange} required className="input-field min-h-30" placeholder="Detailed description of your product..." />
          </div>

          {/* Benefits */}
          <div>
            <label className="block text-sm font-medium mb-1 text-text-muted">Benefits / What's included</label>
            <div className="flex gap-2 mb-2">
              <input
                type="text"
                value={benefitInput}
                onChange={(e) => setBenefitInput(e.target.value)}
                onKeyDown={handleBenefitKeyDown}
                className="input-field"
                placeholder="E.g., 50+ page PDF guide"
              />
              <button type="button" onClick={addBenefit} className="btn-outline px-3 py-2 rounded-lg shrink-0 flex items-center gap-1">
                <Plus size={16} />
              </button>
            </div>
            {benefits.length > 0 && (
              <ul className="space-y-2">
                {benefits.map((b, i) => (
                  <li key={i} className="flex items-center justify-between bg-white/5 border border-card-border rounded-lg px-3 py-2 text-sm">
                    <span>{b}</span>
                    <button type="button" onClick={() => removeBenefit(i)} className="text-text-muted hover:text-red-400 transition-colors ml-2">
                      <X size={14} />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN */}
        <div className="space-y-4">
          {/* Thumbnail */}
          <div>
            <label className="block text-sm font-medium mb-1 text-text-muted">Thumbnail URL (landscape) *</label>
            <input type="url" name="thumbnail" value={formData.thumbnail} onChange={handleChange} required className="input-field" placeholder="https://images.unsplash.com/..." />
            {formData.thumbnail && (
              <div className="mt-2 h-32 w-full rounded-lg overflow-hidden bg-white/5 border border-card-border">
                <img src={formData.thumbnail} alt="Preview" className="w-full h-full object-cover" onError={(e) => { e.target.style.display = 'none'; }} />
              </div>
            )}
          </div>

          {/* Vertical Image */}
          <div>
            <label className="block text-sm font-medium mb-1 text-text-muted">
              Vertical Image URL <span className="text-primary">(2:3 — Pinterest optimized)</span>
            </label>
            <input type="url" name="verticalImage" value={formData.verticalImage} onChange={handleChange} className="input-field" placeholder="https://images.unsplash.com/..." />
            {formData.verticalImage && (
              <div className="mt-2 w-32 rounded-lg overflow-hidden bg-white/5 border border-card-border" style={{ aspectRatio: '2/3' }}>
                <img src={formData.verticalImage} alt="Vertical Preview" className="w-full h-full object-cover" onError={(e) => { e.target.style.display = 'none'; }} />
              </div>
            )}
          </div>

          {/* SEO section */}
          <div className="pt-4 border-t border-card-border">
            <h3 className="text-sm font-bold text-white mb-4">Pinterest / SEO</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1 text-text-muted">Pinterest Title</label>
                <input type="text" name="pinterestTitle" value={formData.pinterestTitle} onChange={handleChange} className="input-field" placeholder="Catchy title for Pinterest / SEO" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1 text-text-muted">Pinterest Description</label>
                <textarea name="pinterestDescription" value={formData.pinterestDescription} onChange={handleChange} className="input-field min-h-20" placeholder="Short description for social sharing..." />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1 text-text-muted">Keywords (comma separated)</label>
                <input type="text" name="keywords" value={formData.keywords} onChange={handleChange} className="input-field" placeholder="nextjs, tutorial, coding" />
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 pt-2">
            <input type="checkbox" name="isPublished" id="isPublished" checked={formData.isPublished} onChange={handleChange} className="w-4 h-4 rounded border-gray-600 bg-white/5 accent-primary" />
            <label htmlFor="isPublished" className="text-sm font-medium text-text-muted">Publish resource immediately</label>
          </div>
        </div>
      </div>

      <div className="pt-6 border-t border-card-border flex justify-end gap-4">
        <button type="button" onClick={() => router.push('/admin')} className="btn-outline">Cancel</button>
        <button type="submit" disabled={loading} className="btn-primary">
          {loading ? 'Saving...' : (initialData ? 'Update Resource' : 'Create Resource')}
        </button>
      </div>
    </form>
  );
}
