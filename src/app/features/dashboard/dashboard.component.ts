import { Component, OnInit } from '@angular/core';
import { Router, RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';

/**
 * Main dashboard component
 * Displays navigation menu and routed content
 */
@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'
})
export class DashboardComponent implements OnInit {
  userEmail: string = '';
  isSidebarCollapsed: boolean = false;

  menuItems = [
    { path: '/dashboard/users', icon: '👥', label: 'Usuarios' },
    { path: '/dashboard/inventory', icon: '📦', label: 'Inventario' },
    { path: '/dashboard/orders', icon: '📋', label: 'Pedidos' },
    { path: '/dashboard/preparation', icon: '📝', label: 'Alistamiento' },
    { path: '/dashboard/review', icon: '✓', label: 'Revisión' },
    { path: '/dashboard/delivery', icon: '🚚', label: 'Entrega' }
  ];

  constructor(private router: Router) { }

  ngOnInit(): void {
    // Check if user is logged in
    const userSession = sessionStorage.getItem('user');
    if (userSession) {
      const user = JSON.parse(userSession);
      this.userEmail = user.email;
    } else {
      // Redirect to login if not authenticated
      this.router.navigate(['/auth/login']);
    }
  }

  /**
   * Handles user logout
   */
  onLogout(): void {
    sessionStorage.removeItem('user');
    this.router.navigate(['/auth/login']);
  }

  /**
   * Toggles sidebar collapsed state
   */
  toggleSidebar(): void {
    this.isSidebarCollapsed = !this.isSidebarCollapsed;
  }
}
