import React from 'react';
import { Link } from 'react-router-dom';
import { useCartStore, useWishlistStore } from '../store';
import { toast } from 'sonner';
import { motion } from 'motion/react';
import { Heart } from 'lucide-react';

import { StarRating } from './StarRating';

export function PriceTag({ price, discountPrice }: { price: number; discountPrice?: number }) {
  return (
    <div className="absolute top-2 right-2 flex flex-col items-end gap-1 pointer-events-none z-10">
      {discountPrice && (
        <span className="bg-tomato text-white text-xs font-bold px-2 py-0.5 rounded shadow-sm">
          خصم
        </span>
      )}
      <div 
        className="bg-chalkboard text-chalk-white rounded-tag p-1.5 shadow-md flex flex-col items-center justify-center leading-none"
        style={{ transform: 'rotate(-3deg)' }}
      >
        <span className="font-price font-bold text-lg">{discountPrice || price}</span>
        <span className="text-[10px] font-bold opacity-90 mt-0.5">ج.م</span>
      </div>
      {discountPrice && (
        <span className="bg-white/90 text-chalkboard/70 text-xs font-price font-bold px-1.5 rounded shadow-sm line-through">
          {price} ج.م
        </span>
      )}
    </div>
  );
}

export const ProductCard: React.FC<{ product: any }> = ({ product }) => {
  const addItem = useCartStore(state => state.addItem);
  const { toggleItem, isInWishlist } = useWishlistStore();
  const isWishlisted = isInWishlist(product.id);

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    addItem({ ...product, qty: 1 });
    toast.success(`تمت الإضافة: ${product.name_ar}`);
  };

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    toggleItem(product);
    if (!isWishlisted) {
      toast.success('تمت الإضافة للمفضلة');
    } else {
      toast.info('تمت الإزالة من المفضلة');
    }
  };

  return (
    <motion.div 
      whileHover={{ y: -5 }}
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.2 }}
      className="bg-chalk-white rounded-[1.25rem] md:rounded-[1.5rem] p-2.5 md:p-4 shadow-sm hover:shadow-lg hover:border-fresh-green/30 border border-crate-brown/10 flex flex-col justify-between group relative overflow-hidden h-full transition-all"
    >
      <Link to={`/product/${product.id}`} className="block flex-1 flex flex-col relative z-10">
        <div className="aspect-square bg-paper rounded-xl md:rounded-2xl mb-3 md:mb-4 overflow-hidden relative border border-crate-brown/10 group-hover:border-fresh-green/20 transition-colors">
          <PriceTag price={product.price} discountPrice={product.discount_price} />
          
          <button
            onClick={handleWishlist}
            className="absolute top-2 left-2 z-20 w-7 h-7 md:w-8 md:h-8 flex items-center justify-center bg-white/80 backdrop-blur-sm rounded-full shadow-sm hover:bg-white transition-colors"
          >
            <Heart className={`w-4 h-4 md:w-5 md:h-5 ${isWishlisted ? 'text-tomato fill-tomato' : 'text-chalkboard/40'}`} />
          </button>
          
          {product.image_url ? (
            <motion.img 
              whileHover={{ scale: 1.1 }}
              transition={{ duration: 0.4 }}
              src={product.image_url} 
              alt={product.name_ar} 
              className="w-full h-full object-cover" 
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-crate-brown/30 bg-paper text-sm">بدون صورة</div>
          )}
        </div>
        <div className="flex-1 flex flex-col">
          <h3 className="text-sm md:text-base font-bold text-chalkboard mb-1 line-clamp-2 leading-snug group-hover:text-fresh-green transition-colors">{product.name_ar}</h3>
          <p className="text-xs md:text-sm text-chalkboard/60 font-medium mb-1.5 md:mb-2">{product.unit}</p>
          <div className="mb-2 md:mb-3">
            <StarRating rating={product.rating || 0} count={product.review_count || 0} size={12} />
          </div>
        </div>
      </Link>
      <motion.button 
        whileTap={{ scale: 0.95 }}
        onClick={handleAdd}
        className="w-full relative z-20 bg-fresh-green text-white hover:bg-fresh-green/90 transition-colors font-bold text-sm md:text-base py-2 rounded-xl md:rounded-card active:scale-95 duration-200 mt-auto shadow-sm"
      >
        أضف للسلة
      </motion.button>
    </motion.div>
  );
};


