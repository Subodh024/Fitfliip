import React from 'react';
import { ResponsiveNavbar } from '../navigation/responsive-navbar';
import { ResponsiveContainer } from './responsive-container';
import { useAuthStore } from '../../contexts/AuthContext';
import { FaHome, FaTshirt, FaUser, FaShoppingBag } from 'react-icons/fa';

interface AppLayoutProps {
  children: React.ReactNode;
}

export const AppLayout: React.FC<AppLayoutProps> = ({ children }) => {
  const { user, logout } = useAuthStore();

  const navItems = [
    {
      label: 'Home',
      href: '/',
      icon: <FaHome className="mr-1" />
    },
    {
      label: 'Browse',
      href: '/browse',
      icon: <FaTshirt className="mr-1" />
    },
    {
      label: 'Try On',
      href: '/try-on',
      icon: <FaUser className="mr-1" />
    },
    {
      label: 'Shop',
      href: '/shop',
      icon: <FaShoppingBag className="mr-1" />
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 dark:from-gray-900 dark:to-gray-800">
      <ResponsiveNavbar
        navItems={navItems}
        userAvatar={user?.photoUrl}
        onProfileClick={() => window.location.href = '/profile'}
        onLogout={logout}
      />
      <div className="pt-16">
        <ResponsiveContainer>
          {children}
        </ResponsiveContainer>
      </div>
    </div>
  );
};