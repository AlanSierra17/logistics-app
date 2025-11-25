import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';
import { OrderService } from '../../../../core/services/order.service';
import { Order, OrderStatus, OrderItem } from '../../../../core/models/order.model';

interface ReviewOrderItem extends OrderItem {
  checked: boolean;
}

interface ReviewOrder extends Omit<Order, 'items'> {
  items: ReviewOrderItem[];
}

/**
 * Review management component
 * Handles order review and product verification
 */
@Component({
  selector: 'app-review',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './review.component.html',
  styleUrl: './review.component.scss'
})
export class ReviewComponent implements OnInit, OnDestroy {
  orders: ReviewOrder[] = [];
  searchTerm: string = '';
  expandedOrderId: string | null = null;
  
  private destroy$ = new Subject<void>();

  constructor(private orderService: OrderService) {}

  ngOnInit(): void {
    this.loadOrders();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  /**
   * Loads all orders in review status
   */
  loadOrders(): void {
    this.orderService.getOrders()
      .pipe(takeUntil(this.destroy$))
      .subscribe(orders => {
        this.orders = orders
          .filter(order => order.status === OrderStatus.IN_REVIEW)
          .map(order => ({
            ...order,
            items: order.items.map(item => ({
              ...item,
              checked: false
            }))
          }));
      });
  }

  /**
   * Gets filtered orders based on search term
   */
  get filteredOrders(): ReviewOrder[] {
    if (!this.searchTerm) {
      return this.orders;
    }
    const term = this.searchTerm.toLowerCase();
    return this.orders.filter(order =>
      order.orderNumber.toLowerCase().includes(term) ||
      order.customerName.toLowerCase().includes(term)
    );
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
   * Toggles item checked state
   * @param order Order
   * @param itemIndex Item index
   */
  toggleItemChecked(order: ReviewOrder, itemIndex: number): void {
    order.items[itemIndex].checked = !order.items[itemIndex].checked;
  }

  /**
   * Checks if all items in an order are checked
   * @param order Order
   * @returns true if all items are checked
   */
  areAllItemsChecked(order: ReviewOrder): boolean {
    return order.items.length > 0 && order.items.every(item => item.checked);
  }

  /**
   * Gets count of checked items
   * @param order Order
   * @returns Number of checked items
   */
  getCheckedItemsCount(order: ReviewOrder): number {
    return order.items.filter(item => item.checked).length;
  }

  /**
   * Gets progress percentage
   * @param order Order
   * @returns Progress percentage
   */
  getProgressPercentage(order: ReviewOrder): number {
    if (order.items.length === 0) return 0;
    return Math.round((this.getCheckedItemsCount(order) / order.items.length) * 100);
  }

  /**
   * Moves order to delivery status
   * @param order Order to move
   */
  moveToDelivery(order: ReviewOrder): void {
    if (!this.areAllItemsChecked(order)) {
      alert('Debes revisar todos los productos antes de continuar');
      return;
    }

    const confirmation = confirm(
      `¿Estás seguro de enviar el pedido ${order.orderNumber} a entrega?\n\n` +
      `Cliente: ${order.customerName}\n` +
      `Dirección: ${order.deliveryAddress}\n` +
      `Total de productos: ${order.items.length}\n\n` +
      `Una vez confirmado, el pedido pasará a estado de entrega.`
    );

    if (confirmation) {
      this.orderService.updateOrderStatus(order.id, OrderStatus.IN_DELIVERY);
      // Remove from current list
      this.orders = this.orders.filter(o => o.id !== order.id);
      
      // Show success message
      alert(`✓ Pedido ${order.orderNumber} enviado a entrega exitosamente`);
    }
  }

  /**
   * Gets total items count for an order
   * @param order Order
   * @returns Total items count
   */
  getTotalItems(order: ReviewOrder): number {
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
}
