import { NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Store, HandHeart, Users, Map as MapIcon, Settings, UserCircle, Bell, PieChart, BrainCircuit, X } from 'lucide-react';

export default function Sidebar({ role, isOpen, closeSidebar }) {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userRole');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const navItems = {
    restaurant: [
      { name: 'Dashboard', path: '/restaurant/dashboard', icon: <LayoutDashboard className="w-5 h-5" /> },
      { name: 'Upload Food', path: '/restaurant/upload-food', icon: <Store className="w-5 h-5" /> },
      { name: 'My Donations', path: '/restaurant/my-donations', icon: <HandHeart className="w-5 h-5" /> },
      { name: 'Intelligence', path: '/ai-insights', icon: <BrainCircuit className="w-5 h-5" /> },
      { name: 'Waste Analytics', path: '/restaurant/waste-analytics', icon: <PieChart className="w-5 h-5" /> },
    ],
    ngo: [
      { name: 'Dashboard', path: '/ngo/dashboard', icon: <LayoutDashboard className="w-5 h-5" /> },
      { name: 'Available Food', path: '/ngo/available-food', icon: <Store className="w-5 h-5" /> },
      { name: 'Accepted Log', path: '/ngo/accepted-donations', icon: <HandHeart className="w-5 h-5" /> },
    ],
    volunteer: [
      { name: 'Dashboard', path: '/volunteer/dashboard', icon: <LayoutDashboard className="w-5 h-5" /> },
      { name: 'Pickups', path: '/volunteer/pickups', icon: <MapIcon className="w-5 h-5" /> },
      { name: 'History', path: '/volunteer/history', icon: <PieChart className="w-5 h-5" /> },
    ],
    admin: [
      { name: 'Command Center', path: '/admin/dashboard', icon: <LayoutDashboard className="w-5 h-5" /> },
      { name: 'Identity Matrix', path: '/admin/users', icon: <Users className="w-5 h-5" /> },
      { name: 'Global Pipelines', path: '/admin/donations', icon: <HandHeart className="w-5 h-5" /> },
    ],
    household: [
      { name: 'Dashboard', path: '/household/dashboard', icon: <LayoutDashboard className="w-5 h-5" /> },
      { name: 'Donate Food', path: '/household/donate-food', icon: <Store className="w-5 h-5" /> },
      { name: 'My Donations', path: '/household/my-donations', icon: <HandHeart className="w-5 h-5" /> },
    ]
  };

  const commonItems = [
    { name: 'System Telemetry', path: '/impact-dashboard', icon: <PieChart className="w-5 h-5" /> },
    { name: 'Impact Map', path: '/map', icon: <MapIcon className="w-5 h-5" /> },
    { name: 'Notifications', path: '/notifications', icon: <Bell className="w-5 h-5" /> },
    { name: 'Identity Context', path: '/profile', icon: <UserCircle className="w-5 h-5" /> },
  ];

  const roleNormalizer = {
    'restaurant_donor': 'restaurant',
    'household_donor': 'household',
    'ngo_receiver': 'ngo',
    'open_volunteer': 'volunteer',
    'public_user': 'public',
    'restaurant': 'restaurant',
    'household': 'household',
    'ngo': 'ngo',
    'volunteer': 'volunteer',
    'admin': 'admin'
  };
  const normalizedRole = roleNormalizer[role] || role;
  const currentNavItems = navItems[normalizedRole] || [];

  return (
    <div className={`
      fixed inset-y-0 left-0 z-50 w-64 bg-surface-900 border-r border-surface-800 
      transform transition-transform duration-300 ease-in-out md:relative md:translate-x-0 flex flex-col shadow-2xl md:shadow-none
      ${isOpen ? 'translate-x-0' : '-translate-x-full'}
    `}>
      <div className="p-6 flex justify-between items-center">
        <h2 className="text-2xl font-black flex items-center gap-2">
          <span className="text-secondary-500 text-3xl leading-none animate-pulse">✦</span>
          <span className="text-white tracking-tighter">Zero</span>
          <span className="text-primary-500 font-medium tracking-tighter -ml-1">Crumbs</span>
        </h2>
        
        {/* Mobile Explicit Close Hook */}
        <button onClick={closeSidebar} className="md:hidden text-surface-400 hover:text-white transition-colors">
          <X className="w-6 h-6" />
        </button>
      </div>
      
      <div className="flex-1 overflow-y-auto py-4 flex flex-col gap-1 px-3 no-scrollbar">
        <p className="px-3 text-[10px] font-bold text-surface-500 uppercase tracking-widest mt-2 mb-3">Core Operation</p>
        
        {currentNavItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            onClick={closeSidebar}
            className={({ isActive }) =>
              `group flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-300 ${
                isActive 
                  ? 'bg-surface-800 text-white font-semibold shadow-inner border-l-4 border-secondary-500 pl-2' 
                  : 'text-surface-400 hover:text-white hover:bg-surface-800/50 border-l-4 border-transparent pl-2'
              }`
            }
          >
            <div className="opacity-70 group-hover:opacity-100 group-hover:text-primary-400 transition-all">{item.icon}</div>
            {item.name}
          </NavLink>
        ))}

        <p className="px-3 text-[10px] font-bold text-surface-500 uppercase tracking-widest mt-8 mb-3">Global Structure</p>
        
        {commonItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            onClick={closeSidebar}
            className={({ isActive }) =>
              `group flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-300 ${
                isActive 
                  ? 'bg-surface-800 text-white font-semibold shadow-inner border-l-4 border-secondary-500 pl-2' 
                  : 'text-surface-400 hover:text-white hover:bg-surface-800/50 border-l-4 border-transparent pl-2'
              }`
            }
          >
            <div className="opacity-70 group-hover:opacity-100 group-hover:text-primary-400 transition-all">{item.icon}</div>
            {item.name}
          </NavLink>
        ))}
      </div>
      
      <div className="p-4 border-t border-surface-800 bg-surface-900/50 backdrop-blur-lg">
        <button 
          onClick={handleLogout}
          className="w-full group flex items-center gap-3 px-4 py-3 rounded-xl text-surface-400 hover:text-red-400 hover:bg-red-500/10 transition-all font-medium border border-transparent"
        >
          <Settings className="w-5 h-5 opacity-70 group-hover:opacity-100" />
          Logout User Node
        </button>
      </div>
    </div>
  );
}
