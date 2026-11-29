import { useServiceVisibility } from '../../hooks/useServiceVisibility';
import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../common/Button';
import { AuthModals } from '../auth/AuthModals';
import { NotificationBell } from '../support/NotificationBell';
import {
  Sparkles,
  Building2,
  Calculator,
  BookmarkCheck,
  User,
  LogOut,
  Menu,
  X,
  ChevronDown,
  CalendarCheck,
  Home,
  Zap,
  HelpCircle,
  LifeBuoy,
} from 'lucide-react';

export const CustomerHeader: React.FC = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const visibility = useServiceVisibility();
  const location = useLocation();

  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [authNotice, setAuthNotice] = useState<string | null>(null);
  const [postLoginPath, setPostLoginPath] = useState<string | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isUserDropdownOpen, setIsUserDropdownOpen] = useState(false);

  const openAuth = (mode: 'login' | 'register') => {
    setAuthMode(mode);
    setIsAuthModalOpen(true);
    setIsMobileMenuOpen(false);
  };

  useEffect(() => {
    const state = location.state as { openAuth?: 'login' | 'register'; authNotice?: string; postLoginPath?: string } | null;
    if (!state?.openAuth) return;
    setAuthMode(state.openAuth);
    setAuthNotice(state.authNotice || null);
    setPostLoginPath(state.postLoginPath || null);
    setIsAuthModalOpen(true);
    navigate(`${location.pathname}${location.search}`, { replace: true, state: null });
  }, [location.pathname, location.search, location.state, navigate]);

  const navLinks = [
    { name: 'Home', path: '/', icon: <Home className="w-4 h-4" /> },
    ...(visibility.cleaning ? [{ name: 'Cleaning & Home', path: '/home-services', icon: <Calculator className="w-4 h-4" /> }] : []),
    ...(visibility.apartments ? [{ name: 'Apartments', path: '/apartments', icon: <Building2 className="w-4 h-4" /> }] : []),
    ...(visibility.bills ? [{ name: 'Bills & Utilities', path: '/bills', icon: <Zap className="w-4 h-4 text-amber-500" /> }] : []),
  ];

  if (isAuthenticated) {
    navLinks.push({ name: 'My Bookings', path: '/dashboard?tab=bookings', icon: <CalendarCheck className="w-4 h-4" /> });
  }

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  return (
    <>
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-3">
          {/* Brand Logo */}
          <Link to="/" className="flex shrink-0 items-center gap-2.5 group whitespace-nowrap">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 flex items-center justify-center text-white shadow-md shadow-emerald-600/30 group-hover:scale-105 transition-transform">
              <Sparkles className="w-5 h-5 fill-current" />
            </div>
            <div>
              <span className="text-xl font-bold tracking-tight text-slate-900 font-display">Lofix</span>
              <span className="text-xs text-emerald-600 font-semibold hidden sm:block leading-3">{visibility.cleaning ? 'Cleaning & Home Care' : 'Homes & Services'}</span>
            </div>
          </Link>

          {/* Desktop Nav Links */}
          <nav className="hidden xl:flex shrink-0 items-center gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`flex shrink-0 items-center gap-2 whitespace-nowrap [&>svg]:shrink-0 px-2.5 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isActive(link.path)
                    ? 'bg-emerald-50 text-emerald-700 font-semibold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
                }`}
              >
                {link.icon}
                <span className="whitespace-nowrap">{link.name}</span>
              </Link>
            ))}
          </nav>

          {/* User Profile / Auth Actions */}
          {isAuthenticated && user && <NotificationBell key={user.id} accountId={user.id} />}
          <div className="hidden xl:flex shrink-0 items-center gap-3 whitespace-nowrap">
            {isAuthenticated && user ? (
              <div className="relative">
                <button
                  onClick={() => setIsUserDropdownOpen(!isUserDropdownOpen)}
                  className="flex items-center gap-3 p-1.5 rounded-xl hover:bg-slate-100 transition-colors border border-slate-200"
                >
                  <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-xs border border-emerald-200">
                    {user.firstName ? user.firstName.charAt(0).toUpperCase() : 'U'}
                  </div>
                  <div className="min-w-0 max-w-32 text-left text-xs leading-tight pr-1">
                    <p className="truncate font-semibold text-slate-900">{user.firstName} {user.lastName}</p>
                    <p className="truncate text-[10px] text-slate-500">{user.email}</p>
                  </div>
                  <ChevronDown className="w-4 h-4 text-slate-400" />
                </button>

                {/* Dropdown Menu */}
                {isUserDropdownOpen && (
                  <div
                    className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-slate-200 py-1.5 z-50 animate-in fade-in slide-in-from-top-2"
                    onMouseLeave={() => setIsUserDropdownOpen(false)}
                  >
                    <div className="px-4 py-2 border-b border-slate-100">
                      <p className="text-xs font-semibold text-slate-900">Signed in as</p>
                      <p className="text-xs text-slate-500 truncate">{user.email}</p>
                    </div>
                    <button
                      onClick={() => {
                        navigate('/dashboard?tab=bookings');
                        setIsUserDropdownOpen(false);
                      }}
                      className="w-full text-left px-4 py-2 text-xs font-medium text-slate-700 hover:bg-emerald-50 hover:text-emerald-700 flex items-center gap-2"
                    >
                      <CalendarCheck className="w-4 h-4" />
                      <span>My Bookings</span>
                    </button>
                    <button
                      onClick={() => {
                        navigate('/dashboard?tab=properties');
                        setIsUserDropdownOpen(false);
                      }}
                      className="w-full text-left px-4 py-2 text-xs font-medium text-slate-700 hover:bg-emerald-50 hover:text-emerald-700 flex items-center gap-2"
                    >
                      <BookmarkCheck className="w-4 h-4" />
                      <span>Saved Properties</span>
                    </button>
                    <button
                      onClick={() => {
                        navigate('/dashboard?tab=profile');
                        setIsUserDropdownOpen(false);
                      }}
                      className="w-full text-left px-4 py-2 text-xs font-medium text-slate-700 hover:bg-emerald-50 hover:text-emerald-700 flex items-center gap-2"
                    >
                      <User className="w-4 h-4" />
                      <span>Profile Settings</span>
                    </button>
                    <Link
                      to="/faqs"
                      onClick={() => setIsUserDropdownOpen(false)}
                      className="w-full text-left px-4 py-2 text-xs font-medium text-slate-700 hover:bg-emerald-50 hover:text-emerald-700 flex items-center gap-2"
                    >
                      <HelpCircle className="w-4 h-4" />
                      <span>FAQs</span>
                    </Link>
                    <button
                      onClick={() => {
                        setIsUserDropdownOpen(false);
                        navigate('/contact');
                      }}
                      className="w-full text-left px-4 py-2 text-xs font-medium text-slate-700 hover:bg-emerald-50 hover:text-emerald-700 flex items-center gap-2"
                    >
                      <LifeBuoy className="w-4 h-4 text-emerald-600" />
                      <span>Contact Support</span>
                    </button>
                    <div className="border-t border-slate-100 my-1"></div>
                    <button
                      onClick={() => {
                        logout();
                        setIsUserDropdownOpen(false);
                      }}
                      className="w-full text-left px-4 py-2 text-xs font-medium text-red-600 hover:bg-red-50 flex items-center gap-2"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => openAuth('login')}
                  className="text-slate-700 hover:text-slate-900"
                >
                  Sign In
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => openAuth('register')}
                >
                  Create Account
                </Button>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="flex xl:hidden items-center">
            <button
              aria-label={isMobileMenuOpen ? 'Close navigation' : 'Open navigation'}
              aria-expanded={isMobileMenuOpen}
              aria-controls="mobile-navigation"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="min-h-11 min-w-11 flex items-center justify-center p-2 rounded-xl text-slate-700 hover:bg-slate-100"
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu Dropdown */}
        {isMobileMenuOpen && (
          <div id="mobile-navigation" className="max-h-[calc(100dvh-4rem)] sm:max-h-[calc(100dvh-5rem)] overflow-y-auto overscroll-contain xl:hidden bg-white border-b border-slate-200 px-4 pt-2 pb-6 space-y-3 animate-in slide-in-from-top-2">
            <nav className="space-y-1">
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`min-h-11 flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium ${
                    isActive(link.path)
                      ? 'bg-emerald-50 text-emerald-700 font-semibold'
                      : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {link.icon}
                  <span className="whitespace-nowrap">{link.name}</span>
                </Link>
              ))}
              <button
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  navigate('/contact');
                }}
                className="w-full min-h-11 flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-50 text-left"
              >
                <LifeBuoy className="w-4 h-4 text-emerald-600" />
                <span>Contact Support</span>
              </button>
            </nav>

            <div className="pt-4 border-t border-slate-100">
              {isAuthenticated && user ? (
                <div className="space-y-3">
                  <p className="text-xs font-semibold text-slate-900">{user.firstName} {user.lastName}</p>
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full justify-start"
                    onClick={() => {
                      navigate('/dashboard?tab=profile');
                      setIsMobileMenuOpen(false);
                    }}
                    leftIcon={<User className="w-4 h-4" />}
                  >
                    Profile & Settings
                  </Button>
                  <Link
                    to="/faqs"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="flex items-center gap-2 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                  >
                    <HelpCircle className="w-4 h-4" />
                    <span>FAQs</span>
                  </Link>
                  <Button
                    variant="danger"
                    size="sm"
                    className="w-full justify-start"
                    onClick={() => {
                      logout();
                      setIsMobileMenuOpen(false);
                    }}
                    leftIcon={<LogOut className="w-4 h-4" />}
                  >
                    Logout
                  </Button>
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                  <Button
                    variant="outline"
                    size="md"
                    className="w-full min-h-11"
                    onClick={() => openAuth('login')}
                  >
                    Sign In
                  </Button>
                  <Button
                    variant="primary"
                    size="md"
                    className="w-full min-h-11"
                    onClick={() => openAuth('register')}
                  >
                    Create Free Account
                  </Button>
                </div>
              )}
            </div>
            <div className="flex flex-wrap gap-x-5 gap-y-2 border-t border-slate-100 pt-3 text-xs text-slate-600">
              {[['/privacy', 'Privacy'], ['/terms', 'Terms']].map(([path, label]) => <Link key={path} to={path} onClick={() => setIsMobileMenuOpen(false)} className="inline-flex min-h-11 items-center">{label}</Link>)}
            </div>
          </div>
        )}
      </header>

      {/* Auth Modals */}
      <AuthModals
        isOpen={isAuthModalOpen}
        mode={authMode}
        notice={authNotice}
        onLoginSuccess={() => {
          if (postLoginPath) navigate(postLoginPath);
        }}
        onClose={() => { setIsAuthModalOpen(false); setAuthNotice(null); setPostLoginPath(null); }}
        onSwitchMode={(mode) => setAuthMode(mode)}
      />
    </>
  );
};
