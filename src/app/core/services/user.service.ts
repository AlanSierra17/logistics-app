import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export interface User {
  id: string;
  name: string;
  email: string;
  position: string;
  createdAt: Date;
}

/**
 * Service to manage users in client memory
 * Provides CRUD operations for user management
 */
@Injectable({
  providedIn: 'root'
})
export class UserService {
  private users: User[] = [];
  private usersSubject = new BehaviorSubject<User[]>([]);
  public users$ = this.usersSubject.asObservable();

  constructor() {
    this.initializeUsers();
  }

  /**
   * Initializes users with the logged-in user
   */
  private initializeUsers(): void {
    const userSession = sessionStorage.getItem('user');
    if (userSession) {
      const loggedUser = JSON.parse(userSession);
      this.users = [
        {
          id: this.generateId(),
          name: 'Alan Sierra',
          email: loggedUser.email,
          position: 'Administrador',
          createdAt: new Date()
        }
      ];
      this.usersSubject.next(this.users);
    }
  }

  /**
   * Gets all users
   * @returns Observable of users array
   */
  getUsers(): Observable<User[]> {
    return this.users$;
  }

  /**
   * Gets a user by ID
   * @param id User ID
   * @returns User or undefined
   */
  getUserById(id: string): User | undefined {
    return this.users.find(user => user.id === id);
  }

  /**
   * Creates a new user
   * @param user User data without ID
   * @returns Created user
   */
  createUser(user: Omit<User, 'id' | 'createdAt'>): User {
    const newUser: User = {
      ...user,
      id: this.generateId(),
      createdAt: new Date()
    };
    this.users.push(newUser);
    this.usersSubject.next(this.users);
    return newUser;
  }

  /**
   * Updates an existing user
   * @param id User ID
   * @param userData Updated user data
   * @returns Updated user or null if not found
   */
  updateUser(id: string, userData: Partial<Omit<User, 'id' | 'createdAt'>>): User | null {
    const index = this.users.findIndex(user => user.id === id);
    if (index !== -1) {
      this.users[index] = { ...this.users[index], ...userData };
      this.usersSubject.next(this.users);
      return this.users[index];
    }
    return null;
  }

  /**
   * Deletes a user by ID
   * @param id User ID
   * @returns true if deleted, false otherwise
   */
  deleteUser(id: string): boolean {
    const index = this.users.findIndex(user => user.id === id);
    if (index !== -1) {
      this.users.splice(index, 1);
      this.usersSubject.next(this.users);
      return true;
    }
    return false;
  }

  /**
   * Generates a unique ID
   * @returns Unique string ID
   */
  private generateId(): string {
    return `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}
