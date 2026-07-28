import React, { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { useCartStore } from '../store';
import { db } from '../lib/firebase';
import { collection, addDoc } from 'firebase/firestore';
import { PriceTag } from '../components/ProductCard';

export default function CheckoutPage({ user }: { user: any }) {
  const { items, getTotal, clearCart } = useCartStore();
  const navigate = useNavigate();
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (items.length === 0) {
    return <Navigate to="/cart" replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      setError('يجب تسجيل الدخول لإتمام الطلب');
      return;
    }
    if (!address || !phone) {
      setError('يرجى إدخال العنوان ورقم الهاتف');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const orderData = {
        customer_id: user.uid,
        status: 'pending',
        total: getTotal(),
        items: items.map(item => ({
          product_id: item.id,
          qty: item.qty,
          price: item.discount_price || item.price,
          name_ar: item.name_ar, // For easy display
        })),
        delivery_address: address,
        phone: phone,
        created_at: new Date().toISOString(), // Using ISO string to match schema
      };

      await addDoc(collection(db, 'orders'), orderData);
      clearCart();
      navigate('/orders');
    } catch (err: any) {
      console.error(err);
      setError('حدث خطأ أثناء إرسال الطلب. يرجى المحاولة مرة أخرى.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-3xl md:text-4xl font-display font-black text-chalkboard mb-6 md:mb-8">إتمام الطلب</h1>
      
      <div className="bg-chalk-white p-4 md:p-8 rounded-[1.5rem] md:rounded-card shadow-sm border border-crate-brown/10">
        <form onSubmit={handleSubmit} className="space-y-4 md:space-y-6">
          {error && <div className="bg-error/10 text-error p-4 rounded-xl font-bold border border-error/20">{error}</div>}
          
          <div>
            <label className="block text-sm font-bold text-chalkboard mb-2">رقم الهاتف للتواصل</label>
            <input 
              type="tel" 
              value={phone}
              onChange={e => setPhone(e.target.value)}
              placeholder="مثال: 010xxxxxxxx"
              className="w-full bg-paper border border-crate-brown/20 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-fresh-green/30 focus:border-fresh-green transition-all font-price"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-chalkboard mb-2">عنوان التوصيل بالتفصيل</label>
            <textarea 
              value={address}
              onChange={e => setAddress(e.target.value)}
              placeholder="اسم الشارع، رقم العمارة، رقم الشقة، علامة مميزة..."
              rows={4}
              className="w-full bg-paper border border-crate-brown/20 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-fresh-green/30 focus:border-fresh-green transition-all"
              required
            />
          </div>

          <div className="bg-paper p-4 md:p-6 rounded-xl border-2 border-crate-brown/20 border-dashed relative overflow-hidden mt-6">
            <div className="relative z-10">
              <div className="flex flex-col md:flex-row md:justify-between md:items-center text-lg font-bold text-chalkboard mb-2">
                <span className="mb-1 md:mb-0">الإجمالي المطلوب دفعه:</span>
                <span className="text-3xl font-price font-black text-fresh-green">{getTotal()} ج.م</span>
              </div>
              <p className="text-sm font-bold text-tomato inline-block bg-tomato/10 px-2 py-1 rounded-lg">الدفع عند الاستلام (كاش)</p>
            </div>
            <div className="absolute left-[-5%] top-[-20%] opacity-5 text-9xl font-price font-black pointer-events-none">
              $
            </div>
          </div>

          <button 
            type="submit"
            disabled={loading}
            className="w-full bg-fresh-green hover:bg-fresh-green/90 text-white font-bold text-lg md:text-xl py-3 md:py-4 rounded-xl md:rounded-card transition-colors active:scale-[0.98] disabled:opacity-70 disabled:active:scale-100 shadow-sm"
          >
            {loading ? 'جاري الإرسال...' : 'تأكيد الطلب'}
          </button>
        </form>
      </div>
    </div>
  );
}
