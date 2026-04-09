import axiosInstance from './axiosInstance';
import {
  Order,
  ApiResponse,
  PaginatedResponse,
  UpdateOrderStatusRequest,
  Invoice,
} from './types';

function mapOrderToLegacy(order: any): any {
  const customerSource = order.customer ?? order.user ?? {};
  const firstName = customerSource.firstName ?? '';
  const lastName = customerSource.lastName ?? '';
  const customer = customerSource.fullName
    ? customerSource
    : {
        id: customerSource.id ?? order.userId ?? order.customerId ?? `customer-${order.id}`,
        fullName: `${firstName} ${lastName}`.trim() || customerSource.email || 'Client',
        email: customerSource.email ?? 'client@example.com',
        status: customerSource.status ?? 'active',
        archived: Boolean(customerSource.archived),
        archivedAt: customerSource.archivedAt ? new Date(customerSource.archivedAt) : null,
        createdAt: customerSource.createdAt ? new Date(customerSource.createdAt) : new Date(order.createdAt),
        lastLogin: customerSource.lastLogin ? new Date(customerSource.lastLogin) : new Date(order.createdAt),
        ordersCount: customerSource.ordersCount ?? 0,
        totalRevenue: customerSource.totalRevenue ?? Number(order.totalTtc ?? order.totalAmount ?? 0),
        addresses: customerSource.addresses ?? [],
      };

  const statusMap: Record<string, any> = {
    pending: 'pending',
    processing: 'processing',
    shipped: 'processing',
    delivered: 'completed',
    cancelled: 'cancelled',
  };

  const paymentStatus = order.paymentStatus ?? (order.status === 'cancelled' ? 'refunded' : 'pending');
  const shippingAddress = order.shippingAddress ?? customer.addresses?.[0] ?? {
    id: `addr-${order.id}`,
    firstName: customerSource.firstName ?? 'Client',
    lastName: customerSource.lastName ?? '',
    address1: '',
    city: '',
    region: '',
    postalCode: '',
    country: '',
    phone: '',
  };

  return {
    ...order,
    customer,
    items: Array.isArray(order.items)
      ? order.items.map((item: any) => ({
          ...item,
          product: item.product ?? {
            id: item.productId ?? `product-${item.id}`,
            name: item.productName ?? 'Produit',
            description: '',
            price: item.price ?? item.priceTtc ?? 0,
            priceHT: item.priceHt ?? 0,
            tva: item.vatRate ?? 0,
            stock: item.stock ?? 0,
            status: 'published',
            category: { name: item.categoryName ?? 'Catégorie' },
            images: [],
            createdAt: new Date(order.createdAt),
            updatedAt: new Date(order.createdAt),
          },
          price: item.price ?? item.priceTtc ?? 0,
        }))
      : [],
    totalAmount: order.totalAmount ?? order.totalTtc ?? 0,
    status: statusMap[order.status] ?? order.status,
    paymentMethod: order.paymentMethod ?? 'Carte bancaire',
    paymentStatus,
    shippingAddress,
    billingAddress: order.billingAddress ?? shippingAddress,
    createdAt: new Date(order.createdAt),
  };
}

/**
 * Gestion des commandes
 */
export const ordersApi = {
  /**
   * GET /orders/admin
   * Compatibilité legacy : liste des commandes sans pagination
   */
  async list(): Promise<any[]> {
    const { data } = await axiosInstance.get<PaginatedResponse<Order>>('/orders/admin');
    return data.data.map(mapOrderToLegacy);
  },

  /**
   * POST /orders/checkout
   * Crée une commande depuis le panier utilisateur courant (endpoint legacy)
   */
  async createFromCheckout(input?: { addressId?: string }): Promise<any> {
    const { data } = await axiosInstance.post<ApiResponse<Order>>('/orders/checkout', input ?? {});
    return mapOrderToLegacy(data.data);
  },

  /**
   * GET /users/me/orders
   * Liste les commandes de l'utilisateur connecté
   */
  async listMyOrders(params?: {
    status?: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
    page?: number;
    limit?: number;
    sortBy?: 'createdAt' | 'total';
    sortOrder?: 'asc' | 'desc';
  }): Promise<PaginatedResponse<Order>> {
    const { data } = await axiosInstance.get<PaginatedResponse<Order>>(
      '/users/me/orders',
      { params }
    );
    return {
      ...data,
      data: data.data.map(mapOrderToLegacy),
    };
  },

  /**
   * GET /orders/admin
   * Liste admin des commandes
   */
  async listAdmin(params?: {
    page?: number;
    limit?: number;
    sortBy?: 'createdAt' | 'total';
    sortOrder?: 'asc' | 'desc';
  }): Promise<PaginatedResponse<Order>> {
    const { data } = await axiosInstance.get<PaginatedResponse<Order>>(
      '/orders/admin',
      { params }
    );
    return {
      ...data,
      data: data.data.map(mapOrderToLegacy),
    };
  },

  /**
   * GET /orders/admin/:id
   * Détail d'une commande
   */
  async getById(id: string): Promise<Order> {
    const { data } = await axiosInstance.get<ApiResponse<Order>>(
      `/orders/admin/${id}`
    );
    return mapOrderToLegacy(data.data);
  },

  /**
   * PUT /orders/admin/:id/status
   * Met à jour le statut d'une commande
   */
  async updateStatus(id: string, input: UpdateOrderStatusRequest): Promise<Order> {
    const { data } = await axiosInstance.put<ApiResponse<Order>>(
      `/orders/admin/${id}/status`,
      input
    );
    return mapOrderToLegacy(data.data);
  },

  /**
   * POST /orders/admin/:id/invoice
   * Génère la facture associée à la commande
   */
  async generateInvoice(id: string): Promise<Invoice> {
    const { data } = await axiosInstance.post<ApiResponse<Invoice>>(
      `/orders/admin/${id}/invoice`
    );
    return data.data;
  },

  /**
   * POST /orders/admin/:id/refund
   * Traite un remboursement
   */
  async processRefund(id: string, input?: { reason?: string }): Promise<{ message: string }> {
    const { data } = await axiosInstance.post<ApiResponse<{ message: string }>>(
      `/orders/admin/${id}/refund`,
      input ?? {}
    );
    return data.data;
  },

  /**
   * Compatibilité legacy avec les anciens écrans mockés.
   */
  async save(_nextOrders: any[]): Promise<void> {
    return;
  },
};
