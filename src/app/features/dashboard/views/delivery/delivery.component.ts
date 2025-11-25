import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';
import { OrderService } from '../../../../core/services/order.service';
import { Order, OrderStatus, DeliverySubStatus } from '../../../../core/models/order.model';

/**
 * Delivery management component
 * Handles order delivery with sub-statuses
 */
@Component({
  selector: 'app-delivery',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './delivery.component.html',
  styleUrl: './delivery.component.scss'
})
export class DeliveryComponent implements OnInit, OnDestroy {
  orders: Order[] = [];
  searchTerm: string = '';
  activeTab: DeliverySubStatus = DeliverySubStatus.PENDING;
  expandedOrderId: string | null = null;
  
  private destroy$ = new Subject<void>();

  // Expose enum to template
  DeliverySubStatus = DeliverySubStatus;

  // Statistics
  stats = {
    pendingDelivery: 0,
    inProcess: 0,
    completed: 0,
    totalInDelivery: 0
  };

  constructor(private orderService: OrderService) {}

  ngOnInit(): void {
    this.loadOrders();
    this.loadStatistics();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  /**
   * Loads all orders in delivery status
   */
  loadOrders(): void {
    this.orderService.getOrders()
      .pipe(takeUntil(this.destroy$))
      .subscribe(orders => {
        this.orders = orders.filter(order => order.status === OrderStatus.IN_DELIVERY);
        this.loadStatistics();
      });
  }

  /**
   * Loads delivery statistics
   */
  loadStatistics(): void {
    this.stats = this.orderService.getDeliveryStatistics();
  }

  /**
   * Gets filtered orders based on active tab and search term
   */
  get filteredOrders(): Order[] {
    let filtered = this.orders.filter(order => order.deliverySubStatus === this.activeTab);

    if (this.searchTerm) {
      const term = this.searchTerm.toLowerCase();
      filtered = filtered.filter(order =>
        order.orderNumber.toLowerCase().includes(term) ||
        order.customerName.toLowerCase().includes(term) ||
        order.deliveryAddress.toLowerCase().includes(term)
      );
    }

    return filtered;
  }

  /**
   * Changes active tab
   * @param tab New tab
   */
  changeTab(tab: DeliverySubStatus): void {
    this.activeTab = tab;
    this.expandedOrderId = null;
  }

  /**
   * Toggles order expansion
   * @param orderId Order ID
   */
  toggleOrderExpansion(orderId: string): void {
    this.expandedOrderId = this.expandedOrderId === orderId ? null : orderId;
  }

  /**
   * Checks if order is expanded
   * @param orderId Order ID
   */
  isOrderExpanded(orderId: string): boolean {
    return this.expandedOrderId === orderId;
  }

  /**
   * Starts delivery process
   * @param order Order to start
   */
  startDelivery(order: Order): void {
    const confirmation = confirm(
      `¿Iniciar el proceso de entrega para el pedido ${order.orderNumber}?\n\n` +
      `Cliente: ${order.customerName}\n` +
      `Dirección: ${order.deliveryAddress}\n\n` +
      `El pedido pasará a estado "En Proceso".`
    );

    if (confirmation) {
      this.orderService.updateDeliverySubStatus(order.id, DeliverySubStatus.IN_PROCESS);
      this.expandedOrderId = null;
      alert(`✓ Entrega iniciada para el pedido ${order.orderNumber}`);
    }
  }

  /**
   * Completes delivery
   * @param order Order to complete
   */
  completeDelivery(order: Order): void {
    const confirmation = confirm(
      `¿Confirmar que la entrega del pedido ${order.orderNumber} ha sido completada?\n\n` +
      `Cliente: ${order.customerName}\n` +
      `Dirección: ${order.deliveryAddress}\n\n` +
      `El pedido se marcará como "Terminada".`
    );

    if (confirmation) {
      this.orderService.updateDeliverySubStatus(order.id, DeliverySubStatus.COMPLETED);
      this.expandedOrderId = null;
      alert(`✓ Entrega completada para el pedido ${order.orderNumber}`);
    }
  }

  /**
   * Marks order as delivered (final status)
   * @param order Order to mark as delivered
   */
  markAsDelivered(order: Order): void {
    const confirmation = confirm(
      `¿Confirmar que el pedido ${order.orderNumber} ha sido entregado al cliente?\n\n` +
      `Cliente: ${order.customerName}\n\n` +
      `Esta acción cambiará el estado final a "Entregado" y el pedido saldrá de esta lista.`
    );

    if (confirmation) {
      this.orderService.updateOrderStatus(order.id, OrderStatus.DELIVERED);
      this.expandedOrderId = null;
      alert(`✓ Pedido ${order.orderNumber} marcado como entregado exitosamente`);
    }
  }

  /**
   * Gets total items count for an order
   * @param order Order
   * @returns Total items count
   */
  getTotalItems(order: Order): number {
    return order.items.reduce((sum, item) => sum + item.quantity, 0);
  }

  /**
   * Formats date for display
   * @param date Date to format
   * @returns Formatted date string
   */
  formatDate(date: Date): string {
    return new Date(date).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  /**
   * Gets priority icon
   * @param priority Order priority
   * @returns Icon emoji
   */
  getPriorityIcon(priority: string): string {
    const icons: { [key: string]: string } = {
      'Baja': '🟢',
      'Media': '🟡',
      'Alta': '🟠',
      'Urgente': '🔴'
    };
    return icons[priority] || '🟡';
  }

  /**
   * Gets priority class
   * @param priority Order priority
   * @returns CSS class name
   */
  getPriorityClass(priority: string): string {
    const classes: { [key: string]: string } = {
      'Baja': 'priority-low',
      'Media': 'priority-medium',
      'Alta': 'priority-high',
      'Urgente': 'priority-urgent'
    };
    return classes[priority] || 'priority-medium';
  }
}
