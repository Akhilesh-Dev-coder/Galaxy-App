import { CustomerData } from '../api/customer.api';
import { StitchingOrderData, StitchingSummaryData } from '../api/stitching.api';
import { ProductData, ProductSummary } from '../api/product.api';

// Initial high-quality boutique sample data
const INITIAL_CUSTOMERS: CustomerData[] = [
  {
    _id: 'cust_1',
    name: 'Lakshmi Priya',
    phone: '9876543210',
    address: 'Near Gandhi Circle, Main Road',
    notes: 'Prefers deep back neck with dori on blouses',
    measurements: {
      blouse: {
        length: 14.5,
        chest: 36,
        waist: 30,
        shoulder: 14,
        sleeveLength: 7.5,
        sleeveRound: 12,
        frontNeck: 6.5,
        backNeck: 8.5,
        armHole: 15.5,
        apexPoint: 9.5,
        notes: 'Padding required, elbow sleeve',
      },
      updatedAt: new Date().toISOString(),
    },
    totalOrdersCount: 4,
    totalSpent: 4800,
    pendingBalance: 700,
    createdAt: new Date(Date.now() - 15 * 86400000).toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    _id: 'cust_2',
    name: 'Ananya Sharma',
    phone: '9845012345',
    address: 'Flat 302, Green Valley Apts',
    notes: 'Regular customer for churidar sets',
    measurements: {
      churidar: {
        topLength: 42,
        chest: 38,
        waist: 32,
        hip: 40,
        shoulder: 14.5,
        sleeveLength: 16,
        sleeveRound: 10,
        bottomLength: 38,
        bottomWaist: 32,
        ankleRound: 12,
        notes: 'Side slit top, pant style bottom',
      },
      updatedAt: new Date().toISOString(),
    },
    totalOrdersCount: 2,
    totalSpent: 2600,
    pendingBalance: 0,
    createdAt: new Date(Date.now() - 30 * 86400000).toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    _id: 'cust_3',
    name: 'Kavitha Ramesh',
    phone: '9740156789',
    address: 'Temple Street, 2nd Cross',
    notes: 'Bridal order for wedding reception',
    measurements: {
      blouse: {
        length: 15,
        chest: 38,
        waist: 32,
        shoulder: 14.5,
        sleeveLength: 10,
        sleeveRound: 11.5,
        frontNeck: 7,
        backNeck: 9.5,
        notes: 'Heavy hand embroidery lining',
      },
      updatedAt: new Date().toISOString(),
    },
    totalOrdersCount: 1,
    totalSpent: 2400,
    pendingBalance: 1400,
    createdAt: new Date(Date.now() - 5 * 86400000).toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

const INITIAL_ORDERS: StitchingOrderData[] = [
  {
    _id: 'ord_1',
    orderNumber: 'ORD-1001',
    customerId: 'cust_1',
    customerName: 'Lakshmi Priya',
    customerPhone: '9876543210',
    garmentType: 'blouse',
    garmentLabel: 'Bridal Silk Blouse',
    quantity: 1,
    stitchingCharge: 1200,
    advancePaid: 500,
    pendingBalance: 700,
    paymentStatus: 'partial',
    status: 'stitching_in_progress',
    orderDate: new Date(Date.now() - 2 * 86400000).toISOString(),
    expectedDeliveryDate: new Date(Date.now() + 2 * 86400000).toISOString(),
    fabricDetails: 'Pure Kanchipuram silk with gold zari border',
    designNotes: 'U-shape back neck with golden piping and matching latkan',
    ownerId: 'anu_owner',
    createdAt: new Date(Date.now() - 2 * 86400000).toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    _id: 'ord_2',
    orderNumber: 'ORD-1002',
    customerId: 'cust_2',
    customerName: 'Ananya Sharma',
    customerPhone: '9845012345',
    garmentType: 'churidar',
    garmentLabel: 'Designer Churidar Set',
    quantity: 1,
    stitchingCharge: 1400,
    advancePaid: 1400,
    pendingBalance: 0,
    paymentStatus: 'paid',
    status: 'ready_for_collection',
    orderDate: new Date(Date.now() - 5 * 86400000).toISOString(),
    expectedDeliveryDate: new Date().toISOString(),
    fabricDetails: 'Georgette top with santoon lining',
    designNotes: 'Boat neck with 3/4th bell sleeves',
    ownerId: 'anu_owner',
    createdAt: new Date(Date.now() - 5 * 86400000).toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    _id: 'ord_3',
    orderNumber: 'ORD-1003',
    customerId: 'cust_3',
    customerName: 'Kavitha Ramesh',
    customerPhone: '9740156789',
    garmentType: 'blouse',
    garmentLabel: 'Aari Work Designer Blouse',
    quantity: 2,
    stitchingCharge: 2400,
    advancePaid: 1000,
    pendingBalance: 1400,
    paymentStatus: 'partial',
    status: 'stitching_in_progress',
    orderDate: new Date(Date.now() - 1 * 86400000).toISOString(),
    expectedDeliveryDate: new Date(Date.now() + 5 * 86400000).toISOString(),
    fabricDetails: 'Raw silk fabric provided by customer',
    designNotes: 'Peacock motif threadwork on back and sleeves',
    ownerId: 'anu_owner',
    createdAt: new Date(Date.now() - 1 * 86400000).toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

const INITIAL_PRODUCTS: ProductData[] = [
  {
    _id: 'prod_1',
    sku: 'KRT-1001',
    name: 'Pure Cotton Floral Daily Kurti',
    category: 'kurti',
    categoryLabel: 'Kurti / Top',
    costPrice: 280,
    sellingPrice: 550,
    stockQuantity: 8,
    lowStockThreshold: 3,
    sizes: ['M', 'L', 'XL'],
    color: 'Navy Blue',
    fabric: 'Pure Cotton',
    description: 'Breathable summer wear with wooden buttons',
    ownerId: 'anu_owner',
    isActive: true,
    createdAt: new Date(Date.now() - 10 * 86400000).toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    _id: 'prod_2',
    sku: 'SAR-1002',
    name: 'Chanderi Silk Party Saree',
    category: 'saree',
    categoryLabel: 'Saree',
    costPrice: 950,
    sellingPrice: 1850,
    stockQuantity: 2,
    lowStockThreshold: 3,
    sizes: ['Free Size'],
    color: 'Wine Red',
    fabric: 'Chanderi Silk',
    description: 'Comes with unstitched contrast brocade blouse piece',
    ownerId: 'anu_owner',
    isActive: true,
    createdAt: new Date(Date.now() - 8 * 86400000).toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    _id: 'prod_3',
    sku: 'DRS-1003',
    name: 'Flared Georgette Evening Gown',
    category: 'dress',
    categoryLabel: 'Dress / Gown',
    costPrice: 1200,
    sellingPrice: 2400,
    stockQuantity: 5,
    lowStockThreshold: 2,
    sizes: ['M', 'L', 'XXL'],
    color: 'Champagne Gold',
    fabric: 'Georgette',
    description: 'Includes matching chiffon dupatta',
    ownerId: 'anu_owner',
    isActive: true,
    createdAt: new Date(Date.now() - 4 * 86400000).toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    _id: 'prod_4',
    sku: 'NGT-1004',
    name: 'Comfort Cotton Printed Nighty',
    category: 'nightwear',
    categoryLabel: 'Nightwear',
    costPrice: 180,
    sellingPrice: 380,
    stockQuantity: 12,
    lowStockThreshold: 4,
    sizes: ['Free Size'],
    color: 'Pastel Peach',
    fabric: 'Hosiery Cotton',
    description: 'Front zipper with side pocket',
    ownerId: 'anu_owner',
    isActive: true,
    createdAt: new Date(Date.now() - 6 * 86400000).toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    _id: 'prod_5',
    sku: 'BTM-1005',
    name: 'Super Stretch 4-Way Leggings',
    category: 'bottoms',
    categoryLabel: 'Bottoms',
    costPrice: 140,
    sellingPrice: 290,
    stockQuantity: 15,
    lowStockThreshold: 5,
    sizes: ['Free Size'],
    color: 'Jet Black',
    fabric: 'Lycra Cotton',
    description: 'Churidar length with elastic waistband',
    ownerId: 'anu_owner',
    isActive: true,
    createdAt: new Date(Date.now() - 12 * 86400000).toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

export interface ExpenseRecord {
  id: string;
  category: 'materials' | 'repairs' | 'utilities' | 'refreshments' | 'wages' | 'other';
  categoryLabel: string;
  amount: number;
  paymentMethod: 'cash' | 'upi';
  notes?: string;
  date: string;
}

const INITIAL_EXPENSES: ExpenseRecord[] = [
  {
    id: 'exp_1',
    category: 'materials',
    categoryLabel: 'Threads & Linings',
    amount: 320,
    paymentMethod: 'cash',
    notes: 'Gold zari thread spools & cotton lining cloth',
    date: new Date().toISOString(),
  },
  {
    id: 'exp_2',
    category: 'refreshments',
    categoryLabel: 'Tea & Snacks',
    amount: 60,
    paymentMethod: 'upi',
    notes: 'Afternoon tea for shop master',
    date: new Date().toISOString(),
  },
  {
    id: 'exp_3',
    category: 'repairs',
    categoryLabel: 'Machine Service',
    amount: 450,
    paymentMethod: 'cash',
    notes: 'Overlock machine oiling and needle change',
    date: new Date(Date.now() - 86400000).toISOString(),
  },
];

// In-memory cache for ultra-fast native 60fps response
let cachedCustomers = [...INITIAL_CUSTOMERS];
let cachedOrders = [...INITIAL_ORDERS];
let cachedProducts = [...INITIAL_PRODUCTS];
let cachedExpenses = [...INITIAL_EXPENSES];

export const LocalStore = {
  // Customers
  getCustomers: async (search?: string): Promise<CustomerData[]> => {
    let list = [...cachedCustomers];
    if (search && search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter(
        (c) => c.name.toLowerCase().includes(q) || c.phone.includes(q)
      );
    }
    return list;
  },

  getCustomerById: async (id: string): Promise<CustomerData | null> => {
    return cachedCustomers.find((c) => c._id === id) || null;
  },

  saveCustomer: async (customer: CustomerData): Promise<CustomerData> => {
    const idx = cachedCustomers.findIndex((c) => c._id === customer._id);
    if (idx >= 0) {
      cachedCustomers[idx] = customer;
    } else {
      cachedCustomers.unshift(customer);
    }
    return customer;
  },

  // Stitching Orders
  getOrders: async (params?: Record<string, string>): Promise<StitchingOrderData[]> => {
    let list = [...cachedOrders];
    if (params?.status) {
      list = list.filter((o) => o.status === params.status);
    }
    if (params?.customerId) {
      list = list.filter((o) => o.customerId === params.customerId);
    }
    if (params?.isOverdue === 'true') {
      const now = new Date();
      now.setHours(0, 0, 0, 0);
      list = list.filter(
        (o) =>
          o.status !== 'delivered' &&
          new Date(o.expectedDeliveryDate).getTime() < now.getTime()
      );
    }
    return list;
  },

  getOrderById: async (id: string): Promise<StitchingOrderData | null> => {
    return cachedOrders.find((o) => o._id === id) || null;
  },

  saveOrder: async (order: StitchingOrderData): Promise<StitchingOrderData> => {
    const idx = cachedOrders.findIndex((o) => o._id === order._id);
    if (idx >= 0) {
      cachedOrders[idx] = order;
    } else {
      cachedOrders.unshift(order);
    }
    return order;
  },

  getStitchingSummary: async (): Promise<StitchingSummaryData> => {
    let inProgressCount = 0;
    let readyForCollectionCount = 0;
    let pendingBalanceTotal = 0;
    let overdueCount = 0;
    let activeOrdersCount = 0;
    let stitchingIncomeToday = 1900; // Sample day income

    const now = new Date();
    now.setHours(0, 0, 0, 0);

    for (const o of cachedOrders) {
      if (o.status !== 'delivered') {
        activeOrdersCount += 1;
        pendingBalanceTotal += o.pendingBalance || 0;

        if (o.status === 'stitching_in_progress') inProgressCount += 1;
        if (o.status === 'ready_for_collection') readyForCollectionCount += 1;

        if (new Date(o.expectedDeliveryDate).getTime() < now.getTime()) {
          overdueCount += 1;
        }
      }
    }

    return {
      activeOrdersCount,
      inProgressCount,
      readyForCollectionCount,
      pendingBalanceTotal,
      overdueCount,
      stitchingIncomeToday,
    };
  },

  // Products & Stock
  getProducts: async (params?: {
    category?: string;
    search?: string;
    isLowStock?: string;
  }): Promise<ProductData[]> => {
    let list = [...cachedProducts];
    if (params?.category && params.category !== 'all') {
      list = list.filter((p) => p.category === params.category);
    }
    if (params?.search && params.search.trim()) {
      const q = params.search.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          p.fabric?.toLowerCase().includes(q) ||
          p.color?.toLowerCase().includes(q)
      );
    }
    if (params?.isLowStock === 'true') {
      list = list.filter((p) => p.stockQuantity <= p.lowStockThreshold);
    }
    return list;
  },

  getProductSummary: async (): Promise<ProductSummary> => {
    let totalPiecesInStock = 0;
    let totalCostValuation = 0;
    let totalRetailValuation = 0;
    let lowStockCount = 0;

    for (const p of cachedProducts) {
      totalPiecesInStock += p.stockQuantity;
      totalCostValuation += p.stockQuantity * (p.costPrice || 0);
      totalRetailValuation += p.stockQuantity * p.sellingPrice;
      if (p.stockQuantity <= p.lowStockThreshold) {
        lowStockCount += 1;
      }
    }

    return {
      totalProductsCount: cachedProducts.length,
      totalPiecesInStock,
      totalCostValuation,
      totalRetailValuation,
      potentialProfit: Math.max(0, totalRetailValuation - totalCostValuation),
      lowStockCount,
    };
  },

  saveProduct: async (product: ProductData): Promise<ProductData> => {
    const idx = cachedProducts.findIndex((p) => p._id === product._id);
    if (idx >= 0) {
      cachedProducts[idx] = product;
    } else {
      cachedProducts.unshift(product);
    }
    return product;
  },

  adjustProductStock: async (
    id: string,
    action: 'increment' | 'decrement' | 'set',
    quantity: number
  ): Promise<ProductData | null> => {
    const p = cachedProducts.find((item) => item._id === id);
    if (!p) return null;

    if (action === 'increment') p.stockQuantity += quantity;
    else if (action === 'decrement') p.stockQuantity = Math.max(0, p.stockQuantity - quantity);
    else if (action === 'set') p.stockQuantity = Math.max(0, quantity);

    p.updatedAt = new Date().toISOString();
    return p;
  },

  // Expenses & Money
  getExpenses: async (): Promise<ExpenseRecord[]> => {
    return [...cachedExpenses];
  },

  addExpense: async (
    expense: Omit<ExpenseRecord, 'id' | 'date'>
  ): Promise<ExpenseRecord> => {
    const newRecord: ExpenseRecord = {
      ...expense,
      id: `exp_${Date.now()}`,
      date: new Date().toISOString(),
    };
    cachedExpenses.unshift(newRecord);
    return newRecord;
  },
};
