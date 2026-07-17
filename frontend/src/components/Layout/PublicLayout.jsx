import { Outlet, Link } from 'react-router-dom';

export default function PublicLayout() {
  return (
    <div className="min-h-screen bg-surface-50 text-surface-900 font-sans flex flex-col">
      <header className="h-16 border-b border-surface-200 bg-white/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex items-center justify-between">
          <Link to="/" className="text-xl font-bold flex items-center gap-2">
            <span className="text-primary-500 text-2xl leading-none">🌿</span>
            <span className="text-surface-900 tracking-tight">Zero</span>
            <span className="text-primary-600 font-medium tracking-tight -ml-1">Crumbs</span>
          </Link>
          <nav className="flex items-center gap-6">
            <Link to="/about" className="text-sm font-medium text-surface-600 hover:text-primary-600 transition-colors">About</Link>
            <Link to="/login" className="text-sm font-medium text-surface-600 hover:text-primary-600 transition-colors">Login</Link>
            <Link to="/register" className="text-sm font-medium bg-primary-500 text-white px-5 py-2 rounded-full hover:bg-primary-600 transition-all shadow-sm hover:shadow-glow">
              Get Started
            </Link>
          </nav>
        </div>
      </header>
      <main className="flex-1">
        <Outlet />
      </main>
    </div>
  );
}
