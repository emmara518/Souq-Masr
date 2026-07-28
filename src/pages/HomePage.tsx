import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { collection, getDocs, query, limit } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { ProductCard } from '../components/ProductCard';
import { motion } from 'motion/react';
import { ArrowLeft, MapPin } from 'lucide-react';

export default function HomePage() {
  const [categories, setCategories] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const catSnap = await getDocs(query(collection(db, 'categories')));
        const catData = catSnap.docs.map(d => ({ id: d.id, ...d.data() as any }));
        catData.sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));
        setCategories(catData);

        const prodSnap = await getDocs(query(collection(db, 'products'), limit(8)));
        setProducts(prodSnap.docs.map(d => ({ id: d.id, ...d.data() })));
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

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
    <div className="space-y-8 md:space-y-12">
      {/* Banner */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-fresh-green rounded-[1.5rem] md:rounded-category p-6 md:p-16 text-chalk-white flex flex-col md:flex-row items-center justify-between shadow-lg border-b-4 md:border-b-8 border-tomato relative overflow-hidden"
      >
        <div className="space-y-4 md:space-y-6 max-w-lg relative z-10 text-center md:text-right">
          <motion.h1 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="text-3xl md:text-6xl font-display font-black leading-tight tracking-wide text-white"
          >
            مقاضيك كلها، <br/> لغاية باب بيتك
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="text-chalk-white/90 text-base md:text-xl font-bold leading-relaxed"
          >
            اطلب الخضار، الفاكهة، اللحوم وكل مستلزمات البيت بأفضل الأسعار وأسرع توصيل.
          </motion.p>
          <motion.div
             initial={{ opacity: 0, y: 20 }}
             animate={{ opacity: 1, y: 0 }}
             transition={{ delay: 0.4 }}
             className="pt-2 md:pt-4"
          >
             <a href="#categories" className="inline-flex items-center justify-center w-full md:w-auto gap-2 bg-tomato text-white px-8 py-3.5 rounded-xl md:rounded-full font-bold text-lg hover:bg-tomato/90 transition-colors shadow-lg hover:shadow-xl hover:-translate-y-1 duration-200">
              تسوق الآن
              <ArrowLeft className="w-5 h-5" />
            </a>
          </motion.div>
        </div>
        <div className="absolute inset-0 z-0 opacity-20 bg-[url('https://images.unsplash.com/photo-1542838132-92c53300491e?w=1200&q=80')] bg-cover bg-center" />
        <div className="absolute inset-0 bg-gradient-to-t md:bg-gradient-to-l from-fresh-green/90 to-transparent z-0" />
      </motion.div>

      {/* Location Banner */}
      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="bg-paper border-2 border-fresh-green/20 rounded-[1.25rem] p-4 md:p-6 flex flex-col md:flex-row items-center justify-between gap-4 shadow-sm"
      >
        <div className="flex items-center gap-4 text-center md:text-right">
          <div className="bg-fresh-green/10 p-3 rounded-full shrink-0 hidden md:block">
            <MapPin className="w-8 h-8 text-fresh-green" />
          </div>
          <div>
            <h3 className="text-lg md:text-xl font-display font-black text-chalkboard flex items-center justify-center md:justify-start gap-2 mb-1">
              <MapPin className="w-5 h-5 text-fresh-green md:hidden" />
              نخدمكم الآن في الباجور، المنوفية
            </h3>
            <p className="text-chalkboard/70 font-medium text-sm md:text-base">
              بالتعاون مع أكبر المحلات في الباجور لنضمن لك جودة عالية وتوصيل سريع.
            </p>
          </div>
        </div>
        <a 
          href="https://maps.app.goo.gl/WPH5uhbFPKtWzeiN7" 
          target="_blank" 
          rel="noopener noreferrer"
          className="bg-white border border-crate-brown/10 hover:border-fresh-green text-chalkboard hover:text-fresh-green font-bold py-2.5 px-6 rounded-xl transition-all shadow-sm w-full md:w-auto text-center"
        >
          عرض الموقع
        </a>
      </motion.div>

      {/* Categories */}
      <section id="categories">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl md:text-4xl font-display font-black text-chalkboard flex items-center gap-3">
            الأقسام
          </h2>
        </div>
        <div className="flex gap-3 md:gap-4 overflow-x-auto pb-4 snap-x no-scrollbar -mx-4 px-4 md:mx-0 md:px-0">
          {categories.map((cat, idx) => (
            <motion.div
              key={cat.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: idx * 0.05 }}
              className="shrink-0 w-[110px] md:w-48 snap-start"
            >
              <Link to={`/category/${cat.id}`} className="bg-chalk-white rounded-[1.25rem] p-3 md:p-4 shadow-sm hover:shadow-lg transition-all duration-300 text-center flex flex-col items-center gap-2 md:gap-4 border border-crate-brown/10 hover:border-fresh-green/50 group block h-full">
                <div className="w-16 h-16 md:w-32 md:h-32 bg-paper rounded-full flex items-center justify-center overflow-hidden border border-crate-brown/10 group-hover:border-fresh-green transition-colors">
                  {cat.image_url ? (
                    <motion.img 
                      whileHover={{ scale: 1.1 }}
                      transition={{ duration: 0.4 }}
                      src={cat.image_url} 
                      alt={cat.name_ar} 
                      className="w-full h-full object-cover" 
                    />
                  ) : (
                    <div className="text-chalkboard/40 font-display text-4xl">{cat.name_ar[0]}</div>
                  )}
                </div>
                <span className="font-bold text-chalkboard text-base md:text-lg group-hover:text-fresh-green transition-colors">{cat.name_ar}</span>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section>
        <div className="flex justify-between items-end mb-6">
          <h2 className="text-2xl md:text-4xl font-display font-black text-chalkboard flex items-center gap-3">
            وصل حديثاً
          </h2>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-6">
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
      </section>
    </div>
  );
}
