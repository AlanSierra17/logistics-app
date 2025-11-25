import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { OrderService } from '../../../../core/services/order.service';
import { InventoryService } from '../../../../core/services/inventory.service';
import { OrderStatus } from '../../../../core/models/order.model';

/**
 * Home overview component
 * Displays overview and quick access cards
 */
@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss'
})
export class HomeComponent implements OnInit {
  userEmail: string = '';
  userName: string = 'Usuario';
  userRole: string = 'Administrador';

  quickAccessCards = [
    {
      path: '/dashboard/users',
      icon: '👥',
      title: 'Usuarios',
      description: 'Gestión de usuarios del sistema',
      color: '#667eea',
      count: 0,
      countLabel: 'usuarios'
    },
    {
      path: '/dashboard/inventory',
      icon: '📦',
      title: 'Inventario',
      description: 'Control de productos y stock',
      color: '#48bb78',
      count: 0,
      countLabel: 'productos'
    },
    {
      path: '/dashboard/orders',
      icon: '📋',
      title: 'Pedidos',
      description: 'Administrar pedidos de clientes',
      color: '#ed8936',
      count: 0,
      countLabel: 'pedidos'
    },
    {
      path: '/dashboard/preparation',
      icon: '📝',
      title: 'Alistamiento',
      description: 'Preparación de pedidos',
      color: '#4299e1',
      count: 0,
      countLabel: 'en preparación'
    },
    {
      path: '/dashboard/review',
      icon: '✓',
      title: 'Revisión',
      description: 'Verificación de pedidos',
      color: '#9f7aea',
      count: 0,
      countLabel: 'en revisión'
    },
    {
      path: '/dashboard/delivery',
      icon: '🚚',
      title: 'Entrega',
      description: 'Gestión de entregas',
      color: '#38b2ac',
      count: 0,
      countLabel: 'en entrega'
    }
  ];

  statsCards = [
    { label: 'Total Pedidos', value: '0', icon: '📊', trend: '+0%', color: '#667eea' },
    { label: 'En Preparación', value: '0', icon: '⏳', trend: '+0%', color: '#4299e1' },
    { label: 'Completados Hoy', value: '0', icon: '✓', trend: '+0%', color: '#48bb78' },
    { label: 'Entregas Pendientes', value: '0', icon: '🚚', trend: '+0%', color: '#ed8936' }
  ];

  constructor(
    private orderService: OrderService,
    private inventoryService: InventoryService
  ) { }

  ngOnInit(): void {
    this.loadUserInfo();
    this.loadStatistics();
  }

  /**
   * Loads user information from session
   */
  loadUserInfo(): void {
    const userSession = sessionStorage.getItem('user');
    if (userSession) {
      const user = JSON.parse(userSession);
      this.userEmail = user.email;
      this.userName = user.name || 'Alan';
    }
  }

  /**
   * Loads statistics from services
   */
  loadStatistics(): void {
    // Order statistics
    const orderStats = this.orderService.getStatistics();
    this.statsCards[0].value = orderStats.totalOrders.toString();
    this.statsCards[1].value = orderStats.inPreparation.toString();
    this.statsCards[3].value = orderStats.inDelivery.toString();

    // Update quick access counts
    this.quickAccessCards[2].count = orderStats.totalOrders;
    this.quickAccessCards[3].count = orderStats.inPreparation;

    // Count review orders
    const reviewOrders = this.orderService.getOrdersByStatus(OrderStatus.IN_REVIEW);
    this.quickAccessCards[4].count = reviewOrders.length;
    this.quickAccessCards[5].count = orderStats.inDelivery;

    // Inventory statistics
    const inventoryStats = this.inventoryService.getStatistics();
    this.quickAccessCards[1].count = inventoryStats.totalItems;

    // Simulated completed today (you can implement real logic later)
    this.statsCards[2].value = '0';
  }

  /**
   * Gets greeting based on time of day
   */
  getGreeting(): string {
    const hour = new Date().getHours();
    if (hour < 12) return 'Buenos días';
    if (hour < 18) return 'Buenas tardes';
    return 'Buenas noches';
  }

  /**
   * Gets current date formatted
   */
  getCurrentDate(): string {
    return new Date().toLocaleDateString('es-ES', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }
}
