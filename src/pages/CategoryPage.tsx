import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { collection, getDocs, query, where, getDoc, doc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { ProductCard } from '../components/ProductCard';
import { motion } from 'motion/react';

export default function CategoryPage() {
  const { categoryId } = useParams();
  const [category, setCategory] = useState<any>(null);
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState('newest'); // 'newest', 'price_asc', 'price_desc'

  useEffect(() => {
    async function fetchData() {
      if (!categoryId) return;
      try {
        setLoading(true);
        const catSnap = await getDoc(doc(db, 'categories', categoryId));
        if (catSnap.exists()) {
          setCategory({ id: catSnap.id, ...catSnap.data() });
        }

        const prodSnap = await getDocs(query(collection(db, 'products'), where('category_id', '==', categoryId)));
        setProducts(prodSnap.docs.map(d => ({ id: d.id, ...d.data() })));
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [categoryId]);

  const sortedProducts = [...products].sort((a, b) => {
    if (sortBy === 'price_asc') {
      const priceA = a.discount_price || a.price;
      const priceB = b.discount_price || b.price;
      return priceA - priceB;
    }
    if (sortBy === 'price_desc') {
      const priceA = a.discount_price || a.price;
      const priceB = b.discount_price || b.price;
      return priceB - priceA;
    }
    // newest (fallback to 0 if created_at is missing)
    const timeA = a.created_at ? new Date(a.created_at).getTime() : 0;
    const timeB = b.created_at ? new Date(b.created_at).getTime() : 0;
    return timeB - timeA;
  });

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

  if (!category) {
    return <div className="text-center py-20 text-chalkboard/50 font-bold text-xl">القسم غير موجود</div>;
  }

  return (
    <div className="space-y-6 md:space-y-12">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative bg-chalkboard text-chalk-white rounded-[1.5rem] md:rounded-[2rem] overflow-hidden min-h-[200px] md:min-h-[250px] flex items-center justify-center p-6 md:p-8 shadow-xl"
      >
        {category.image_url && (
          <div className="absolute inset-0 z-0">
            <img src={category.image_url} alt={category.name_ar} className="w-full h-full object-cover opacity-40" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
          </div>
        )}
        <div className="relative z-10 text-center">
          <motion.h1 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-3xl md:text-5xl font-display font-black text-white"
          >
            {category.name_ar}
          </motion.h1>
          <motion.p 
            initial={{ y: 10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="text-white/80 font-medium mt-2 text-base md:text-lg"
          >
            تصفح أفضل المنتجات في هذا القسم ({products.length} منتج)
          </motion.p>
        </div>
      </motion.div>

      {/* Sort Filters */}
      <div className="flex gap-2 overflow-x-auto pb-2 snap-x no-scrollbar -mx-4 px-4 md:mx-0 md:px-0">
        <button 
          onClick={() => setSortBy('newest')}
          className={`shrink-0 px-4 md:px-5 py-2 rounded-xl font-bold text-sm transition-colors border shadow-sm ${
            sortBy === 'newest' 
              ? 'bg-chalkboard text-chalk-white border-chalkboard' 
              : 'bg-chalk-white text-chalkboard border-crate-brown/20 hover:border-fresh-green/50'
          }`}
        >
          الأحدث
        </button>
        <button 
          onClick={() => setSortBy('price_asc')}
          className={`shrink-0 px-4 md:px-5 py-2 rounded-xl font-bold text-sm transition-colors border shadow-sm ${
            sortBy === 'price_asc' 
              ? 'bg-chalkboard text-chalk-white border-chalkboard' 
              : 'bg-chalk-white text-chalkboard border-crate-brown/20 hover:border-fresh-green/50'
          }`}
        >
          الأرخص أولاً
        </button>
        <button 
          onClick={() => setSortBy('price_desc')}
          className={`shrink-0 px-4 md:px-5 py-2 rounded-xl font-bold text-sm transition-colors border shadow-sm ${
            sortBy === 'price_desc' 
              ? 'bg-chalkboard text-chalk-white border-chalkboard' 
              : 'bg-chalk-white text-chalkboard border-crate-brown/20 hover:border-fresh-green/50'
          }`}
        >
          الأعلى سعراً
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-6">
        {sortedProducts.map((prod, idx) => (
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
      {products.length === 0 && (
        <div className="text-center py-20 text-chalkboard/40 font-medium">
          لا يوجد منتجات في هذا القسم حالياً
        </div>
      )}
    </div>
  );
}

