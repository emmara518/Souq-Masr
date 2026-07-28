import { initializeApp } from 'firebase/app';
import { initializeFirestore, collection, writeBatch, doc } from 'firebase/firestore';
import * as fs from 'fs';

const config = JSON.parse(fs.readFileSync('./firebase-applet-config.json', 'utf8'));
const app = initializeApp(config);
const db = initializeFirestore(app, { experimentalForceLongPolling: true }, config.firestoreDatabaseId);

const categories = [
  {
    id: 'c1',
    name_ar: 'خضروات',
    sort_order: 1,
    is_active: true,
    image_url: 'https://images.unsplash.com/photo-1566385101042-1a0aa0c1268c?w=400&q=80'
  },
  {
    id: 'c2',
    name_ar: 'فواكه',
    sort_order: 2,
    is_active: true,
    image_url: 'https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=400&q=80'
  },
  {
    id: 'c3',
    name_ar: 'لحوم ودواجن',
    sort_order: 3,
    is_active: true,
    image_url: 'https://images.unsplash.com/photo-1607623814075-e51df1bd682f?w=400&q=80'
  },
  {
    id: 'c4',
    name_ar: 'بقالة',
    sort_order: 4,
    is_active: true,
    image_url: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=400&q=80'
  },
  {
    id: 'c5',
    name_ar: 'ألبان وأجبان',
    sort_order: 5,
    is_active: true,
    image_url: 'https://images.unsplash.com/photo-1628088062854-d1870b4553da?w=400&q=80'
  }
];

const products = [
  {
    id: 'p1',
    category_id: 'c1',
    name_ar: 'طماطم بلدي',
    price: 15,
    unit: 'كجم',
    is_active: true,
    image_url: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=400&q=80',
    created_at: new Date().toISOString()
  },
  {
    id: 'p2',
    category_id: 'c1',
    name_ar: 'خيار',
    price: 12,
    unit: 'كجم',
    is_active: true,
    image_url: 'https://images.unsplash.com/photo-1604977042946-1eecc30f269e?w=400&q=80',
    created_at: new Date().toISOString()
  },
  {
    id: 'p3',
    category_id: 'c2',
    name_ar: 'موز',
    price: 25,
    unit: 'كجم',
    is_active: true,
    image_url: 'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=400&q=80',
    created_at: new Date().toISOString()
  },
  {
    id: 'p4',
    category_id: 'c2',
    name_ar: 'تفاح أحمر',
    price: 60,
    discount_price: 55,
    unit: 'كجم',
    is_active: true,
    image_url: 'https://images.unsplash.com/photo-1560806887-1e4cd0b6fd6c?w=400&q=80',
    created_at: new Date().toISOString()
  },
  {
    id: 'p5',
    category_id: 'c3',
    name_ar: 'لحم بقري مفروم',
    price: 250,
    unit: 'كجم',
    is_active: true,
    image_url: 'https://images.unsplash.com/photo-1588168333986-5078d3ae3976?w=400&q=80',
    created_at: new Date().toISOString()
  },
  {
    id: 'p6',
    category_id: 'c4',
    name_ar: 'زيت عباد الشمس 1 لتر',
    price: 80,
    discount_price: 75,
    unit: 'زجاجة',
    is_active: true,
    image_url: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=400&q=80',
    created_at: new Date().toISOString()
  },
  {
    id: 'p7',
    category_id: 'c4',
    name_ar: 'أرز مصري',
    price: 35,
    unit: '1 كجم',
    is_active: true,
    image_url: 'https://plus.unsplash.com/premium_photo-1671379041285-b1a7cd9781ce?w=400&q=80',
    created_at: new Date().toISOString()
  },
  {
    id: 'p8',
    category_id: 'c5',
    name_ar: 'حليب كامل الدسم',
    price: 38,
    unit: '1 لتر',
    is_active: true,
    image_url: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=400&q=80',
    created_at: new Date().toISOString()
  },
  {
    id: 'p9',
    category_id: 'c5',
    name_ar: 'جبنة بيضاء',
    price: 120,
    unit: '1 كجم',
    is_active: true,
    image_url: 'https://images.unsplash.com/photo-1627993425081-3091931da0b6?w=400&q=80',
    created_at: new Date().toISOString()
  }
];

async function seed() {
  const batch = writeBatch(db);
  
  categories.forEach(cat => {
    const ref = doc(db, 'categories', cat.id);
    batch.set(ref, cat);
  });
  
  products.forEach(prod => {
    const ref = doc(db, 'products', prod.id);
    batch.set(ref, prod);
  });
  
  await batch.commit();
  console.log('Seeded successfully!');
  process.exit(0);
}

seed().catch(e => {
  console.error(e);
  process.exit(1);
});
