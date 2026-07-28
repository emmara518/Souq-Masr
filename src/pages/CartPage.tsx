import { Link, useNavigate } from 'react-router-dom';
import { useCartStore } from '../store';
import { Minus, Plus, Trash2, ArrowRight, ShoppingCart } from 'lucide-react';

export default function CartPage() {
  const { items, updateQuantity, removeItem, getTotal } = useCartStore();
  const navigate = useNavigate();

  if (items.length === 0) {
    return (
      <div className="text-center py-32 bg-chalk-white rounded-card shadow-sm border-2 border-crate-brown/10">
        <div className="w-24 h-24 bg-paper rounded-full flex items-center justify-center mx-auto mb-6 border border-crate-brown/20">
          <ShoppingCart className="w-10 h-10 text-crate-brown/30" />
        </div>
        <h2 className="text-3xl font-display text-chalkboard mb-4">السلة لسه فاضية، يلا نملاها 🛒</h2>
        <p className="text-chalkboard/60 mb-8 font-medium">لم تقم بإضافة أي منتجات إلى سلة التسوق بعد.</p>
        <Link to="/" className="inline-block bg-fresh-green text-white font-bold py-3 px-8 rounded-card hover:bg-fresh-green/90 transition-colors shadow-sm">
          تصفح الأقسام
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col lg:flex-row gap-6 md:gap-8">
      <div className="lg:w-2/3 space-y-0 bg-chalk-white p-4 md:p-6 rounded-[1.5rem] md:rounded-[2rem] shadow-sm border border-crate-brown/10">
        <h1 className="text-2xl md:text-4xl font-display font-black text-chalkboard mb-6 md:mb-8 border-b-2 border-crate-brown/10 pb-4">سلة التسوق ({items.length})</h1>
        {items.map((item, index) => (
          <div key={item.id} className={`py-4 md:py-6 flex flex-col md:flex-row items-start md:items-center gap-4 md:gap-6 relative ${index !== items.length - 1 ? 'border-b border-dashed border-crate-brown/20' : ''}`}>
             <div className="flex items-center gap-4 w-full md:w-auto">
               <div className="w-20 h-20 md:w-24 md:h-24 bg-paper rounded-2xl overflow-hidden shrink-0 border border-crate-brown/10 relative">
                {item.image_url ? (
                  <img src={item.image_url} alt={item.name_ar} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-crate-brown/30 text-sm">بدون صورة</div>
                )}
               </div>
               
               <div className="flex-1 md:hidden">
                 <Link to={`/product/${item.id}`} className="font-bold text-base text-chalkboard hover:text-fresh-green line-clamp-2">{item.name_ar}</Link>
                 <div className="font-price font-bold text-lg text-fresh-green">{item.discount_price || item.price} ج.م</div>
               </div>
             </div>
             
             <div className="hidden md:block flex-1">
               <Link to={`/product/${item.id}`} className="font-bold text-xl text-chalkboard hover:text-fresh-green line-clamp-1">{item.name_ar}</Link>
               <p className="text-chalkboard/60 text-sm font-medium mb-2">{item.unit}</p>
               <div className="font-price font-bold text-xl">{item.discount_price || item.price} ج.م</div>
             </div>

             <div className="flex flex-row md:flex-col items-center justify-between w-full md:w-auto gap-4 shrink-0 mt-2 md:mt-0">
               <div className="flex items-center bg-paper rounded-xl p-1 border border-crate-brown/20">
                  <button 
                    onClick={() => updateQuantity(item.id, Math.max(1, item.qty - 1))}
                    className="w-8 h-8 flex items-center justify-center bg-chalk-white rounded-lg shadow-sm text-chalkboard hover:text-fresh-green border border-crate-brown/10"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-10 md:w-12 text-center font-price font-bold text-lg">{item.qty}</span>
                  <button 
                    onClick={() => updateQuantity(item.id, item.qty + 1)}
                    className="w-8 h-8 flex items-center justify-center bg-chalk-white rounded-lg shadow-sm text-chalkboard hover:text-fresh-green border border-crate-brown/10"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
               <button onClick={() => removeItem(item.id)} className="text-chalkboard/40 hover:text-tomato p-2 md:p-1 bg-paper md:bg-transparent rounded-lg md:rounded-none transition-colors flex items-center gap-1 text-sm font-bold">
                 <Trash2 className="w-5 h-5 md:w-4 md:h-4" />
                 <span className="md:hidden">حذف</span>
               </button>
             </div>
          </div>
        ))}
      </div>

      <div className="lg:w-1/3">
        <div className="bg-chalkboard text-chalk-white p-6 rounded-[1.5rem] md:rounded-[2rem] shadow-md sticky top-24 lg:-rotate-1">
          <h2 className="text-2xl font-display font-black text-white mb-6 border-b border-white/10 pb-4">ملخص الطلب</h2>
          
          <div className="space-y-4 mb-6 text-chalk-white/80 font-medium font-price text-base md:text-lg">
            <div className="flex justify-between border-b border-white/10 pb-2 border-dashed">
              <span>المجموع الفرعي</span>
              <span className="font-bold">{getTotal()} ج.م</span>
            </div>
            <div className="flex justify-between border-b border-white/10 pb-2 border-dashed">
              <span>رسوم التوصيل</span>
              <span className="font-bold text-sm flex items-center">يحدد لاحقاً</span>
            </div>
          </div>
          
          <div className="border-t-4 border-white/20 pt-6 mb-8 flex justify-between items-end">
            <span className="font-bold text-white text-xl">الإجمالي المتوقع</span>
            <span className="text-4xl font-price font-black text-tomato">{getTotal()} ج.م</span>
          </div>

          <button 
            onClick={() => navigate('/checkout')}
            className="w-full bg-fresh-green hover:bg-fresh-green/90 text-white font-bold text-lg py-4 rounded-card flex items-center justify-center gap-2 transition-colors active:scale-95 shadow-sm"
          >
            متابعة الشراء <ArrowRight className="w-5 h-5 rotate-180" />
          </button>
        </div>
      </div>
    </div>
  );
}


// I need to add ShoppingCart icon import. I'll fix that.
