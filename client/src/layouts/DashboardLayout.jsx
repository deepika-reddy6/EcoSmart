import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Sidebar from './Sidebar';
import AIChatbot from '../components/AIChatbot';
import { useTheme } from '../context/ThemeContext';

const DashboardLayout = () => {
  const { isDarkMode, toggleDarkMode } = useTheme();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen((prev) => !prev);
  };

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 flex flex-col transition-colors relative">
      <Navbar
        toggleDarkMode={toggleDarkMode}
        isDarkMode={isDarkMode}
        onToggleMobileMenu={toggleMobileMenu}
        isMobileMenuOpen={isMobileMenuOpen}
      />

      <div className="flex flex-1 max-w-7xl w-full mx-auto">
        <Sidebar mobileOpen={isMobileMenuOpen} onCloseMobile={closeMobileMenu} />

        <main className="flex-1 p-4 sm:p-6 overflow-y-auto w-full max-w-full">
          <Outlet />
        </main>
      </div>

      {/* Floating Groq AI Chatbot Widget */}
      <AIChatbot />
    </div>
  );
};

export default DashboardLayout;
