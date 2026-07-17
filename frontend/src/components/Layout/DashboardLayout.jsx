import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import { Menu, Bell, Search } from 'lucide-react';

export default function DashboardLayout({ role }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Re-read role from token state if explicitly marked "common" or shared like "receiver"
  const activeRole = (role === 'common' || role === 'receiver') ? localStorage.getItem('userRole') : role;

  return (
    <div className="min-h-screen bg-surface-50 text-surface-900 flex font-sans">
      
      {/* Mobile Backdrop Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-surface-900/60 backdrop-blur-sm z-40 md:hidden transition-opacity"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Main Responsive Left-Side Nav Node */}
      <Sidebar role={activeRole} isOpen={isSidebarOpen} closeSidebar={() => setIsSidebarOpen(false)} />
      
      {/* Outer Application Context */}
      <div className="flex-1 flex flex-col min-w-0">
        
        {/* Top Sticky Header */}
        <header className="h-16 border-b border-surface-200 bg-white/80 backdrop-blur-md sticky top-0 z-10 flex items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            
            {/* Mobile Hamburger Toggle Trigger */}
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="md:hidden text-surface-500 hover:text-primary-600 transition-colors"
            >
              <Menu className="w-6 h-6" />
            </button>

            <div className="hidden sm:flex items-center gap-2 bg-surface-100 px-3 py-2 rounded-lg border border-surface-200 focus-within:border-primary-500 transition-colors">
              <Search className="w-4 h-4 text-surface-400" />
              <input 
                type="text" 
                placeholder="Search matrices..." 
                className="bg-transparent border-none outline-none text-sm text-surface-900 placeholder-surface-400 w-64 focus:ring-0"
              />
            </div>
          </div>
          
          <div className="flex items-center gap-5">
            <button className="relative text-surface-500 hover:text-primary-600 transition-colors">
              <Bell className="w-5 h-5" />
              <span className="absolute top-0 right-0 w-2 h-2 bg-red-500 border-2 border-white rounded-full"></span>
            </button>
            <div className="h-8 w-8 rounded-full bg-primary-100 text-primary-700 font-bold flex items-center justify-center text-sm ring-2 ring-white shadow-sm cursor-pointer hover:bg-primary-200 transition-colors capitalize">
              {activeRole ? activeRole.charAt(0) : 'U'}
            </div>
          </div>
        </header>

        {/* Dynamic Outlet Feed */}
        <main className="flex-1 overflow-x-hidden overflow-y-auto relative">
          <div className="px-4 sm:px-6 lg:px-8 py-8 max-w-7xl mx-auto animate-fade-in-up">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
