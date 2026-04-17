'use client';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { LayoutDashboard, LogOut, PlusCircle, BarChart3 } from 'lucide-react';

export default function AdminLayout({ children }) {
  const router = useRouter();
  const pathname = usePathname();

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
    router.refresh();
  };

  const isActive = (path) => pathname === path;

  const navLinks = [
    { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/admin/create', label: 'New Resource', icon: PlusCircle },
    { href: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
  ];

  return (
    <div className="min-h-screen flex">
      {/* Sidebar */}
      <aside className="w-64 glass-card border-l-0 border-t-0 border-b-0 rounded-none fixed h-full flex flex-col z-20">
        <div className="p-6">
          <h2 className="text-2xl font-bold text-primary">{'<Panicle/>'}</h2>
          <p className="text-xs text-text-muted mt-1">Admin Dashboard</p>
        </div>

        <nav className="flex-1 px-4 space-y-1 mt-2">
          {navLinks.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                isActive(href)
                  ? 'bg-primary/10 text-primary'
                  : 'hover:bg-primary/5 text-text-main'
              }`}
            >
              <Icon size={20} />
              <span>{label}</span>
            </Link>
          ))}
        </nav>

        <div className="p-4 border-t border-card-border">
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 px-4 py-3 rounded-lg hover:bg-red-500/10 text-red-400 transition-colors"
          >
            <LogOut size={20} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 ml-64 p-8 relative">
        <div className="fixed top-20 right-20 w-64 h-64 bg-primary opacity-5 rounded-full blur-[100px] pointer-events-none" />
        <div className="fixed bottom-20 left-1/2 w-64 h-64 bg-blue-500 opacity-5 rounded-full blur-[100px] pointer-events-none" />
        <div className="relative z-10 max-w-5xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
