import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { doc, getDoc, collection, query, orderBy, getDocs, addDoc, serverTimestamp, updateDoc, increment } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useCartStore, useWishlistStore } from '../store';
import { Minus, Plus, ShoppingCart, CheckCircle, Package, Heart, Star, MessageSquare } from 'lucide-react';
import { PriceTag } from '../components/ProductCard';
import { StarRating } from '../components/StarRating';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'motion/react';

export default function ProductPage({ user }: { user?: any }) {
  const { productId } = useParams();
  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);
  const [reviews, setReviews] = useState<any[]>([]);
  const [loadingReviews, setLoadingReviews] = useState(true);
  const [newReview, setNewReview] = useState({ rating: 0, comment: '' });
  const [submittingReview, setSubmittingReview] = useState(false);
  
  const addItem = useCartStore(state => state.addItem);
  const { toggleItem, isInWishlist } = useWishlistStore();

  useEffect(() => {
    async function fetchData() {
      if (!productId) return;
      try {
        const docSnap = await getDoc(doc(db, 'products', productId));
        if (docSnap.exists()) {
          setProduct({ id: docSnap.id, ...docSnap.data() });
        }
        
        // Fetch reviews
        const reviewsRef = collection(db, `products/${productId}/reviews`);
        const q = query(reviewsRef, orderBy('created_at', 'desc'));
        const reviewDocs = await getDocs(q);
        const fetchedReviews = reviewDocs.docs.map(d => ({ id: d.id, ...d.data() }));
        setReviews(fetchedReviews);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
        setLoadingReviews(false);
      }
    }
    fetchData();
  }, [productId]);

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

  if (!product) {
    return <div className="text-center py-20 text-chalkboard/50 font-bold text-xl">المنتج غير موجود</div>;
  }

  const isWishlisted = isInWishlist(product.id);

  const handleAddToCart = () => {
    addItem({ ...product, qty });
    toast.success(`تمت الإضافة: ${product.name_ar} (${qty})`);
  };

  const handleWishlist = () => {
    toggleItem(product);
    if (!isWishlisted) {
      toast.success('تمت الإضافة للمفضلة');
    } else {
      toast.info('تمت الإزالة من المفضلة');
    }
  };

  const submitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return toast.error('يجب تسجيل الدخول لإضافة تقييم');
    if (newReview.rating === 0) return toast.error('يرجى اختيار تقييم بالنجوم');
    if (!newReview.comment.trim()) return toast.error('يرجى كتابة تعليق');

    setSubmittingReview(true);
    try {
      const reviewData = {
        rating: newReview.rating,
        comment: newReview.comment,
        user_id: user.uid,
        user_name: user.displayName || 'مستخدم',
        created_at: serverTimestamp()
      };
      
      const docRef = await addDoc(collection(db, `products/${productId}/reviews`), reviewData);
      
      // Update local reviews list
      setReviews([{ id: docRef.id, ...reviewData, created_at: new Date() }, ...reviews]);
      
      // Update product rating and count in Firestore
      const newCount = (product.review_count || 0) + 1;
      const currentTotal = (product.rating || 0) * (product.review_count || 0);
      const newRating = (currentTotal + newReview.rating) / newCount;
      
      await updateDoc(doc(db, 'products', productId!), {
        rating: newRating,
        review_count: newCount
      });
      
      setProduct({ ...product, rating: newRating, review_count: newCount });
      setNewReview({ rating: 0, comment: '' });
      toast.success('تمت إضافة تقييمك بنجاح');
    } catch (error) {
      console.error(error);
      toast.error('حدث خطأ أثناء إضافة التقييم');
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="space-y-6 md:space-y-12">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-chalk-white rounded-[1.5rem] md:rounded-[2rem] p-4 md:p-10 shadow-lg border border-crate-brown/10 flex flex-col md:flex-row gap-6 md:gap-10 relative"
      >
        <button
          onClick={handleWishlist}
          className="absolute top-4 left-4 md:top-6 md:left-6 z-20 w-10 h-10 md:w-12 md:h-12 flex items-center justify-center bg-white/90 backdrop-blur-sm border border-crate-brown/10 rounded-full shadow-sm hover:shadow-md transition-all active:scale-95"
        >
          <Heart className={`w-5 h-5 md:w-6 md:h-6 ${isWishlisted ? 'text-tomato fill-tomato' : 'text-chalkboard/40'}`} />
        </button>

        <div className="md:w-1/2 mt-4 md:mt-0">
          <div className="aspect-square bg-paper rounded-2xl overflow-hidden border border-crate-brown/10 relative p-2 flex items-center justify-center">
             <PriceTag price={product.price} discountPrice={product.discount_price} />
             {product.image_url ? (
                <motion.img 
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.5 }}
                  src={product.image_url} 
                  alt={product.name_ar} 
                  className="w-full h-full object-cover rounded-xl shadow-sm" 
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-crate-brown/30 text-lg">بدون صورة</div>
              )}
          </div>
        </div>
        <div className="md:w-1/2 flex flex-col justify-center">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
          >
            <div className="inline-flex items-center gap-1 bg-fresh-green/10 text-fresh-green px-3 py-1 rounded-full text-sm font-bold mb-3 md:mb-4">
              <CheckCircle className="w-4 h-4" /> متوفر
            </div>
            <h1 className="text-3xl md:text-5xl font-display font-black text-chalkboard mb-2 leading-tight">{product.name_ar}</h1>
            
            <div className="mb-4 md:mb-6">
              <StarRating rating={product.rating || 0} count={product.review_count || 0} size={18} />
            </div>

            <p className="text-chalkboard/60 font-bold text-base md:text-lg mb-4 md:mb-6 flex items-center gap-2 border-b border-crate-brown/10 pb-4">
               <Package className="w-5 h-5" /> الوحدة: <span className="text-chalkboard">{product.unit}</span>
            </p>

            <p className="text-chalkboard/80 leading-relaxed mb-8 md:mb-10 text-base md:text-lg">
              {product.description || 'لا يوجد وصف متاح لهذا المنتج.'}
            </p>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mt-auto space-y-4 md:space-y-6 bg-paper p-4 md:p-6 rounded-2xl border-2 border-crate-brown/10 border-dashed"
          >
            <div className="flex items-center gap-4 justify-between">
              <span className="font-bold text-chalkboard text-base md:text-lg">الكمية:</span>
              <div className="flex items-center bg-chalk-white rounded-xl p-1 border border-crate-brown/20 shadow-sm">
                <button 
                  onClick={() => setQty(Math.max(1, qty - 1))}
                  className="w-10 h-10 flex items-center justify-center bg-paper rounded-lg shadow-sm text-chalkboard hover:text-fresh-green border border-crate-brown/10"
                >
                  <Minus className="w-5 h-5" />
                </button>
                <span className="w-16 text-center font-price font-bold text-xl">{qty}</span>
                <button 
                  onClick={() => setQty(qty + 1)}
                  className="w-10 h-10 flex items-center justify-center bg-paper rounded-lg shadow-sm text-chalkboard hover:text-fresh-green border border-crate-brown/10"
                >
                  <Plus className="w-5 h-5" />
                </button>
              </div>
            </div>

            <motion.button 
              whileTap={{ scale: 0.95 }}
              onClick={handleAddToCart}
              className="w-full bg-fresh-green hover:bg-fresh-green/90 text-white font-bold text-lg md:text-xl py-3 md:py-4 rounded-xl flex items-center justify-center gap-3 transition-colors shadow-lg"
            >
              <ShoppingCart className="w-6 h-6" />
              أضف إلى السلة
            </motion.button>
          </motion.div>
        </div>
      </motion.div>

      {/* Reviews Section */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="bg-chalk-white rounded-[2rem] p-6 md:p-10 shadow-lg border border-crate-brown/10"
      >
        <div className="flex items-center gap-3 mb-8 border-b border-crate-brown/10 pb-6">
          <MessageSquare className="w-8 h-8 text-fresh-green" />
          <h2 className="text-3xl font-display font-black text-chalkboard">تقييمات المنتج</h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* Review Form */}
          <div className="lg:col-span-1 bg-paper p-6 rounded-2xl border border-crate-brown/10 h-fit">
            <h3 className="text-xl font-bold text-chalkboard mb-4">أضف تقييمك</h3>
            {!user ? (
              <div className="text-center py-6 bg-chalk-white rounded-xl border border-crate-brown/10 border-dashed">
                <p className="text-chalkboard/60 mb-2">يرجى تسجيل الدخول لإضافة تقييم</p>
              </div>
            ) : (
              <form onSubmit={submitReview} className="space-y-4">
                <div>
                  <label className="block text-sm font-bold text-chalkboard/80 mb-2">التقييم</label>
                  <StarRating 
                    rating={newReview.rating} 
                    size={24} 
                    interactive 
                    onChange={(r) => setNewReview({ ...newReview, rating: r })} 
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-chalkboard/80 mb-2">التعليق</label>
                  <textarea
                    value={newReview.comment}
                    onChange={(e) => setNewReview({ ...newReview, comment: e.target.value })}
                    className="w-full bg-chalk-white border-2 border-crate-brown/10 rounded-xl p-3 focus:border-fresh-green focus:outline-none transition-colors resize-none h-24"
                    placeholder="شاركنا رأيك في المنتج..."
                    required
                  />
                </div>
                <button
                  type="submit"
                  disabled={submittingReview}
                  className="w-full bg-fresh-green hover:bg-fresh-green/90 text-white font-bold py-3 rounded-xl transition-colors disabled:opacity-50 shadow-sm"
                >
                  {submittingReview ? 'جاري الإرسال...' : 'إرسال التقييم'}
                </button>
              </form>
            )}
          </div>

          {/* Reviews List */}
          <div className="lg:col-span-2 space-y-4">
            {loadingReviews ? (
              <div className="text-center py-10 text-chalkboard/50 font-bold">جاري تحميل التقييمات...</div>
            ) : reviews.length === 0 ? (
              <div className="text-center py-16 bg-paper rounded-2xl border border-crate-brown/10 border-dashed">
                <Star className="w-12 h-12 text-chalkboard/20 mx-auto mb-4" />
                <p className="text-xl font-bold text-chalkboard/50">لا توجد تقييمات بعد</p>
                <p className="text-chalkboard/40 mt-1">كن أول من يقيم هذا المنتج!</p>
              </div>
            ) : (
              <AnimatePresence>
                {reviews.map((review, idx) => (
                  <motion.div
                    key={review.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    className="bg-chalk-white border border-crate-brown/10 rounded-2xl p-5 shadow-sm"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-fresh-green/10 text-fresh-green rounded-full flex items-center justify-center font-bold font-display text-lg">
                          {review.user_name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-bold text-chalkboard">{review.user_name}</p>
                          <span className="text-xs text-chalkboard/50">
                            {review.created_at?.toDate ? review.created_at.toDate().toLocaleDateString('ar-EG') : 'الآن'}
                          </span>
                        </div>
                      </div>
                      <StarRating rating={review.rating} size={14} />
                    </div>
                    <p className="text-chalkboard/80 leading-relaxed bg-paper/50 p-4 rounded-xl">
                      {review.comment}
                    </p>
                  </motion.div>
                ))}
              </AnimatePresence>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
