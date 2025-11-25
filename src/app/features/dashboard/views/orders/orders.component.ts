import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';
import { OrderService } from '../../../../core/services/order.service';
import { InventoryService } from '../../../../core/services/inventory.service';
import { Order, OrderStatus, OrderPriority, OrderItem } from '../../../../core/models/order.model';
import { InventoryItem } from '../../../../core/models/inventory.model';

/**
 * Orders management component
 * Handles CRUD operations for orders
 */
@Component({
  selector: 'app-orders',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './orders.component.html',
  styleUrl: './orders.component.scss'
})
export class OrdersComponent implements OnInit, OnDestroy {
  orders: Order[] = [];
  inventoryItems: InventoryItem[] = [];
  showModal: boolean = false;
  isEditMode: boolean = false;
  isViewOnly: boolean = false;
  currentOrder: Partial<Order> = {};
  searchTerm: string = '';
  filterStatus: string = 'all';

  private destroy$ = new Subject<void>();

  // Available statuses and priorities
  statuses = Object.values(OrderStatus);
  priorities = Object.values(OrderPriority);

  // Expose OrderStatus enum to template
  OrderStatus = OrderStatus;

  // Form model
  orderForm = {
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    deliveryAddress: '',
    items: [] as OrderItem[],
    status: OrderStatus.PENDING,
    priority: OrderPriority.MEDIUM,
    notes: '',
    createdBy: ''
  };

  // Product selection
  selectedProductId: string = '';
  selectedQuantity: number = 1;

  // Statistics
  stats = {
    totalOrders: 0,
    pendingOrders: 0,
    inPreparation: 0,
    inDelivery: 0,
    delivered: 0
  };

  constructor(
    private orderService: OrderService,
    private inventoryService: InventoryService
  ) { }

