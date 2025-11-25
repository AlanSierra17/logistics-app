import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

/**
 * Forgot password component
 * Handles password recovery request
 */
@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './forgot-password.component.html',
  styleUrl: './forgot-password.component.scss'
})
export class ForgotPasswordComponent {
  email: string = '';
  isSubmitted: boolean = false;

  constructor(private router: Router) {}

  /**
   * Handles password recovery form submission
   */
  onSubmit(): void {
    // TODO: Implement Supabase password recovery in future iterations
    if (this.email) {
      this.isSubmitted = true;
      // Simulate email sent
      setTimeout(() => {
        this.router.navigate(['/auth/login']);
      }, 3000);
    }
  }

  /**
   * Navigates back to login page
   */
  backToLogin(): void {
    this.router.navigate(['/auth/login']);
  }
}
