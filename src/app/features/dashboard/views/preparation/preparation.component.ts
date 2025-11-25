import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';
import { OrderService } from '../../../../core/services/order.service';
import { Order, OrderStatus, OrderItem } from '../../../../core/models/order.model';

interface PreparationOrderItem extends OrderItem {
  checked: boolean;
}

interface PreparationOrder extends Omit<Order, 'items'> {
  items: PreparationOrderItem[];
}

/**
 * Preparation management component
 * Handles order preparation and product checking
 */
@Component({
  selector: 'app-preparation',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './preparation.component.html',
  styleUrl: './preparation.component.scss'
})
export class PreparationComponent implements OnInit, OnDestroy {
  orders: PreparationOrder[] = [];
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
   * Loads all orders in preparation status
   */
  loadOrders(): void {
    this.orderService.getOrders()
      .pipe(takeUntil(this.destroy$))
      .subscribe(orders => {
        this.orders = orders
          .filter(order => order.status === OrderStatus.IN_PREPARATION)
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
  get filteredOrders(): PreparationOrder[] {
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
  toggleItemChecked(order: PreparationOrder, itemIndex: number): void {
    order.items[itemIndex].checked = !order.items[itemIndex].checked;
  }

  /**
   * Checks if all items in an order are checked
   * @param order Order
   * @returns true if all items are checked
   */
  areAllItemsChecked(order: PreparationOrder): boolean {
    return order.items.length > 0 && order.items.every(item => item.checked);
  }

  /**
   * Gets count of checked items
   * @param order Order
   * @returns Number of checked items
   */
  getCheckedItemsCount(order: PreparationOrder): number {
    return order.items.filter(item => item.checked).length;
  }

  /**
   * Gets progress percentage
   * @param order Order
   * @returns Progress percentage
   */
  getProgressPercentage(order: PreparationOrder): number {
    if (order.items.length === 0) return 0;
    return Math.round((this.getCheckedItemsCount(order) / order.items.length) * 100);
  }

  /**
   * Moves order to review status
   * @param order Order to move
   */
  moveToReview(order: PreparationOrder): void {
    if (!this.areAllItemsChecked(order)) {
      alert('Debes chequear todos los productos antes de continuar');
      return;
    }

    const confirmation = confirm(
      `¿Estás seguro de enviar el pedido ${order.orderNumber} a revisión?\n\n` +
      `Cliente: ${order.customerName}\n` +
      `Total de productos: ${order.items.length}\n\n` +
      `Una vez confirmado, el pedido pasará a estado de revisión.`
    );

    if (confirmation) {
      this.orderService.updateOrderStatus(order.id, OrderStatus.IN_REVIEW);
      // Remove from current list
      this.orders = this.orders.filter(o => o.id !== order.id);
      
      // Show success message
      alert(`✓ Pedido ${order.orderNumber} enviado a revisión exitosamente`);
    }
  }

  /**
   * Gets total items count for an order
   * @param order Order
   * @returns Total items count
   */
  getTotalItems(order: PreparationOrder): number {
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
