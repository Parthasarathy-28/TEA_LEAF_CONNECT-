const API_BASE = '/api';

const getHeaders = () => {
  const token = localStorage.getItem('tealeaf_token');
  const headers = { 'Content-Type': 'application/json' };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
};

const handleResponse = async (response) => {
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = data.message || `Request failed with status ${response.status}`;
    throw new Error(error);
  }
  return data;
};

export const api = {
  // Auth
  login: async (credentials) => {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials)
    });
    return handleResponse(res);
  },

  register: async (userData) => {
    const res = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(userData)
    });
    return handleResponse(res);
  },

  getMe: async () => {
    const res = await fetch(`${API_BASE}/auth/me`, { headers: getHeaders() });
    return handleResponse(res);
  },

  updateProfile: async (data) => {
    const res = await fetch(`${API_BASE}/auth/profile`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(data)
    });
    return handleResponse(res);
  },

  // Tea Lots
  getTeaLots: async (filters = {}) => {
    const query = new URLSearchParams(filters).toString();
    const res = await fetch(`${API_BASE}/tea-lots?${query}`);
    return handleResponse(res);
  },

  getFarmerLots: async () => {
    const res = await fetch(`${API_BASE}/tea-lots/farmer/my-lots`, { headers: getHeaders() });
    return handleResponse(res);
  },

  getTeaLotById: async (id) => {
    const res = await fetch(`${API_BASE}/tea-lots/${id}`);
    return handleResponse(res);
  },

  createTeaLot: async (lotData) => {
    const res = await fetch(`${API_BASE}/tea-lots`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(lotData)
    });
    return handleResponse(res);
  },

  updateTeaLot: async (id, lotData) => {
    const res = await fetch(`${API_BASE}/tea-lots/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(lotData)
    });
    return handleResponse(res);
  },

  deleteTeaLot: async (id) => {
    const res = await fetch(`${API_BASE}/tea-lots/${id}`, {
      method: 'DELETE',
      headers: getHeaders()
    });
    return handleResponse(res);
  },

  // Orders & Requests
  getOrders: async () => {
    const res = await fetch(`${API_BASE}/orders`, { headers: getHeaders() });
    return handleResponse(res);
  },

  createOrder: async (orderData) => {
    const res = await fetch(`${API_BASE}/orders`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(orderData)
    });
    return handleResponse(res);
  },

  updateOrderStatus: async (id, status) => {
    const res = await fetch(`${API_BASE}/orders/${id}/status`, {
      method: 'PATCH',
      headers: getHeaders(),
      body: JSON.stringify({ status })
    });
    return handleResponse(res);
  },

  sendBuyerRequest: async (reqData) => {
    const res = await fetch(`${API_BASE}/orders/requests`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(reqData)
    });
    return handleResponse(res);
  },

  getBuyerRequests: async () => {
    const res = await fetch(`${API_BASE}/orders/requests`, { headers: getHeaders() });
    return handleResponse(res);
  },

  updateBuyerRequestStatus: async (id, status) => {
    const res = await fetch(`${API_BASE}/orders/requests/${id}/status`, {
      method: 'PATCH',
      headers: getHeaders(),
      body: JSON.stringify({ status })
    });
    return handleResponse(res);
  },

  // Market Prices & Weather
  getMarketPrices: async (district = 'all') => {
    const res = await fetch(`${API_BASE}/market-prices?district=${district}`);
    return handleResponse(res);
  },

  updateMarketPrice: async (priceData) => {
    const res = await fetch(`${API_BASE}/market-prices`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(priceData)
    });
    return handleResponse(res);
  },

  getWeather: async (district = 'Dibrugarh') => {
    const res = await fetch(`${API_BASE}/weather?district=${district}`);
    return handleResponse(res);
  },

  // Reminders & Harvest Calendar
  getFertilizerReminders: async () => {
    const res = await fetch(`${API_BASE}/reminders/fertilizer`, { headers: getHeaders() });
    return handleResponse(res);
  },

  addFertilizerReminder: async (data) => {
    const res = await fetch(`${API_BASE}/reminders/fertilizer`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data)
    });
    return handleResponse(res);
  },

  updateFertilizerReminder: async (id, status) => {
    const res = await fetch(`${API_BASE}/reminders/fertilizer/${id}`, {
      method: 'PATCH',
      headers: getHeaders(),
      body: JSON.stringify({ status })
    });
    return handleResponse(res);
  },

  deleteFertilizerReminder: async (id) => {
    const res = await fetch(`${API_BASE}/reminders/fertilizer/${id}`, {
      method: 'DELETE',
      headers: getHeaders()
    });
    return handleResponse(res);
  },

  getHarvestSchedules: async () => {
    const res = await fetch(`${API_BASE}/reminders/harvest`, { headers: getHeaders() });
    return handleResponse(res);
  },

  addHarvestSchedule: async (data) => {
    const res = await fetch(`${API_BASE}/reminders/harvest`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data)
    });
    return handleResponse(res);
  },

  // Reviews
  createReview: async (reviewData) => {
    const res = await fetch(`${API_BASE}/reviews`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(reviewData)
    });
    return handleResponse(res);
  },

  getUserReviews: async (userId) => {
    const res = await fetch(`${API_BASE}/reviews/user/${userId}`);
    return handleResponse(res);
  },

  // Admin
  getAdminOverview: async () => {
    const res = await fetch(`${API_BASE}/admin/overview`, { headers: getHeaders() });
    return handleResponse(res);
  },

  getAdminUsers: async () => {
    const res = await fetch(`${API_BASE}/admin/users`, { headers: getHeaders() });
    return handleResponse(res);
  },

  updateUserStatus: async (id, status) => {
    const res = await fetch(`${API_BASE}/admin/users/${id}/status`, {
      method: 'PATCH',
      headers: getHeaders(),
      body: JSON.stringify({ status })
    });
    return handleResponse(res);
  },

  deleteUser: async (id) => {
    const res = await fetch(`${API_BASE}/admin/users/${id}`, {
      method: 'DELETE',
      headers: getHeaders()
    });
    return handleResponse(res);
  },

  getAdminComplaints: async () => {
    const res = await fetch(`${API_BASE}/admin/complaints`, { headers: getHeaders() });
    return handleResponse(res);
  },

  updateComplaintStatus: async (id, status) => {
    const res = await fetch(`${API_BASE}/admin/complaints/${id}`, {
      method: 'PATCH',
      headers: getHeaders(),
      body: JSON.stringify({ status })
    });
    return handleResponse(res);
  },

  createComplaint: async (data) => {
    const res = await fetch(`${API_BASE}/admin/complaints`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data)
    });
    return handleResponse(res);
  },

  getBroadcasts: async () => {
    const res = await fetch(`${API_BASE}/broadcasts`);
    return handleResponse(res);
  },

  createBroadcast: async (data) => {
    const res = await fetch(`${API_BASE}/admin/broadcasts`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data)
    });
    return handleResponse(res);
  },

  deleteBroadcast: async (id) => {
    const res = await fetch(`${API_BASE}/admin/broadcasts/${id}`, {
      method: 'DELETE',
      headers: getHeaders()
    });
    return handleResponse(res);
  },

  // -------------------------------------------------------------
  // Workflow API Methods (Factories, Farmer Leaf Sales, Buyer Purchases)
  // -------------------------------------------------------------

  // Factories & Town Filter
  getFactories: async (town = 'all') => {
    const res = await fetch(`${API_BASE}/factories?town=${town}`);
    return handleResponse(res);
  },

  getFactoryById: async (id) => {
    const res = await fetch(`${API_BASE}/factories/${id}`);
    return handleResponse(res);
  },

  createFactory: async (factoryData) => {
    const res = await fetch(`${API_BASE}/factories`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(factoryData)
    });
    return handleResponse(res);
  },

  // Farmer Raw Leaf Selling & Market Rates
  getMarketLeafRate: async () => {
    const res = await fetch(`${API_BASE}/leaf-sales/market-rate`);
    return handleResponse(res);
  },

  updateMarketLeafRate: async (rateData) => {
    const res = await fetch(`${API_BASE}/leaf-sales/market-rate`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(rateData)
    });
    return handleResponse(res);
  },

  submitLeafSale: async (saleData) => {
    const res = await fetch(`${API_BASE}/leaf-sales`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(saleData)
    });
    return handleResponse(res);
  },

  payDeliveryFee: async (saleId) => {
    const res = await fetch(`${API_BASE}/leaf-sales/${saleId}/pay-delivery`, {
      method: 'PATCH',
      headers: getHeaders()
    });
    return handleResponse(res);
  },

  approveLeafSale: async (saleId) => {
    const res = await fetch(`${API_BASE}/leaf-sales/${saleId}/approve`, {
      method: 'PATCH',
      headers: getHeaders()
    });
    return handleResponse(res);
  },

  rejectLeafSale: async (saleId) => {
    const res = await fetch(`${API_BASE}/leaf-sales/${saleId}/reject`, {
      method: 'PATCH',
      headers: getHeaders()
    });
    return handleResponse(res);
  },

  getMyLeafSales: async () => {
    const res = await fetch(`${API_BASE}/leaf-sales/my-sales`, { headers: getHeaders() });
    return handleResponse(res);
  },

  getAllLeafSales: async () => {
    const res = await fetch(`${API_BASE}/leaf-sales/all`);
    return handleResponse(res);
  },

  // Buyer Tea Product Purchases & Packaging Options
  getFactoryProducts: async (filters = {}) => {
    const query = new URLSearchParams(filters).toString();
    const res = await fetch(`${API_BASE}/buyer-purchases/products?${query}`);
    return handleResponse(res);
  },

  createBuyerPurchase: async (purchaseData) => {
    const res = await fetch(`${API_BASE}/buyer-purchases`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(purchaseData)
    });
    return handleResponse(res);
  },

  getMyBuyerPurchases: async () => {
    const res = await fetch(`${API_BASE}/buyer-purchases/my-orders`, { headers: getHeaders() });
    return handleResponse(res);
  },

  getAllBuyerPurchases: async () => {
    const res = await fetch(`${API_BASE}/buyer-purchases/all`);
    return handleResponse(res);
  }
};

