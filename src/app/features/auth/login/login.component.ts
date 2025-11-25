import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

/**
 * Login component for enterprise authentication
 * Handles user credentials input and navigation
 */
@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss'
})
export class LoginComponent {
  email: string = '';
  password: string = '';
  showPassword: boolean = false;
  rememberMe: boolean = false;

  constructor(private router: Router) {}

  /**
   * Handles the login form submission
   * Currently redirects to dashboard without authentication
   */
  onLogin(): void {
    // TODO: Implement Supabase authentication in future iterations
    if (this.email && this.password) {
      // For MVP, store credentials in session storage
      sessionStorage.setItem('user', JSON.stringify({ email: this.email }));
      this.router.navigate(['/dashboard']);
    }
  }

  /**
   * Navigates to forgot password page
   */
  onForgotPassword(): void {
    this.router.navigate(['/auth/forgot-password']);
  }
}
