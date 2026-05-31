import { User, Product, Order, TransportRequest, LabourRequest } from '../types';

const API_BASE_URL = 'http://localhost:8000';

export const apiService = {
  async login(email: string, role?: string, name?: string): Promise<User> {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, role, name }),
    });
    return response.json();
  },

  async getProducts(): Promise<Product[]> {
    const response = await fetch(`${API_BASE_URL}/products`);
    return response.json();
  },

  async addProduct(product: Product): Promise<void> {
    await fetch(`${API_BASE_URL}/products`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(product),
    });
  },

  async getOrders(): Promise<Order[]> {
    const response = await fetch(`${API_BASE_URL}/orders`);
    return response.json();
  },

  async createOrder(order: Order): Promise<void> {
    await fetch(`${API_BASE_URL}/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(order),
    });
  },

  async updateOrder(orderId: string, updates: Partial<Order>): Promise<void> {
    await fetch(`${API_BASE_URL}/orders/${orderId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates),
    });
  },

  async getLogs(): Promise<string[]> {
    const response = await fetch(`${API_BASE_URL}/logs`);
    return response.json();
  },

  async addLog(message: string): Promise<void> {
    await fetch(`${API_BASE_URL}/logs`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message }),
    });
  },

  async getUsers(): Promise<User[]> {
    const response = await fetch(`${API_BASE_URL}/users`);
    return response.json();
  },

  async getTransportRequests(): Promise<TransportRequest[]> {
    const response = await fetch(`${API_BASE_URL}/transport-requests`);
    return response.json();
  },

  async createTransportRequest(request: TransportRequest): Promise<void> {
    await fetch(`${API_BASE_URL}/transport-requests`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(request),
    });
  },

  async updateTransportRequest(requestId: string, updates: Partial<TransportRequest>): Promise<void> {
    await fetch(`${API_BASE_URL}/transport-requests/${requestId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates),
    });
  },

  async getLabourRequests(): Promise<LabourRequest[]> {
    const response = await fetch(`${API_BASE_URL}/labour`);
    return response.json();
  },

  async createLabourRequest(request: LabourRequest): Promise<void> {
    await fetch(`${API_BASE_URL}/labour`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(request),
    });
  },

  async updateLabourRequest(labourId: string, updates: Partial<LabourRequest>): Promise<void> {
    await fetch(`${API_BASE_URL}/labour/${labourId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates),
    });
  }
};
