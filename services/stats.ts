import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { db } from './firebase';
import { analyticsApi } from './firestore';
import { usersApi } from './firestore';
import { walletApi } from './wallet';

export const adminStatsApi = {
  getDashboardStats: async () => {
    const [users, orders, analytics, payments] = await Promise.all([
      usersApi.getAll(),
      getRecentOrders(),
      analyticsApi.getStats(),
      getPaymentsToday()
    ]);

    return {
      totalUsers: users.length,
      todayOrders: orders.length,
      todayRevenue: analytics.todayRevenue,
      activeDrivers: users.filter(u => u.role === 'driver' && u.balance && u.balance > 0).length,
      openShops: analytics.openShops,
      monthlyRevenue: analytics.monthlyRevenue
    };
  }
};

const getRecentOrders = async () => {
  if (!db) return [];
  const today = new Date();
  today.setHours(0,0,0,0);
  const q = query(
    collection(db, 'orders'),
    where('createdAt', '>=', today),
    orderBy('createdAt', 'desc')
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
};

const getPaymentsToday = async () => {
  const total = await walletApi.getTransactions('all'); // Admin aggregate
  return total.reduce((sum, tx) => {
    const txDate = new Date(tx.date);
    if (txDate.toDateString() === new Date().toDateString()) {
      if (tx.type === 'commission' || tx.type === 'payment') sum += tx.amount;
    }
    return sum;
  }, 0);
};

