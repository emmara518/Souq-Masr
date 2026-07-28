import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { ProductCard } from '../components/ProductCard';
import { Search } from 'lucide-react';
import { motion } from 'motion/react';

export default function SearchPage() {
  const [searchParams] = useSearchParams();
  const q = searchParams.get('q') || '';
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchResults() {
      setLoading(true);
      try {
        const prodSnap = await getDocs(query(collection(db, 'products'), where('is_active', '==', true)));
        const allProducts = prodSnap.docs.map(d => ({ id: d.id, ...d.data() }));
        
        const filtered = allProducts.filter((p: any) => 
          (p.name_ar && p.name_ar.includes(q)) || 
          (p.name_en && p.name_en.toLowerCase().includes(q.toLowerCase())) ||
          (p.description && p.description.includes(q))
        );
        
        setProducts(filtered);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }

    if (q) {
      fetchResults();
    } else {
      setProducts([]);
      setLoading(false);
    }
  }, [q]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
          className="w-12 h-12 border-4 border-fresh-green border-t-transparent rounded-full"
        />
      </div>
    );
  }

  return (
    <div className="space-y-6 md:space-y-10">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-chalkboard text-chalk-white p-6 md:p-10 rounded-[2rem] flex flex-col items-center justify-center text-center shadow-xl relative overflow-hidden"
      >
          <motion.h1 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="text-3xl md:text-5xl font-display font-black relative z-10 leading-tight"
          >
            نتائج البحث
          </motion.h1>
          <motion.p 
            initial={{ y: 10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="mt-4 text-chalk-white/80 font-bold relative z-10 flex items-center justify-center gap-2 text-lg"
          >
            <Search className="w-5 h-5" /> "{q}"
          </motion.p>
          <div className="absolute right-[-20%] top-[-50%] w-64 h-64 bg-fresh-green/10 rounded-full blur-3xl pointer-events-none"></div>
          <div className="absolute left-[-20%] top-[-50%] w-64 h-64 bg-fresh-green/5 rounded-full blur-3xl pointer-events-none"></div>
      </motion.div>

      {products.length === 0 ? (
        <div className="text-center py-20 bg-paper rounded-2xl border border-crate-brown/10 shadow-sm">
          <p className="text-xl font-bold text-chalkboard/50 mb-2">لم نجد نتائج مطابقة لبحثك</p>
          <p className="text-chalkboard/40">يرجى المحاولة بكلمات مختلفة</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
          {products.map((prod, idx) => (
            <motion.div
              key={prod.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
            >
              <ProductCard product={prod} />
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
