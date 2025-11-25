import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Order, OrderStatus, OrderPriority, DeliverySubStatus } from '../models/order.model';

/**
 * Service to manage orders in client memory
 * Provides CRUD operations for order management
 */
@Injectable({
  providedIn: 'root'
})
export class OrderService {
  private orders: Order[] = [];
  private ordersSubject = new BehaviorSubject<Order[]>([]);
  public orders$ = this.ordersSubject.asObservable();
  private orderCounter = 1;

  constructor() {
    this.initializeOrders();
  }

  /**
   * Initializes orders with sample data
   */
  private initializeOrders(): void {
    this.orders = [
      {
        id: this.generateId(),
        orderNumber: this.generateOrderNumber(),
        customerName: 'Juan Pérez',
        customerEmail: 'juan.perez@email.com',
        customerPhone: '+57 300 123 4567',
        deliveryAddress: 'Calle 123 #45-67, Bogotá',
        items: [
          {
            productId: 'sample1',
            productName: 'Laptop Dell XPS 15',
            productCode: 'ELEC-001',
            quantity: 2,
            unit: 'Unidad',
            availableStock: 15
          }
        ],
        status: OrderStatus.PENDING,
        priority: OrderPriority.HIGH,
        notes: 'Entrega urgente',
        createdAt: new Date(),
        updatedAt: new Date(),
        createdBy: 'admin@sistema.com'
      },
      {
        id: this.generateId(),
        orderNumber: this.generateOrderNumber(),
        customerName: 'María García',
        customerEmail: 'maria.garcia@email.com',
        customerPhone: '+57 310 987 6543',
        deliveryAddress: 'Carrera 45 #23-12, Medellín',
        items: [
          {
            productId: 'sample2',
            productName: 'Silla Ergonómica',
            productCode: 'MUEBL-001',
            quantity: 5,
            unit: 'Unidad',
            availableStock: 8
          }
        ],
        status: OrderStatus.IN_PREPARATION,
        priority: OrderPriority.MEDIUM,
        notes: '',
        createdAt: new Date(Date.now() - 86400000),
        updatedAt: new Date(),
        createdBy: 'admin@sistema.com'
      }
    ];
    this.ordersSubject.next(this.orders);
  }

  /**
   * Gets all orders
   * @returns Observable of orders array
   */
  getOrders(): Observable<Order[]> {
    return this.orders$;
  }

  /**
   * Gets an order by ID
   * @param id Order ID
   * @returns Order or undefined
   */
  getOrderById(id: string): Order | undefined {
    return this.orders.find(order => order.id === id);
  }

  /**
   * Gets orders by status
   * @param status Order status
   * @returns Array of orders with the specified status
   */
  getOrdersByStatus(status: OrderStatus): Order[] {
    return this.orders.filter(order => order.status === status);
  }

  /**
   * Gets orders in delivery by sub-status
   * @param subStatus Delivery sub-status
   * @returns Array of orders with the specified sub-status
   */
  getOrdersByDeliverySubStatus(subStatus: DeliverySubStatus): Order[] {
    return this.orders.filter(
      order => order.status === OrderStatus.IN_DELIVERY && order.deliverySubStatus === subStatus
    );
  }

  /**
   * Creates a new order
   * @param order Order data without ID, orderNumber and dates
   * @returns Created order
   */
  createOrder(order: Omit<Order, 'id' | 'orderNumber' | 'createdAt' | 'updatedAt'>): Order {
    const newOrder: Order = {
      ...order,
      id: this.generateId(),
      orderNumber: this.generateOrderNumber(),
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.orders.unshift(newOrder);
    this.ordersSubject.next(this.orders);
    return newOrder;
  }

  /**
   * Updates an existing order
   * @param id Order ID
   * @param orderData Updated order data
   * @returns Updated order or null if not found
   */
  updateOrder(id: string, orderData: Partial<Omit<Order, 'id' | 'orderNumber' | 'createdAt'>>): Order | null {
    const index = this.orders.findIndex(order => order.id === id);
    if (index !== -1) {
      this.orders[index] = {
        ...this.orders[index],
        ...orderData,
        updatedAt: new Date()
      };
      this.ordersSubject.next(this.orders);
      return this.orders[index];
    }
    return null;
  }

  /**
   * Updates order status
   * @param id Order ID
   * @param status New status
   * @returns Updated order or null if not found
   */
  updateOrderStatus(id: string, status: OrderStatus): Order | null {
    const updateData: Partial<Order> = { status };

    // If moving to delivery, set initial sub-status
    if (status === OrderStatus.IN_DELIVERY) {
      updateData.deliverySubStatus = DeliverySubStatus.PENDING;
    }

    // If moving to delivered, set completion date
    if (status === OrderStatus.DELIVERED) {
      updateData.deliveryCompletedAt = new Date();
    }

    return this.updateOrder(id, updateData);
  }

  /**
   * Updates order delivery sub-status
   * @param id Order ID
   * @param subStatus New delivery sub-status
   * @returns Updated order or null if not found
   */
  updateDeliverySubStatus(id: string, subStatus: DeliverySubStatus): Order | null {
    const updateData: Partial<Order> = { deliverySubStatus: subStatus };

    // Set delivery start time when moving to in process
    if (subStatus === DeliverySubStatus.IN_PROCESS) {
      updateData.deliveryStartedAt = new Date();
    }

    // Set delivery completion time when completed
    if (subStatus === DeliverySubStatus.COMPLETED) {
      updateData.deliveryCompletedAt = new Date();
    }

    return this.updateOrder(id, updateData);
  }

  /**
   * Deletes an order by ID
   * @param id Order ID
   * @returns true if deleted, false otherwise
   */
  deleteOrder(id: string): boolean {
    const index = this.orders.findIndex(order => order.id === id);
    if (index !== -1) {
      this.orders.splice(index, 1);
      this.ordersSubject.next(this.orders);
      return true;
    }
    return false;
  }

  /**
   * Generates a unique order number
   * @returns Order number string
   */
  private generateOrderNumber(): string {
    const number = this.orderCounter++;
    const year = new Date().getFullYear();
    return `ORD-${year}-${String(number).padStart(5, '0')}`;
  }

  /**
   * Generates a unique ID
   * @returns Unique string ID
   */
  private generateId(): string {
    return `order_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Gets order statistics
   * @returns Statistics object
   */
  getStatistics() {
    const totalOrders = this.orders.length;
    const pendingOrders = this.getOrdersByStatus(OrderStatus.PENDING).length;
    const inPreparation = this.getOrdersByStatus(OrderStatus.IN_PREPARATION).length;
    const inDelivery = this.getOrdersByStatus(OrderStatus.IN_DELIVERY).length;
    const delivered = this.getOrdersByStatus(OrderStatus.DELIVERED).length;

    return {
      totalOrders,
      pendingOrders,
      inPreparation,
      inDelivery,
      delivered
    };
  }

  /**
   * Gets delivery statistics
   * @returns Delivery statistics object
   */
  getDeliveryStatistics() {
    const pendingDelivery = this.getOrdersByDeliverySubStatus(DeliverySubStatus.PENDING).length;
    const inProcess = this.getOrdersByDeliverySubStatus(DeliverySubStatus.IN_PROCESS).length;
    const completed = this.getOrdersByDeliverySubStatus(DeliverySubStatus.COMPLETED).length;
    const totalInDelivery = this.getOrdersByStatus(OrderStatus.IN_DELIVERY).length;

    return {
      pendingDelivery,
      inProcess,
      completed,
      totalInDelivery
    };
  }
}
