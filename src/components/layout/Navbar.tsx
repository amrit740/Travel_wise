import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import {
  Compass,
  Sparkles,
  Bookmark,
  BarChart3,
  User,
  LogOut,
  Menu,
  X,
  Luggage,
  ShieldCheck,
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const { user, isAuthenticated, logout, demoLogin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const navLinks = [
    { name: 'Discover', path: '/' },
    { name: 'Explore', path: '/explore', icon: Compass },
    ...(isAuthenticated
      ? [
          { name: 'My Trips', path: '/dashboard', icon: Luggage },
          { name: 'Saved', path: '/saved', icon: Bookmark },
        ]
      : []),
    { name: 'Insights', path: '/analytics', icon: BarChart3 },
  ];

  const isActive = (path: string) => {
    if (path === '/' && location.pathname !== '/') return false;
    return location.pathname.startsWith(path);
  };

  const handleLogout = () => {
    logout();
    setIsProfileOpen(false);
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-50 bg-[#F7F5EF]/90 backdrop-blur-md border-b border-[#E3E7E2] transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Brand Logo - Travel Wise */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-[#0B3D2E] flex items-center justify-center text-[#F7F5EF] border border-[#C8A96B]/40 shadow-sm group-hover:bg-[#176B50] transition-colors duration-200">
              <Sparkles className="w-5 h-5 text-[#C8A96B]" />
            </div>
            <div className="flex flex-col">
              <span className="font-serif-title font-bold text-xl sm:text-2xl tracking-tight text-[#0B3D2E] flex items-center gap-1.5">
                Travel Wise
              </span>
              <span className="text-[10px] text-[#66736C] font-medium tracking-widest uppercase -mt-0.5 hidden sm:inline">
                Travel smarter • Experience more
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-2">
            {navLinks.map((link) => {
              const active = isActive(link.path);
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`px-4 py-2 rounded-xl text-sm font-medium transition-all flex items-center gap-2 ${
                    active
                      ? 'text-[#0B3D2E] bg-[#0B3D2E]/8 font-semibold'
                      : 'text-[#66736C] hover:text-[#0B3D2E] hover:bg-[#0B3D2E]/5'
                  }`}
                >
                  {link.icon && <link.icon className={`w-4 h-4 ${active ? 'text-[#0B3D2E]' : 'text-[#66736C]'}`} />}
                  {link.name}
                </Link>
              );
            })}
          </nav>

          {/* Right Action Area */}
          <div className="hidden md:flex items-center gap-3.5">
            {/* Plan My Journey CTA */}
            <Link
              to="/create-trip"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0B3D2E] hover:bg-[#176B50] text-[#F7F5EF] text-sm font-medium shadow-sm hover:shadow-md transition-all active:scale-98 border border-[#0B3D2E]"
            >
              <Sparkles className="w-4 h-4 text-[#C8A96B]" />
              <span>Plan My Journey</span>
            </Link>

            {isAuthenticated && user ? (
              /* User Profile Menu */
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setIsProfileOpen(!isProfileOpen)}
                  className="flex items-center gap-2.5 p-1.5 rounded-full hover:bg-[#E3E7E2]/50 transition-colors focus:outline-none focus:ring-2 focus:ring-[#0B3D2E]/20"
                >
                  <img
                    src={user.profile_image || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80'}
                    alt={user.name}
                    className="w-8 h-8 rounded-full object-cover ring-2 ring-[#C8A96B]/50"
                  />
                  <span className="text-sm font-medium text-[#18221E] max-w-[120px] truncate">
                    {user.name.split(' ')[0]}
                  </span>
                </button>

                {/* Dropdown Menu */}
                {isProfileOpen && (
                  <div
                    className="absolute right-0 mt-2 w-60 bg-white rounded-2xl shadow-xl border border-[#E3E7E2] py-2 z-50"
                    onMouseLeave={() => setIsProfileOpen(false)}
                  >
                    <div className="px-4 py-3 border-b border-[#E3E7E2]/60">
                      <p className="text-sm font-semibold text-[#18221E] truncate">{user.name}</p>
                      <p className="text-xs text-[#66736C] truncate">{user.email}</p>
                      {user.role === 'admin' && (
                        <span className="inline-flex items-center gap-1 mt-1 text-[11px] font-medium text-[#0B3D2E] bg-[#0B3D2E]/10 px-2 py-0.5 rounded-full">
                          <ShieldCheck className="w-3 h-3 text-[#C8A96B]" /> Concierge Admin
                        </span>
                      )}
                    </div>

                    <Link
                      to="/dashboard"
                      onClick={() => setIsProfileOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-[#18221E] hover:bg-[#F7F5EF] hover:text-[#0B3D2E] transition-colors"
                    >
                      <Luggage className="w-4 h-4 text-[#66736C]" />
                      My Journeys
                    </Link>

                    <Link
                      to="/saved"
                      onClick={() => setIsProfileOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-[#18221E] hover:bg-[#F7F5EF] hover:text-[#0B3D2E] transition-colors"
                    >
                      <Bookmark className="w-4 h-4 text-[#66736C]" />
                      Curated Bookmarks
                    </Link>

                    <Link
                      to="/profile"
                      onClick={() => setIsProfileOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-[#18221E] hover:bg-[#F7F5EF] hover:text-[#0B3D2E] transition-colors"
                    >
                      <User className="w-4 h-4 text-[#66736C]" />
                      Travel Preferences
                    </Link>

                    <div className="border-t border-[#E3E7E2]/60 my-1"></div>

                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-rose-700 hover:bg-rose-50 transition-colors"
                    >
                      <LogOut className="w-4 h-4" />
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              /* Unauthenticated Actions */
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => demoLogin('user')}
                  className="px-3 py-1.5 text-xs font-medium text-[#0B3D2E] bg-[#0B3D2E]/8 hover:bg-[#0B3D2E]/15 rounded-lg border border-[#0B3D2E]/20 transition-colors"
                  title="Instant Demo Login as Traveler"
                >
                  ⚡ Demo Traveler
                </button>
                <Link
                  to="/login"
                  className="px-3.5 py-2 text-sm font-medium text-[#66736C] hover:text-[#0B3D2E] transition-colors"
                >
                  Log In
                </Link>
                <Link
                  to="/signup"
                  className="px-4 py-2 text-sm font-medium text-[#F7F5EF] bg-[#0B3D2E] hover:bg-[#176B50] rounded-xl shadow-xs transition-colors"
                >
                  Join
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="flex md:hidden items-center gap-2">
            <Link
              to="/create-trip"
              className="p-2 rounded-xl bg-[#0B3D2E] text-[#F7F5EF] shadow-xs"
            >
              <Sparkles className="w-4 h-4 text-[#C8A96B]" />
            </Link>
            <button
              type="button"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="p-2 rounded-xl text-[#0B3D2E] hover:bg-[#0B3D2E]/5"
              aria-label="Toggle Navigation Menu"
            >
              {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Dropdown Navigation */}
      {isMenuOpen && (
        <div className="md:hidden border-t border-[#E3E7E2] bg-[#F7F5EF] px-4 pt-3 pb-6 space-y-2">
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              onClick={() => setIsMenuOpen(false)}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-base font-medium ${
                isActive(link.path)
                  ? 'text-[#0B3D2E] bg-white font-semibold shadow-xs'
                  : 'text-[#66736C] hover:bg-white/60'
              }`}
            >
              {link.icon && <link.icon className="w-5 h-5 text-[#0B3D2E]" />}
              {link.name}
            </Link>
          ))}

          <div className="pt-3 border-t border-[#E3E7E2] space-y-2">
            {isAuthenticated && user ? (
              <>
                <Link
                  to="/profile"
                  onClick={() => setIsMenuOpen(false)}
                  className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-base font-medium text-[#18221E] hover:bg-white"
                >
                  <User className="w-5 h-5 text-[#66736C]" />
                  Travel Preferences
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    handleLogout();
                    setIsMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-base font-medium text-rose-700 hover:bg-rose-50"
                >
                  <LogOut className="w-5 h-5" />
                  Sign Out
                </button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2 pt-2">
                <Link
                  to="/login"
                  onClick={() => setIsMenuOpen(false)}
                  className="w-full text-center py-2.5 rounded-xl text-sm font-medium border border-[#E3E7E2] bg-white text-[#18221E]"
                >
                  Log In
                </Link>
                <Link
                  to="/signup"
                  onClick={() => setIsMenuOpen(false)}
                  className="w-full text-center py-2.5 rounded-xl text-sm font-medium bg-[#0B3D2E] text-[#F7F5EF]"
                >
                  Join Travel Wise
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    demoLogin('user');
                    setIsMenuOpen(false);
                  }}
                  className="col-span-2 text-center py-2 rounded-xl text-xs font-medium bg-[#0B3D2E]/10 text-[#0B3D2E] border border-[#0B3D2E]/20"
                >
                  ⚡ Fast Demo Access
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
