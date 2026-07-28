import { useState, useEffect } from 'react';
import { collection, getDocs, addDoc, updateDoc, doc, deleteDoc, writeBatch } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Routes, Route, Link, useNavigate } from 'react-router-dom';

const seedData = async () => {
  try {
    const cats = [
      { name_ar: 'خضروات وفاكهة', name_en: 'Fruits & Vegetables', image_url: 'https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=500', is_active: true, sort_order: 1 },
      { name_ar: 'ألبان وأجبان', name_en: 'Dairy & Cheese', image_url: 'https://images.unsplash.com/photo-1628088062854-d1870b4553da?w=500', is_active: true, sort_order: 2 },
      { name_ar: 'لحوم ودواجن', name_en: 'Meat & Poultry', image_url: 'https://images.unsplash.com/photo-1607623814075-e51df1bdc82f?w=500', is_active: true, sort_order: 3 },
      { name_ar: 'مواد غذائية أساسية', name_en: 'Grocery Staples', image_url: 'https://images.unsplash.com/photo-1586201375761-83865001e8ac?w=500', is_active: true, sort_order: 4 },
    ];

    const batch = writeBatch(db);
    
    // add categories
    const catRefs = [];
    for (const cat of cats) {
      const ref = doc(collection(db, 'categories'));
      batch.set(ref, cat);
      catRefs.push(ref.id);
    }

    const prods = [
      { category_id: catRefs[0], name_ar: 'طماطم بلدي', name_en: 'Tomatoes', description: 'طماطم بلدي طازجة للطبخ والسلطة', unit: '1 كيلو', price: 15, stock_qty: 100, is_active: true, image_url: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=500' },
      { category_id: catRefs[0], name_ar: 'خيار صوب', name_en: 'Cucumber', description: 'خيار طازج ومقرمش', unit: '1 كيلو', price: 20, stock_qty: 50, is_active: true, image_url: 'https://images.unsplash.com/photo-1604977042946-1eecc30f269e?w=500' },
      { category_id: catRefs[1], name_ar: 'لبن جهينة كامل الدسم', name_en: 'Juhayna Milk', description: 'لبن طبيعي 100% كامل الدسم', unit: '1 لتر', price: 42, stock_qty: 200, is_active: true, image_url: 'https://images.unsplash.com/photo-1563636619-e9143da7973b?w=500' },
      { category_id: catRefs[1], name_ar: 'جبنة بيضاء عبور لاند', name_en: 'Obour Land White Cheese', description: 'جبنة بيضاء طبيعية', unit: '500 جرام', price: 35, stock_qty: 100, is_active: true, image_url: 'https://images.unsplash.com/photo-1486297678162-eb2a19b0a32d?w=500' },
      { category_id: catRefs[2], name_ar: 'فراخ بيضاء مبردة', name_en: 'Fresh Chicken', description: 'دجاج مبرد درجة أولى', unit: '1 كيلو', price: 115, stock_qty: 20, is_active: true, image_url: 'https://images.unsplash.com/photo-1604503468506-a8da13d12791?w=500' },
      { category_id: catRefs[3], name_ar: 'أرز الضحى', name_en: 'Al Doha Rice', description: 'أرز مصري ممتاز الحبة العريضة', unit: '1 كيلو', price: 38, stock_qty: 150, is_active: true, image_url: 'https://images.unsplash.com/photo-1586201375761-83865001e8ac?w=500' },
    ];

    for (const p of prods) {
      const ref = doc(collection(db, 'products'));
      batch.set(ref, p);
    }

    await batch.commit();
    alert('تم إضافة البيانات التجريبية بنجاح!');
    window.location.reload();
  } catch (err) {
    console.error(err);
    alert('حدث خطأ');
  }
};

function AdminOrders() {
  const [orders, setOrders] = useState<any[]>([]);
  
  useEffect(() => {
    getDocs(collection(db, 'orders')).then(snap => {
      const data = snap.docs.map(d => ({ id: d.id, ...(d.data() as any) }));
      data.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
      setOrders(data);
    });
  }, []);

  const updateStatus = async (id: string, status: string) => {
    await updateDoc(doc(db, 'orders', id), { status });
    setOrders(orders.map(o => o.id === id ? { ...o, status } : o));
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold mb-4">إدارة الطلبات</h2>
      {orders.length === 0 ? (
        <div className="bg-paper p-6 text-center rounded-card border-2 border-crate-brown/10 border-dashed text-chalkboard/50 font-bold">
          لا يوجد طلبات حالياً
        </div>
      ) : (
        orders.map(order => (
          <div key={order.id} className="bg-chalk-white p-6 rounded-card shadow-sm border-2 border-crate-brown/10 flex flex-col gap-4">
            <div className="flex flex-wrap justify-between items-start gap-4 pb-4 border-b border-crate-brown/10">
              <div>
                <p className="font-bold text-lg">طلب #{order.id.slice(-6)}</p>
                <p className="text-sm text-chalkboard/60 font-medium">{new Date(order.created_at).toLocaleString('ar-EG')}</p>
              </div>
              <div className="flex flex-col items-end gap-2">
                <span className="font-price font-black text-xl text-fresh-green">{order.total} ج.م</span>
                <select 
                  value={order.status} 
                  onChange={(e) => updateStatus(order.id, e.target.value)}
                  className={`border-2 p-2 rounded-tag text-sm font-bold shadow-sm focus:outline-none transition-colors
                    ${order.status === 'pending' ? 'bg-amber-100 border-amber-200 text-amber-800' : 
                      order.status === 'delivered' ? 'bg-green-100 border-green-200 text-green-800' :
                      order.status === 'cancelled' ? 'bg-red-100 border-red-200 text-red-800' :
                      'bg-blue-100 border-blue-200 text-blue-800'
                    }
                  `}
                >
                  <option value="pending">قيد المراجعة</option>
                  <option value="accepted">تم القبول</option>
                  <option value="on_way">في الطريق</option>
                  <option value="delivered">تم التوصيل</option>
                  <option value="cancelled">ملغي</option>
                </select>
              </div>
            </div>
            
            <div className="grid md:grid-cols-2 gap-6 pt-2">
              <div className="bg-paper p-4 rounded-card border border-crate-brown/10">
                <h4 className="font-bold text-chalkboard mb-2">معلومات العميل</h4>
                <p className="text-sm mb-1"><span className="text-chalkboard/60 font-bold">الهاتف:</span> {order.phone}</p>
                <p className="text-sm"><span className="text-chalkboard/60 font-bold">العنوان:</span> {order.delivery_address}</p>
              </div>
              
              <div className="bg-paper p-4 rounded-card border border-crate-brown/10">
                <h4 className="font-bold text-chalkboard mb-2">محتويات الطلب</h4>
                <ul className="space-y-2 max-h-32 overflow-y-auto pr-2 custom-scrollbar">
                  {order.items?.map((item: any, idx: number) => (
                    <li key={idx} className="flex justify-between items-center text-sm border-b border-crate-brown/5 pb-1 last:border-0">
                      <span className="font-medium line-clamp-1">{item.name_ar}</span>
                      <span className="font-price whitespace-nowrap text-chalkboard/80">
                        {item.qty} × {item.price} ج.م
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        ))
      )}
    </div>
  );
}

function AdminProducts() {
  const [products, setProducts] = useState<any[]>([]);
  
  useEffect(() => {
    getDocs(collection(db, 'products')).then(snap => {
      setProducts(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });
  }, []);

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">إدارة المنتجات</h2>
        {/* Placeholder for Add Product */}
        <button className="bg-fresh-green text-white px-4 py-2 rounded-card font-bold text-sm hover:bg-fresh-green/90 transition-colors">إضافة منتج</button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {products.map(p => (
          <div key={p.id} className="bg-chalk-white p-4 rounded-card border-2 border-crate-brown/10 flex gap-4">
            <img src={p.image_url} alt="" className="w-16 h-16 object-cover rounded-card bg-paper border border-crate-brown/10" />
            <div className="flex flex-col justify-center">
              <p className="font-bold line-clamp-1">{p.name_ar}</p>
              <p className="font-price font-bold text-fresh-green">{p.price} ج.م</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function AdminPage() {
  return (
    <div className="flex flex-col md:flex-row gap-8">
      <div className="md:w-64 shrink-0 bg-chalk-white p-4 rounded-card shadow-sm border-2 border-crate-brown/10 h-fit">
        <h2 className="text-xl font-display mb-6 border-b-2 border-crate-brown/10 pb-2">لوحة التحكم</h2>
        <nav className="flex flex-col gap-2">
          <Link to="/admin" className="p-3 hover:bg-paper rounded-card font-bold transition-colors">الطلبات</Link>
          <Link to="/admin/products" className="p-3 hover:bg-paper rounded-card font-bold transition-colors">المنتجات</Link>
        </nav>
        <div className="mt-8 pt-8 border-t-2 border-crate-brown/10 border-dashed">
          <button onClick={seedData} className="w-full bg-chalkboard text-chalk-white p-3 rounded-card hover:bg-chalkboard/90 text-sm font-bold transition-colors">
            إضافة بيانات تجريبية (Seed)
          </button>
        </div>
      </div>
      <div className="flex-1">
        <Routes>
          <Route path="/" element={<AdminOrders />} />
          <Route path="/products" element={<AdminProducts />} />
        </Routes>
      </div>
    </div>
  );
}
