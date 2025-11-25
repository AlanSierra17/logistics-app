import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';
import { UserService, User } from '../../../../core/services/user.service';

/**
 * Users management component
 * Handles CRUD operations for users
 */
@Component({
  selector: 'app-users',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './users.component.html',
  styleUrl: './users.component.scss'
})
export class UsersComponent implements OnInit, OnDestroy {
  users: User[] = [];
  showModal: boolean = false;
  isEditMode: boolean = false;
  currentUser: Partial<User> = {};
  searchTerm: string = '';
  
  private destroy$ = new Subject<void>();

  // Form model
  userForm = {
    name: '',
    email: '',
    position: ''
  };

  constructor(private userService: UserService) {}

  ngOnInit(): void {
    this.loadUsers();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  /**
   * Loads all users from the service
   */
  loadUsers(): void {
    this.userService.getUsers()
      .pipe(takeUntil(this.destroy$))
      .subscribe(users => {
        this.users = users;
      });
  }

  /**
   * Gets filtered users based on search term
   */
  get filteredUsers(): User[] {
    if (!this.searchTerm) {
      return this.users;
    }
    const term = this.searchTerm.toLowerCase();
    return this.users.filter(user =>
      user.name.toLowerCase().includes(term) ||
      user.email.toLowerCase().includes(term) ||
      user.position.toLowerCase().includes(term)
    );
  }

  /**
   * Opens modal to create a new user
   */
  openCreateModal(): void {
    this.isEditMode = false;
    this.resetForm();
    this.showModal = true;
  }

  /**
   * Opens modal to edit an existing user
   * @param user User to edit
   */
  openEditModal(user: User): void {
    this.isEditMode = true;
    this.currentUser = { ...user };
    this.userForm = {
      name: user.name,
      email: user.email,
      position: user.position
    };
    this.showModal = true;
  }

  /**
   * Closes the modal and resets form
   */
  closeModal(): void {
    this.showModal = false;
    this.resetForm();
  }

  /**
   * Saves user (create or update)
   */
  saveUser(): void {
    if (this.isFormValid()) {
      if (this.isEditMode && this.currentUser.id) {
        this.userService.updateUser(this.currentUser.id, this.userForm);
      } else {
        this.userService.createUser(this.userForm);
      }
      this.closeModal();
    }
  }

  /**
   * Deletes a user with confirmation
   * @param user User to delete
   */
  deleteUser(user: User): void {
    if (confirm(`¿Estás seguro de eliminar al usuario ${user.name}?`)) {
      this.userService.deleteUser(user.id);
    }
  }

  /**
   * Validates form fields
   * @returns true if form is valid
   */
  isFormValid(): boolean {
    return !!(this.userForm.name.trim() && 
              this.userForm.email.trim() && 
              this.userForm.position.trim());
  }

  /**
   * Resets form to initial state
   */
  private resetForm(): void {
    this.userForm = {
      name: '',
      email: '',
      position: ''
    };
    this.currentUser = {};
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
      day: 'numeric'
    });
  }
}
