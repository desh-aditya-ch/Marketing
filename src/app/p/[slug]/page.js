import { notFound } from 'next/navigation';
import Link from 'next/link';
import { CheckCircle2, ShoppingCart, ArrowRight } from 'lucide-react';

const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:5000';

async function getResource(slug) {
  try {
    const res = await fetch(`${BACKEND_URL}/api/resources/slug/${slug}`, {
      cache: 'no-store',
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data.resource;
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const resource = await getResource(slug);
  if (!resource) return { title: 'Resource Not Found' };

  return {
    title: resource.pinterestTitle || resource.title,
    description: resource.pinterestDescription || resource.description,
    keywords: resource.keywords?.length > 0 ? resource.keywords : ['digital product', 'gumroad'],
    openGraph: {
      title: resource.pinterestTitle || resource.title,
      description: resource.pinterestDescription || resource.description,
      images: [resource.verticalImage || resource.thumbnail],
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: resource.pinterestTitle || resource.title,
      description: resource.pinterestDescription || resource.description,
      images: [resource.verticalImage || resource.thumbnail],
    },
  };
}

export default async function LandingPage({ params, searchParams }) {
  const { slug } = await params;
  const resolvedSearchParams = await searchParams;
  const resource = await getResource(slug);

  if (!resource) notFound();

  const source = resolvedSearchParams?.source || 'direct';
  const goLink = `/go/${resource.slug}?source=${source}`;
  const heroImage = resource.verticalImage || resource.thumbnail;

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Background glows */}
      <div className="fixed top-0 right-0 w-125 h-125 bg-primary opacity-[0.06] rounded-full blur-[120px] pointer-events-none" />
      <div className="fixed bottom-0 left-0 w-125 h-125 bg-blue-500 opacity-[0.06] rounded-full blur-[120px] pointer-events-none" />

      <div className="relative z-10 max-w-5xl mx-auto px-4 py-12 md:py-20">

        {/* Category badge */}
        <div className="flex justify-center mb-8">
          <span className="px-4 py-1.5 rounded-full text-xs font-bold tracking-widest uppercase bg-primary/10 text-primary border border-primary/30">
            {resource.category}
          </span>
        </div>

        {/* Hero grid: image + headline + CTA */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-center mb-16">

          {/* Image — prefer vertical (2:3), fallback to landscape */}
          <div className="flex justify-center order-2 md:order-1">
            <div className={`glass-card overflow-hidden shadow-2xl shadow-primary/10 ${resource.verticalImage ? 'w-64' : 'w-full'}`}
              style={resource.verticalImage ? { aspectRatio: '2/3' } : {}}>
              <img
                src={heroImage}
                alt={resource.title}
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          {/* Headline + description + CTA */}
          <div className="order-1 md:order-2 flex flex-col gap-6">
            <h1 className="text-4xl md:text-5xl font-bold leading-tight bg-clip-text text-transparent bg-linear-to-br from-white to-gray-400">
              {resource.title}
            </h1>

            <p className="text-text-muted leading-relaxed text-base whitespace-pre-wrap">
              {resource.description}
            </p>

            <Link
              href={goLink}
              className="btn-primary inline-flex items-center justify-center gap-3 py-4 text-lg font-bold shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-shadow"
            >
              <ShoppingCart size={20} />
              Buy Now
              <ArrowRight size={18} />
            </Link>

            <p className="text-xs text-text-muted text-center">
              Secure checkout via Gumroad — instant download after purchase.
            </p>
          </div>
        </div>

        {/* Benefits section */}
        {resource.benefits?.length > 0 && (
          <div className="glass-card p-8 md:p-12 mb-12">
            <h2 className="text-2xl font-bold mb-8 text-center">
              What&apos;s included
            </h2>
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {resource.benefits.map((benefit, i) => (
                <li key={i} className="flex items-start gap-3">
                  <CheckCircle2 className="text-primary mt-0.5 shrink-0" size={20} />
                  <span className="text-text-muted text-sm leading-relaxed">{benefit}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Bottom CTA */}
        <div className="text-center">
          <Link
            href={goLink}
            className="btn-primary inline-flex items-center gap-3 py-4 px-10 text-lg font-bold shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-shadow"
          >
            <ShoppingCart size={20} />
            Buy Now
          </Link>
          <p className="text-xs text-text-muted mt-4">
            You will be securely redirected to Gumroad to complete your download.
          </p>
        </div>

      </div>
    </div>
  );
}
