import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import {
  FiGrid,
  FiCamera,
  FiFileText,
  FiMapPin,
  FiTruck,
  FiUsers,
  FiBarChart2,
  FiBell,
  FiUser,
  FiLayers,
  FiLogOut,
} from 'react-icons/fi';

const Sidebar = ({ mobileOpen, onCloseMobile }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  if (!user) return null;

  const handleLogout = () => {
    if (onCloseMobile) onCloseMobile();
    logout();
    navigate('/login');
  };

  const citizenLinks = [
    { to: '/citizen', label: 'Dashboard', icon: FiGrid },
    { to: '/citizen/report', label: 'Report Waste', icon: FiCamera },
    { to: '/citizen/my-reports', label: 'My Reports', icon: FiFileText },
    { to: '/citizen/nearby-bins', label: 'Nearby Bins', icon: FiMapPin },
    { to: '/notifications', label: 'Notifications', icon: FiBell },
    { to: '/profile', label: 'Profile', icon: FiUser },
  ];

  const workerLinks = [
    { to: '/worker', label: 'Worker Dashboard', icon: FiGrid },
    { to: '/worker/routes', label: 'Assigned Routes', icon: FiTruck },
    { to: '/worker/nearby-bins', label: 'Smart Bins Map', icon: FiMapPin },
    { to: '/worker/reports', label: 'Field Reports', icon: FiFileText },
    { to: '/notifications', label: 'Notifications', icon: FiBell },
    { to: '/profile', label: 'Profile', icon: FiUser },
  ];

  const adminLinks = [
    { to: '/admin', label: 'Overview', icon: FiGrid },
    { to: '/admin/bins', label: 'Manage Bins', icon: FiLayers },
    { to: '/admin/reports', label: 'Review Reports', icon: FiFileText },
    { to: '/admin/routes', label: 'Manage Routes', icon: FiTruck },
    { to: '/admin/users', label: 'Manage Users', icon: FiUsers },
    { to: '/admin/analytics', label: 'Analytics', icon: FiBarChart2 },
    { to: '/notifications', label: 'Notifications', icon: FiBell },
    { to: '/profile', label: 'Profile', icon: FiUser },
  ];

  let links = citizenLinks;
  if (user.role === 'admin') links = adminLinks;
  else if (user.role === 'worker') links = workerLinks;

  const sidebarContent = (
    <div className="p-4 h-full flex flex-col justify-between">
      <div className="space-y-1">
        <div className="px-3 py-2 text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
          {user.role} Navigation
        </div>
        {links.map((link) => {
          const Icon = link.icon;
          return (
            <NavLink
              key={link.to}
              to={link.to}
              onClick={onCloseMobile}
              end={link.to === '/citizen' || link.to === '/admin' || link.to === '/worker'}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium text-sm transition-colors ${
                  isActive
                    ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 font-semibold'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700/50 hover:text-slate-900 dark:hover:text-slate-200'
                }`
              }
            >
              <Icon className="w-5 h-5 shrink-0" />
              <span>{link.label}</span>
            </NavLink>
          );
        })}

        {/* Exit / Logout Action Button in Sidebar */}
        <div className="pt-2 border-t border-slate-100 dark:border-slate-700/60 mt-2">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl font-bold text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/50 transition-colors text-left"
          >
            <FiLogOut className="w-5 h-5 shrink-0" />
            <span>Exit / Logout</span>
          </button>
        </div>
      </div>

      <div className="p-3 rounded-2xl bg-gradient-to-br from-emerald-500/10 to-teal-500/10 dark:from-emerald-950/30 dark:to-teal-950/30 border border-emerald-500/20">
        <div className="text-xs font-bold text-emerald-800 dark:text-emerald-400">🌱 EcoSmart Vision</div>
        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
          Smart sanitation & AI-assisted waste management platform.
        </p>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Persistent Sidebar */}
      <aside className="hidden md:block w-64 bg-white dark:bg-slate-800 border-r border-slate-200 dark:border-slate-700 min-h-[calc(100vh-4rem)] shrink-0 transition-colors">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-40 bg-slate-900/60 backdrop-blur-sm flex">
          <aside className="w-64 bg-white dark:bg-slate-800 h-full border-r border-slate-200 dark:border-slate-700 shadow-2xl transition-transform">
            {sidebarContent}
          </aside>
          <div className="flex-1" onClick={onCloseMobile}></div>
        </div>
      )}
    </>
  );
};

export default Sidebar;
