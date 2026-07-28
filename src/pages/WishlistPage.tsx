import React from 'react';
import { useWishlistStore } from '../store';
import { ProductCard } from '../components/ProductCard';
import { Heart, ShoppingBag } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Link } from 'react-router-dom';

export default function WishlistPage() {
  const wishlistItems = useWishlistStore(state => state.items);

  return (
    <div className="space-y-8 md:space-y-12">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-chalkboard text-chalk-white p-6 md:p-10 rounded-[2rem] flex flex-col items-center justify-center text-center shadow-xl relative overflow-hidden"
      >
        <motion.div 
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", bounce: 0.5, delay: 0.1 }}
          className="bg-tomato/20 p-4 rounded-full mb-4 relative z-10"
        >
          <Heart className="w-10 h-10 text-tomato fill-tomato" />
        </motion.div>
        <motion.h1 
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-3xl md:text-5xl font-display font-black relative z-10 leading-tight"
        >
          قائمة رغباتي
        </motion.h1>
        <motion.p 
          initial={{ y: 10, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="mt-4 text-chalk-white/80 font-bold relative z-10 text-lg"
        >
          منتجاتك المفضلة التي قمت بحفظها ({wishlistItems.length} منتج)
        </motion.p>
        
        <div className="absolute right-[-20%] top-[-50%] w-64 h-64 bg-tomato/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute left-[-20%] top-[-50%] w-64 h-64 bg-fresh-green/5 rounded-full blur-3xl pointer-events-none"></div>
      </motion.div>

      <AnimatePresence mode="wait">
        {wishlistItems.length === 0 ? (
          <motion.div 
            key="empty"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="text-center py-24 bg-paper rounded-2xl border border-crate-brown/10 shadow-sm flex flex-col items-center"
          >
            <Heart className="w-20 h-20 text-chalkboard/20 mb-6" />
            <p className="text-2xl font-display font-black text-chalkboard/60 mb-2">قائمة الرغبات فارغة</p>
            <p className="text-chalkboard/40 mb-8 text-lg">لم تقم بإضافة أي منتجات إلى مفضلتك بعد</p>
            <Link to="/" className="bg-fresh-green text-white px-8 py-3 rounded-full font-bold hover:bg-fresh-green/90 transition-colors shadow-lg flex items-center gap-2">
              <ShoppingBag className="w-5 h-5" />
              تصفح المنتجات
            </Link>
          </motion.div>
        ) : (
          <motion.div 
            key="grid"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6"
          >
            <AnimatePresence>
              {wishlistItems.map((prod, idx) => (
                <motion.div
                  key={prod.id}
                  layout
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={{ delay: idx * 0.05 }}
                >
                  <ProductCard product={prod} />
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
