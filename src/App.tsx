import React, { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Link, useNavigate, useLocation } from 'react-router-dom';
import { useCartStore, useWishlistStore } from './store';
import { ShoppingCart, Menu, User, Settings, Search, Package, Heart, Home, MapPin } from 'lucide-react';
import { auth, db } from './lib/firebase';
import { onAuthStateChanged, signInWithPopup, GoogleAuthProvider, signOut } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { Toaster } from 'sonner';
import { motion, AnimatePresence } from 'motion/react';

// Pages
import HomePage from './pages/HomePage';
import CategoryPage from './pages/CategoryPage';
import ProductPage from './pages/ProductPage';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import AdminPage from './pages/AdminPage';
import AccountPage from './pages/AccountPage';
import SearchPage from './pages/SearchPage';
import WishlistPage from './pages/WishlistPage';

function MobileBottomNav({ user, login }: { user: any, login: () => void }) {
  const location = useLocation();
  const cartItems = useCartStore(state => state.items);
  const cartCount = cartItems.reduce((acc, item) => acc + item.qty, 0);
  
  const navItems = [
    { path: '/', icon: <Home className="w-6 h-6" />, label: 'الرئيسية' },
    { path: '/search', icon: <Search className="w-6 h-6" />, label: 'بحث' },
    { path: '/wishlist', icon: <Heart className="w-6 h-6" />, label: 'المفضلة' },
    { path: '/cart', icon: (
      <div className="relative">
        <ShoppingCart className="w-6 h-6" />
        <AnimatePresence>
          {cartCount > 0 && (
            <motion.span 
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0 }}
              className="absolute -top-2 -right-2 bg-tomato text-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center border border-white"
            >
              {cartCount > 9 ? '+9' : cartCount}
            </motion.span>
          )}
        </AnimatePresence>
      </div>
    ), label: 'السلة' },
    { path: user ? '/account' : '#', icon: <User className="w-6 h-6" />, label: user ? 'حسابي' : 'دخول', onClick: !user ? login : undefined },
  ];

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 bg-chalk-white border-t border-crate-brown/10 shadow-[0_-4px_20px_rgba(0,0,0,0.05)] z-50 pb-safe">
      <div className="flex items-center justify-around p-2">
        {navItems.map((item, idx) => {
          const isActive = location.pathname === item.path;
          const content = (
            <div className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-colors ${isActive ? 'text-fresh-green' : 'text-chalkboard/50 hover:text-chalkboard/80'}`}>
              {item.icon}
              <span className="text-[10px] font-bold">{item.label}</span>
            </div>
          );
          
          if (item.onClick) {
            return (
              <button key={idx} onClick={item.onClick} className="flex-1 flex justify-center">
                {content}
              </button>
            );
          }
          
          return (
            <Link key={idx} to={item.path} className="flex-1 flex justify-center">
              {content}
            </Link>
          );
        })}
      </div>
    </div>
  );
}

function Header() {
  const cartItems = useCartStore(state => state.items);
  const cartCount = cartItems.reduce((acc, item) => acc + item.qty, 0);
  const wishlistItems = useWishlistStore(state => state.items);
  const wishlistCount = wishlistItems.length;

  const [user, setUser] = useState<any>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        try {
          const userRef = doc(db, 'users', currentUser.uid);
          const userSnap = await getDoc(userRef);
          if (userSnap.exists()) {
            setIsAdmin(userSnap.data().role === 'admin');
          }
        } catch (error) {
          console.error("Error fetching user data:", error);
        }
      } else {
        setIsAdmin(false);
      }
    });
    return () => unsubscribe();
  }, []);

  const login = async () => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
    } catch (e) {
      console.error(e);
    }
  };

  const logout = () => signOut(auth);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
    }
  };

  return (
    <>
      <header className="bg-chalk-white border-b border-crate-brown/10 sticky top-0 z-40 shadow-sm hidden md:block">
        <div className="max-w-7xl mx-auto px-4 h-20 flex items-center justify-between gap-4">
          <Link to="/" className="text-3xl font-display font-black text-fresh-green flex items-center gap-2 hover:scale-105 transition-transform shrink-0">
            <div className="bg-fresh-green text-white p-2 rounded-xl shadow-sm">
              <ShoppingCart className="w-8 h-8" />
            </div>
            <span>سوق المصريين</span>
          </Link>
          
          <form onSubmit={handleSearch} className="flex-1 max-w-xl mx-4">
            <div className="relative group">
              <input 
                type="text" 
                placeholder="ابحث عن منتجاتك المفضلة..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-paper border border-crate-brown/20 rounded-2xl pl-12 pr-4 py-3 font-medium focus:outline-none focus:ring-2 focus:ring-fresh-green/30 focus:border-fresh-green transition-all shadow-inner"
              />
              <button type="submit" className="absolute left-4 top-1/2 -translate-y-1/2 text-chalkboard/40 group-focus-within:text-fresh-green transition-colors">
                <Search className="w-5 h-5" />
              </button>
            </div>
          </form>

          <div className="flex items-center gap-4 shrink-0">
            {user ? (
              <div className="flex items-center gap-6 bg-paper px-4 py-2 rounded-full border border-crate-brown/10">
                {isAdmin && (
                  <Link to="/admin" className="text-sm font-bold text-chalkboard hover:text-fresh-green flex items-center gap-1 transition-colors">
                    <Settings className="w-4 h-4" /> الإدارة
                  </Link>
                )}
                <Link to="/account" className="text-sm font-bold text-chalkboard hover:text-fresh-green flex items-center gap-1 transition-colors">
                  <User className="w-4 h-4" /> حسابي
                </Link>
                <button onClick={logout} className="text-sm font-bold text-tomato hover:text-tomato/80 transition-colors">
                  خروج
                </button>
              </div>
            ) : (
              <button onClick={login} className="text-sm font-bold text-chalk-white bg-fresh-green px-6 py-2.5 rounded-full hover:bg-fresh-green/90 flex items-center gap-2 transition-colors shadow-sm">
                <User className="w-5 h-5" /> دخول
              </button>
            )}

            <div className="flex items-center gap-4">
              <Link to="/wishlist" className="relative p-3 text-chalkboard hover:text-tomato transition-colors bg-paper rounded-full border border-crate-brown/10 shadow-sm">
                <Heart className="w-6 h-6" />
                <AnimatePresence>
                  {wishlistCount > 0 && (
                    <motion.span 
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      exit={{ scale: 0 }}
                      className="absolute top-0 right-0 bg-fresh-green text-white text-xs font-bold rounded-full w-6 h-6 flex items-center justify-center translate-x-2 -translate-y-2 shadow-sm border-2 border-chalk-white"
                    >
                      {wishlistCount}
                    </motion.span>
                  )}
                </AnimatePresence>
              </Link>

              <Link to="/cart" className="relative p-3 text-chalkboard hover:text-fresh-green transition-colors bg-paper rounded-full border border-crate-brown/10 shadow-sm">
                <ShoppingCart className="w-6 h-6" />
                <AnimatePresence>
                  {cartCount > 0 && (
                    <motion.span 
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      exit={{ scale: 0 }}
                      className="absolute top-0 right-0 bg-tomato text-white text-xs font-bold rounded-full w-6 h-6 flex items-center justify-center translate-x-2 -translate-y-2 shadow-sm border-2 border-chalk-white"
                    >
                      {cartCount}
                    </motion.span>
                  )}
                </AnimatePresence>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Top Header (Minimal) */}
      <header className="md:hidden bg-chalk-white border-b border-crate-brown/10 sticky top-0 z-40 shadow-sm p-4 flex items-center justify-between">
        <Link to="/" className="text-2xl font-display font-black text-fresh-green flex items-center gap-2 shrink-0">
          <div className="bg-fresh-green text-white p-1.5 rounded-lg shadow-sm">
            <ShoppingCart className="w-5 h-5" />
          </div>
          <span>سوق المصريين</span>
        </Link>
        {user && (
          <button onClick={logout} className="text-xs font-bold text-tomato/80 bg-tomato/10 px-3 py-1.5 rounded-full">
            تسجيل خروج
          </button>
        )}
      </header>

      <MobileBottomNav user={user} login={login} />
    </>
  );
}

function MainRoutes({ user, isAdmin }: { user: any, isAdmin: boolean }) {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <motion.div 
        key={location.pathname}
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -15 }}
        transition={{ duration: 0.3 }}
        className="w-full h-full flex flex-col flex-1"
      >
        <Routes location={location}>
          <Route path="/" element={<HomePage />} />
          <Route path="/category/:categoryId" element={<CategoryPage />} />
          <Route path="/product/:productId" element={<ProductPage user={user} />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/checkout" element={<CheckoutPage user={user} />} />
          <Route path="/account" element={<AccountPage user={user} />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/wishlist" element={<WishlistPage />} />
          <Route path="/admin/*" element={isAdmin ? <AdminPage /> : <div className="text-center py-20 text-xl font-bold">غير مصرح لك بالدخول</div>} />
        </Routes>
      </motion.div>
    </AnimatePresence>
  );
}

export default function App() {
  const [user, setUser] = useState<any>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        try {
          const userRef = doc(db, 'users', currentUser.uid);
          const userSnap = await getDoc(userRef);
          if (userSnap.exists()) {
            setIsAdmin(userSnap.data().role === 'admin');
          } else {
            await setDoc(userRef, {
              role: 'customer',
              full_name: currentUser.displayName || 'New User',
              phone: currentUser.phoneNumber || ''
            });
          }
        } catch (error) {
          console.error("Error fetching user data:", error);
          setIsAdmin(false);
        }
      } else {
        setIsAdmin(false);
      }
    });
    return () => unsubscribe();
  }, []);

  return (
    <BrowserRouter>
      <div className="min-h-screen flex flex-col font-body bg-[#fafafa]">
        <Toaster position="bottom-right" toastOptions={{ className: 'font-body font-bold rounded-2xl border-2 border-crate-brown/10 shadow-xl p-4' }} />
        <Header />

        <main className="flex-1 w-full max-w-7xl mx-auto p-4 pb-24 md:pb-6 md:p-6 lg:p-8">
           <MainRoutes user={user} isAdmin={isAdmin} />
        </main>

        <footer className="bg-chalkboard text-chalk-white py-12 mt-auto border-t-[16px] border-fresh-green hidden md:block">
          <div className="max-w-7xl mx-auto px-4 flex flex-col items-center gap-6">
            <div className="text-3xl font-display font-black text-fresh-green flex items-center gap-2">
              <ShoppingCart className="w-8 h-8" />
              <span>سوق المصريين</span>
            </div>
            <p className="font-bold opacity-80 text-lg">أفضل المنتجات بأفضل الأسعار، لبيتك</p>
            <div className="flex flex-col items-center gap-2 mt-2">
              <p className="text-chalk-white/90 font-medium">نخدمكم الآن في <span className="text-fresh-green font-bold">الباجور، المنوفية</span> بالتعاون مع أكبر المحلات</p>
              <a href="https://maps.app.goo.gl/WPH5uhbFPKtWzeiN7" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-sm text-fresh-green hover:text-white transition-colors">
                <MapPin className="w-4 h-4" />
                <span>عرض الموقع على الخريطة</span>
              </a>
            </div>
            <div className="w-24 h-1 bg-fresh-green/50 rounded-full"></div>
            <p className="font-bold opacity-60 text-sm mt-4">© {new Date().getFullYear()} جميع الحقوق محفوظة.</p>
          </div>
        </footer>
      </div>
    </BrowserRouter>
  );
}
