import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, Heart, User, LogOut, LayoutDashboard } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import AuthModal from '@/components/AuthModal';

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [authModal, setAuthModal] = useState<'login' | 'register' | null>(null);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const { user, signOut } = useAuth();
  const location = useLocation();
  const isHome = location.pathname === '/';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navClass = isHome && !scrolled
    ? 'bg-transparent'
    : 'bg-onyx-900 shadow-lg';

  const textClass = isHome && !scrolled ? 'text-white' : 'text-white';

  return (
    <>
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${navClass}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2 group">
              <div className="w-8 h-8 bg-gold-400 rounded-sm flex items-center justify-center">
                <span className="text-onyx-900 font-serif font-bold text-lg leading-none">H</span>
              </div>
              <span className={`font-serif text-xl font-semibold ${textClass}`}>
                HavenStay
              </span>
            </Link>

            {/* Desktop Nav */}
            <div className="hidden md:flex items-center gap-8">
              <Link to="/properties" className={`text-sm font-medium hover:text-gold-400 transition-colors ${textClass}`}>
                Properties
              </Link>
              <Link to="/about" className={`text-sm font-medium hover:text-gold-400 transition-colors ${textClass}`}>
                About
              </Link>
              <Link to="/contact" className={`text-sm font-medium hover:text-gold-400 transition-colors ${textClass}`}>
                Contact
              </Link>
              <Link to="/dashboard" className={`text-sm font-medium hover:text-gold-400 transition-colors ${textClass}`}>
                Host Dashboard
              </Link>
            </div>

            {/* Right Actions */}
            <div className="hidden md:flex items-center gap-3">
              {user ? (
                <div className="relative">
                  <button
                    onClick={() => setUserMenuOpen(!userMenuOpen)}
                    className="flex items-center gap-2 bg-onyx-800 border border-onyx-600 text-white px-4 py-2 rounded-full hover:border-gold-400 transition-all duration-200"
                  >
                    <User size={16} />
                    <span className="text-sm font-medium">{user.email?.split('@')[0]}</span>
                  </button>
                  {userMenuOpen && (
                    <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden animate-scale-in">
                      <Link
                        to="/dashboard"
                        className="flex items-center gap-2 px-4 py-3 text-sm text-onyx-800 hover:bg-gray-50 transition-colors"
                        onClick={() => setUserMenuOpen(false)}
                      >
                        <LayoutDashboard size={15} /> Dashboard
                      </Link>
                      <button
                        onClick={() => { signOut(); setUserMenuOpen(false); }}
                        className="flex items-center gap-2 w-full px-4 py-3 text-sm text-red-600 hover:bg-red-50 transition-colors"
                      >
                        <LogOut size={15} /> Sign Out
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <>
                  <button
                    onClick={() => setAuthModal('login')}
                    className={`text-sm font-medium hover:text-gold-400 transition-colors ${textClass}`}
                  >
                    Sign In
                  </button>
                  <button
                    onClick={() => setAuthModal('register')}
                    className="btn-gold text-sm py-2 px-5"
                  >
                    Register
                  </button>
                </>
              )}
            </div>

            {/* Mobile Menu Toggle */}
            <button
              className={`md:hidden ${textClass}`}
              onClick={() => setMenuOpen(!menuOpen)}
            >
              {menuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {menuOpen && (
          <div className="md:hidden bg-onyx-900 border-t border-onyx-700 px-4 pb-6 animate-slide-up">
            <div className="flex flex-col gap-4 pt-4">
              <Link to="/properties" className="text-white hover:text-gold-400 font-medium" onClick={() => setMenuOpen(false)}>Properties</Link>
              <Link to="/about" className="text-white hover:text-gold-400 font-medium" onClick={() => setMenuOpen(false)}>About</Link>
              <Link to="/contact" className="text-white hover:text-gold-400 font-medium" onClick={() => setMenuOpen(false)}>Contact</Link>
              <Link to="/dashboard" className="text-white hover:text-gold-400 font-medium" onClick={() => setMenuOpen(false)}>Host Dashboard</Link>
              <div className="flex gap-3 pt-2">
                {user ? (
                  <button onClick={() => { signOut(); setMenuOpen(false); }} className="btn-outline text-sm">Sign Out</button>
                ) : (
                  <>
                    <button onClick={() => { setAuthModal('login'); setMenuOpen(false); }} className="btn-outline text-sm">Sign In</button>
                    <button onClick={() => { setAuthModal('register'); setMenuOpen(false); }} className="btn-gold text-sm">Register</button>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </nav>

      <AuthModal
        mode={authModal}
        onClose={() => setAuthModal(null)}
        onSwitch={(m) => setAuthModal(m)}
      />

      {userMenuOpen && (
        <div className="fixed inset-0 z-40" onClick={() => setUserMenuOpen(false)} />
      )}
    </>
  );
}
