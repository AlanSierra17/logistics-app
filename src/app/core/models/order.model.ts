/**
 * Order status enum
 */
export enum OrderStatus {
  PENDING = 'Pendiente',
  IN_PREPARATION = 'En Preparación',
  IN_REVIEW = 'En Revisión',
  IN_DELIVERY = 'En Entrega',
  DELIVERED = 'Entregado',
  CANCELLED = 'Cancelado'
}

/**
 * Delivery sub-status enum
 */
export enum DeliverySubStatus {
  PENDING = 'Pendiente Entrega',
  IN_PROCESS = 'En Proceso',
  COMPLETED = 'Terminada'
}

/**
 * Order priority enum
 */
export enum OrderPriority {
  LOW = 'Baja',
  MEDIUM = 'Media',
  HIGH = 'Alta',
  URGENT = 'Urgente'
}

/**
 * Order item interface
 */
export interface OrderItem {
  productId: string;
  productName: string;
  productCode: string;
  quantity: number;
  unit: string;
  availableStock: number;
}

/**
 * Order interface
 */
export interface Order {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  deliveryAddress: string;
  items: OrderItem[];
  status: OrderStatus;
  deliverySubStatus?: DeliverySubStatus;
  priority: OrderPriority;
  notes: string;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
  deliveryStartedAt?: Date;
  deliveryCompletedAt?: Date;
}
