import { useEffect, useState } from 'react';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db, auth } from '../lib/firebase';
import { signOut } from 'firebase/auth';
import { Package, User, Settings, LogOut, ChevronRight, MapPin, Phone } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useNavigate } from 'react-router-dom';

const statusMap: Record<string, string> = {
  pending: 'قيد المراجعة',
  accepted: 'تم القبول',
  on_way: 'في الطريق',
  delivered: 'تم التوصيل',
  cancelled: 'ملغي',
};

const statusColors: Record<string, string> = {
  pending: 'bg-chalk-white border-crate-brown/20 text-chalkboard',
  accepted: 'bg-fresh-green/10 border-fresh-green/20 text-fresh-green',
  on_way: 'bg-tomato/10 border-tomato/20 text-tomato',
  delivered: 'bg-success/10 border-success/20 text-success',
  cancelled: 'bg-error/10 border-error/20 text-error',
};

export default function AccountPage({ user }: { user: any }) {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'profile' | 'orders'>('profile');
  const navigate = useNavigate();

  useEffect(() => {
    async function fetchOrders() {
      if (!user) {
        setLoading(false);
        return;
      }
      try {
        const q = query(
          collection(db, 'orders'), 
          where('customer_id', '==', user.uid)
        );
        const snap = await getDocs(q);
        
        const ordersData = snap.docs.map(d => ({ id: d.id, ...(d.data() as any) }));
        ordersData.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
        setOrders(ordersData);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchOrders();
  }, [user]);

  if (!user) {
    return <div className="text-center py-20 text-lg font-bold text-chalkboard/50">يجب تسجيل الدخول لعرض حسابك.</div>;
  }

  const handleLogout = () => {
    signOut(auth).then(() => {
      navigate('/');
    });
  };

  return (
    <div className="max-w-5xl mx-auto flex flex-col md:flex-row gap-6 md:gap-8">
      {/* Sidebar for Desktop / Tabs for Mobile */}
      <div className="w-full md:w-1/3 lg:w-1/4 flex flex-col gap-4 shrink-0">
        <div className="bg-chalk-white p-6 rounded-[1.5rem] md:rounded-[2rem] shadow-sm border border-crate-brown/10 text-center">
          <div className="w-20 h-20 md:w-24 md:h-24 bg-fresh-green/10 text-fresh-green rounded-full flex items-center justify-center font-display font-black text-3xl md:text-4xl mx-auto mb-4">
            {user.displayName?.charAt(0).toUpperCase() || <User size={40} />}
          </div>
          <h2 className="text-xl font-display font-black text-chalkboard">{user.displayName || 'مستخدم'}</h2>
          <p className="text-chalkboard/50 text-sm font-medium mt-1">{user.email}</p>
        </div>

        <div className="bg-chalk-white rounded-[1.5rem] md:rounded-[2rem] shadow-sm border border-crate-brown/10 overflow-hidden flex md:flex-col">
          <button 
            onClick={() => setActiveTab('profile')}
            className={`flex-1 md:w-full flex items-center gap-3 p-4 md:p-5 transition-colors font-bold text-sm md:text-base ${activeTab === 'profile' ? 'bg-fresh-green/5 text-fresh-green border-b-2 md:border-b-0 md:border-r-4 border-fresh-green' : 'text-chalkboard/70 hover:bg-paper'}`}
          >
            <User className="w-5 h-5" />
            <span className="hidden md:inline">الملف الشخصي</span>
            <span className="md:hidden">حسابي</span>
          </button>
          
          <button 
            onClick={() => setActiveTab('orders')}
            className={`flex-1 md:w-full flex items-center gap-3 p-4 md:p-5 transition-colors font-bold text-sm md:text-base ${activeTab === 'orders' ? 'bg-fresh-green/5 text-fresh-green border-b-2 md:border-b-0 md:border-r-4 border-fresh-green' : 'text-chalkboard/70 hover:bg-paper'}`}
          >
            <Package className="w-5 h-5" />
            <span>طلباتي</span>
            {!loading && orders.length > 0 && (
              <span className="mr-auto bg-chalkboard text-chalk-white text-[10px] md:text-xs py-0.5 px-2 rounded-full hidden md:inline-block">
                {orders.length}
              </span>
            )}
          </button>

          <button 
            onClick={handleLogout}
            className="md:w-full flex items-center gap-3 p-4 md:p-5 transition-colors font-bold text-sm md:text-base text-tomato/80 hover:bg-tomato/5 hover:text-tomato"
          >
            <LogOut className="w-5 h-5" />
            <span className="hidden md:inline">تسجيل خروج</span>
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1">
        <AnimatePresence mode="wait">
          {activeTab === 'profile' && (
            <motion.div
              key="profile"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="bg-chalk-white p-6 md:p-10 rounded-[1.5rem] md:rounded-[2rem] shadow-sm border border-crate-brown/10"
            >
              <h1 className="text-2xl md:text-3xl font-display font-black text-chalkboard mb-6 md:mb-8 border-b border-crate-brown/10 pb-4">
                المعلومات الشخصية
              </h1>
              
              <div className="space-y-6">
                <div className="bg-paper p-4 md:p-6 rounded-2xl border border-crate-brown/10 flex items-start gap-4">
                  <div className="bg-chalk-white p-3 rounded-xl shadow-sm shrink-0">
                    <User className="w-6 h-6 text-chalkboard/60" />
                  </div>
                  <div>
                    <p className="text-sm text-chalkboard/50 font-bold mb-1">الاسم بالكامل</p>
                    <p className="text-lg font-bold text-chalkboard">{user.displayName || 'مستخدم غير معروف'}</p>
                  </div>
                </div>

                <div className="bg-paper p-4 md:p-6 rounded-2xl border border-crate-brown/10 flex items-start gap-4">
                  <div className="bg-chalk-white p-3 rounded-xl shadow-sm shrink-0">
                    <MapPin className="w-6 h-6 text-chalkboard/60" />
                  </div>
                  <div>
                    <p className="text-sm text-chalkboard/50 font-bold mb-1">البريد الإلكتروني</p>
                    <p className="text-lg font-bold text-chalkboard font-price tracking-wide">{user.email}</p>
                  </div>
                </div>
                
                <div className="bg-tomato/5 p-4 md:p-6 rounded-2xl border border-tomato/10">
                  <h3 className="font-bold text-tomato mb-2 flex items-center gap-2">
                    <Settings className="w-5 h-5" />
                    تحديث البيانات
                  </h3>
                  <p className="text-sm text-chalkboard/70 leading-relaxed font-medium">
                    لتحديث بيانات الحساب أو تغيير كلمة المرور، يرجى التوجه إلى إعدادات حساب جوجل الخاص بك حيث أنك قمت بتسجيل الدخول باستخدام جوجل.
                  </p>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'orders' && (
            <motion.div
              key="orders"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <h1 className="text-2xl md:text-3xl font-display font-black text-chalkboard mb-6 border-b border-crate-brown/10 pb-4 md:hidden">
                طلباتي
              </h1>
              
              {loading ? (
                <div className="text-center py-20 text-chalkboard/50 font-bold">جاري التحميل...</div>
              ) : orders.length === 0 ? (
                <div className="text-center py-24 bg-chalk-white rounded-[1.5rem] md:rounded-[2rem] shadow-sm border border-crate-brown/10">
                  <Package className="w-16 h-16 text-crate-brown/30 mx-auto mb-4" />
                  <h2 className="text-2xl font-display font-black text-chalkboard mb-2">لا توجد طلبات</h2>
                  <p className="text-chalkboard/60 font-medium">لم تقم بإجراء أي طلبات حتى الآن.</p>
                </div>
              ) : (
                <div className="space-y-4 md:space-y-6">
                  {orders.map(order => (
                    <div key={order.id} className="bg-chalk-white p-5 md:p-8 rounded-[1.5rem] md:rounded-[2rem] shadow-sm border border-crate-brown/10 relative overflow-hidden group">
                      {/* Status Ribbon */}
                      <div className="absolute top-0 right-0 w-full h-1.5 bg-crate-brown/10">
                         <div className={`h-full transition-all duration-1000 ${order.status === 'delivered' ? 'bg-success w-full' : order.status === 'pending' ? 'bg-crate-brown w-1/4' : 'bg-tomato w-2/3'}`}></div>
                      </div>
                      
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5 pb-5 border-b border-dashed border-crate-brown/10 mt-2">
                        <div>
                          <div className="flex items-center gap-3 mb-1">
                            <span className="text-sm font-bold text-chalkboard/60">طلب رقم:</span>
                            <span className="font-price font-bold text-chalkboard bg-paper px-2 py-0.5 rounded-lg border border-crate-brown/10 text-sm">{order.id.slice(0, 8)}...</span>
                          </div>
                          <p className="text-sm font-bold text-chalkboard/60 flex items-center gap-2">
                            <span>التاريخ:</span>
                            <span className="font-price text-chalkboard">{new Date(order.created_at).toLocaleString('ar-EG', { dateStyle: 'medium', timeStyle: 'short' })}</span>
                          </p>
                        </div>
                        <div className={`px-4 py-2 rounded-xl border text-sm font-bold w-fit ${statusColors[order.status] || 'bg-paper text-chalkboard'}`}>
                          {statusMap[order.status] || order.status}
                        </div>
                      </div>
                      
                      <div className="space-y-4 mb-5">
                        <div className="bg-paper rounded-2xl p-4 md:p-5 space-y-3 border border-crate-brown/10">
                          {order.items?.map((item: any, idx: number) => (
                            <div key={idx} className="flex justify-between items-center text-chalkboard font-medium text-sm md:text-base">
                              <span className="flex items-center gap-2">
                                <span className="w-6 h-6 flex items-center justify-center bg-chalk-white border border-crate-brown/10 rounded text-xs font-price font-bold">{item.qty}</span> 
                                <span className="line-clamp-1 flex-1">{item.name_ar}</span>
                              </span>
                              <span className="font-price font-bold whitespace-nowrap mr-4">{item.price * item.qty} ج.م</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-chalkboard/5 p-4 md:p-5 rounded-2xl border border-crate-brown/10">
                        <div className="text-sm font-medium text-chalkboard/80 flex items-start gap-2">
                          <MapPin className="w-5 h-5 shrink-0 text-chalkboard/40 mt-0.5" />
                          <span className="line-clamp-2 leading-relaxed">{order.delivery_address}</span>
                        </div>
                        <div className="text-xl md:text-2xl font-price font-black text-fresh-green shrink-0 flex items-center gap-2 border-t md:border-t-0 md:border-r border-crate-brown/10 pt-3 md:pt-0 md:pr-4 w-full md:w-auto">
                          <span>{order.total} ج.م</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