  ngOnInit(): void {
    this.loadOrders();
    this.loadInventory();
    this.loadStatistics();
    this.loadUserEmail();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  /**
   * Loads user email from session
   */
  loadUserEmail(): void {
    const userSession = sessionStorage.getItem('user');
    if (userSession) {
      const user = JSON.parse(userSession);
      this.orderForm.createdBy = user.email;
    }
  }

  /**
   * Loads all orders
   */
  loadOrders(): void {
    this.orderService.getOrders()
      .pipe(takeUntil(this.destroy$))
      .subscribe(orders => {
        this.orders = orders;
        this.loadStatistics();
      });
  }

  /**
   * Loads inventory items
   */
  loadInventory(): void {
    this.inventoryService.getItems()
      .pipe(takeUntil(this.destroy$))
      .subscribe(items => {
        this.inventoryItems = items.filter(item => item.quantity > 0);
      });
  }

  /**
   * Loads order statistics
   */
  loadStatistics(): void {
    this.stats = this.orderService.getStatistics();
  }

  /**
   * Gets filtered orders based on search and status
   */
  get filteredOrders(): Order[] {
    let filtered = this.orders;

    // Filter by status
    if (this.filterStatus !== 'all') {
      filtered = filtered.filter(order => order.status === this.filterStatus);
    }

    // Filter by search term
    if (this.searchTerm) {
      const term = this.searchTerm.toLowerCase();
      filtered = filtered.filter(order =>
        order.orderNumber.toLowerCase().includes(term) ||
        order.customerName.toLowerCase().includes(term) ||
        order.customerEmail.toLowerCase().includes(term) ||
        order.customerPhone.includes(term)
      );
    }

    return filtered;
  }

  /**
   * Gets available inventory items for selection
   */
  get availableProducts(): InventoryItem[] {
    return this.inventoryItems.filter(item =>
      !this.orderForm.items.some(orderItem => orderItem.productId === item.id)
    );
  }

  /**
   * Opens modal to create a new order
   */
  openCreateModal(): void {
    this.isEditMode = false;
    this.isViewOnly = false;
    this.resetForm();
    this.showModal = true;
  }

  /**
   * Opens modal to edit an existing order
   * @param order Order to edit
   */
  openEditModal(order: Order): void {
    this.isEditMode = true;

    // Check if order is in advanced status (review, delivery, delivered)
    this.isViewOnly = this.isOrderInAdvancedStatus(order);

    this.currentOrder = { ...order };
    this.orderForm = {
      customerName: order.customerName,
      customerEmail: order.customerEmail,
      customerPhone: order.customerPhone,
      deliveryAddress: order.deliveryAddress,
      items: [...order.items],
      status: order.status,
      priority: order.priority,
      notes: order.notes,
      createdBy: order.createdBy
    };
    this.showModal = true;
  }

  /**
   * Checks if order is in advanced status (cannot edit products)
   * @param order Order to check
   * @returns true if in review, delivery or delivered status
   */
  isOrderInAdvancedStatus(order: Order): boolean {
    return order.status === OrderStatus.IN_REVIEW ||
      order.status === OrderStatus.IN_DELIVERY ||
      order.status === OrderStatus.DELIVERED;
  }

  /**
   * Closes the modal and resets form
   */
  closeModal(): void {
    this.showModal = false;
    this.resetForm();
  }

  /**
   * Adds a product to the order
   */
  addProduct(): void {
    if (!this.selectedProductId || this.selectedQuantity <= 0) {
      return;
    }

    const product = this.inventoryItems.find(item => item.id === this.selectedProductId);
    if (!product) {
      return;
    }

    if (this.selectedQuantity > product.quantity) {
      alert(`Solo hay ${product.quantity} ${product.unit}(s) disponibles de ${product.name}`);
      return;
    }

    const orderItem: OrderItem = {
      productId: product.id,
      productName: product.name,
      productCode: product.code,
      quantity: this.selectedQuantity,
      unit: product.unit,
      availableStock: product.quantity
    };

    this.orderForm.items.push(orderItem);
    this.selectedProductId = '';
    this.selectedQuantity = 1;
  }

  /**
   * Removes a product from the order
   * @param index Item index
   */
  removeProduct(index: number): void {
    this.orderForm.items.splice(index, 1);
  }

  /**
   * Gets max quantity for selected product
   */
  get maxQuantityForSelectedProduct(): number {
    if (!this.selectedProductId) return 0;
    const product = this.inventoryItems.find(item => item.id === this.selectedProductId);
    return product ? product.quantity : 0;
  }

  /**
   * Saves order (create or update)
   */
  saveOrder(): void {
    if (this.isFormValid()) {
      if (this.isEditMode && this.currentOrder.id) {
        // Validate status change
        if (this.isStatusChangeValid(this.currentOrder.status as OrderStatus, this.orderForm.status)) {
          this.orderService.updateOrder(this.currentOrder.id, this.orderForm);
          this.closeModal();
        }
      } else {
        this.orderService.createOrder(this.orderForm);
        this.closeModal();
      }
    }
  }

  /**
   * Validates if status change is allowed
   * @param currentStatus Current order status
   * @param newStatus New order status
   * @returns true if change is valid
   */
  isStatusChangeValid(currentStatus: OrderStatus, newStatus: OrderStatus): boolean {
    // Allow staying in same status
    if (currentStatus === newStatus) {
      return true;
    }

    // Validate status progression
    const statusOrder = [
      OrderStatus.PENDING,
      OrderStatus.IN_PREPARATION,
      OrderStatus.IN_REVIEW,
      OrderStatus.IN_DELIVERY,
      OrderStatus.DELIVERED
    ];

    const currentIndex = statusOrder.indexOf(currentStatus);
    const newIndex = statusOrder.indexOf(newStatus);

    // Allow cancelled status from any state
    if (newStatus === OrderStatus.CANCELLED) {
      const confirmation = confirm(
        '¿Estás seguro de cancelar este pedido?\n\n' +
        'Esta acción no se puede deshacer.'
      );
      return confirmation;
    }

    // Don't allow going back in the normal flow
    if (newIndex < currentIndex && currentStatus !== OrderStatus.CANCELLED) {
      alert('No puedes retroceder el estado del pedido. Solo puedes avanzar en el flujo.');
      return false;
    }

    // Warn about skipping states
    if (newIndex > currentIndex + 1) {
      const confirmation = confirm(
        `¿Estás seguro de cambiar el estado de "${currentStatus}" a "${newStatus}"?\n\n` +
        'Esto saltará estados intermedios en el flujo normal.'
      );
      return confirmation;
    }

    return true;
  }

  /**
   * Quick status change from table
   * @param order Order to update
   * @param newStatus New status
   */
  quickChangeStatus(order: Order, newStatus: OrderStatus): void {
    if (this.isStatusChangeValid(order.status, newStatus)) {
      this.orderService.updateOrderStatus(order.id, newStatus);
    }
  }

  /**
   * Deletes an order with confirmation
   * @param order Order to delete
   */
  deleteOrder(order: Order): void {
    if (confirm(`¿Estás seguro de eliminar el pedido ${order.orderNumber}?`)) {
      this.orderService.deleteOrder(order.id);
    }
  }

  /**
   * Changes order status
   * @param order Order to update
   * @param newStatus New status
   */
  changeOrderStatus(order: Order, newStatus: OrderStatus): void {
    this.orderService.updateOrderStatus(order.id, newStatus);
  }

  /**
   * Gets status badge class
   * @param status Order status
   * @returns CSS class name
   */
  getStatusClass(status: OrderStatus): string {
    const statusMap: { [key: string]: string } = {
      [OrderStatus.PENDING]: 'status-pending',
      [OrderStatus.IN_PREPARATION]: 'status-preparation',
      [OrderStatus.IN_REVIEW]: 'status-review',
      [OrderStatus.IN_DELIVERY]: 'status-delivery',
      [OrderStatus.DELIVERED]: 'status-delivered',
      [OrderStatus.CANCELLED]: 'status-cancelled'
    };
    return statusMap[status] || 'status-pending';
  }

  /**
   * Gets priority badge class
   * @param priority Order priority
   * @returns CSS class name
   */
  getPriorityClass(priority: OrderPriority): string {
    const priorityMap: { [key: string]: string } = {
      [OrderPriority.LOW]: 'priority-low',
      [OrderPriority.MEDIUM]: 'priority-medium',
      [OrderPriority.HIGH]: 'priority-high',
      [OrderPriority.URGENT]: 'priority-urgent'
    };
    return priorityMap[priority] || 'priority-medium';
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
   * Validates form fields
   * @returns true if form is valid
   */
  isFormValid(): boolean {
    return !!(
      this.orderForm.customerName.trim() &&
      this.orderForm.customerEmail.trim() &&
      this.orderForm.customerPhone.trim() &&
      this.orderForm.deliveryAddress.trim() &&
      this.orderForm.items.length > 0
    );
  }

  /**
   * Resets form to initial state
   */
  private resetForm(): void {
    this.orderForm = {
      customerName: '',
      customerEmail: '',
      customerPhone: '',
      deliveryAddress: '',
      items: [],
      status: OrderStatus.PENDING,
      priority: OrderPriority.MEDIUM,
      notes: '',
      createdBy: this.orderForm.createdBy
    };
    this.currentOrder = {};
    this.selectedProductId = '';
    this.selectedQuantity = 1;
    this.isViewOnly = false;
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
   * Gets status name for display
   * @param status Order status
   * @returns Status display name
   */
  getStatusDisplayName(status: OrderStatus): string {
    return status;
  }
}
