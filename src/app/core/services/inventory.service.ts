import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { InventoryItem } from '../models/inventory.model';

/**
 * Service to manage inventory in client memory
 * Provides CRUD operations for inventory management
 */
@Injectable({
  providedIn: 'root'
})
export class InventoryService {
  private items: InventoryItem[] = [];
  private itemsSubject = new BehaviorSubject<InventoryItem[]>([]);
  public items$ = this.itemsSubject.asObservable();

  constructor() {
    this.initializeInventory();
  }

  /**
   * Initializes inventory with sample data
   */
  private initializeInventory(): void {
    this.items = [
      {
        id: this.generateId(),
        name: 'Laptop Dell XPS 15',
        code: 'ELEC-001',
        description: 'Laptop de alto rendimiento para trabajo',
        quantity: 15,
        minStock: 5,
        unit: 'Unidad',
        category: 'Electrónica',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: this.generateId(),
        name: 'Silla Ergonómica',
        code: 'MUEBL-001',
        description: 'Silla de oficina con soporte lumbar',
        quantity: 8,
        minStock: 3,
        unit: 'Unidad',
        category: 'Muebles',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: this.generateId(),
        name: 'Papel Bond A4',
        code: 'OFIC-001',
        description: 'Resma de papel bond tamaño carta',
        quantity: 50,
        minStock: 20,
        unit: 'Paquete',
        category: 'Otros',
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ];
    this.itemsSubject.next(this.items);
  }

  /**
   * Gets all inventory items
   * @returns Observable of inventory items array
   */
  getItems(): Observable<InventoryItem[]> {
    return this.items$;
  }

  /**
   * Gets an inventory item by ID
   * @param id Item ID
   * @returns Item or undefined
   */
  getItemById(id: string): InventoryItem | undefined {
    return this.items.find(item => item.id === id);
  }

  /**
   * Gets items with low stock (below minimum)
   * @returns Array of items with low stock
   */
  getLowStockItems(): InventoryItem[] {
    return this.items.filter(item => item.quantity <= item.minStock);
  }

  /**
   * Creates a new inventory item
   * @param item Item data without ID and dates
   * @returns Created item
   */
  createItem(item: Omit<InventoryItem, 'id' | 'createdAt' | 'updatedAt'>): InventoryItem {
    const newItem: InventoryItem = {
      ...item,
      id: this.generateId(),
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.items.push(newItem);
    this.itemsSubject.next(this.items);
    return newItem;
  }

  /**
   * Updates an existing inventory item
   * @param id Item ID
   * @param itemData Updated item data
   * @returns Updated item or null if not found
   */
  updateItem(id: string, itemData: Partial<Omit<InventoryItem, 'id' | 'createdAt'>>): InventoryItem | null {
    const index = this.items.findIndex(item => item.id === id);
    if (index !== -1) {
      this.items[index] = { 
        ...this.items[index], 
        ...itemData,
        updatedAt: new Date()
      };
      this.itemsSubject.next(this.items);
      return this.items[index];
    }
    return null;
  }

  /**
   * Updates item quantity
   * @param id Item ID
   * @param quantity New quantity
   * @returns Updated item or null if not found
   */
  updateQuantity(id: string, quantity: number): InventoryItem | null {
    return this.updateItem(id, { quantity });
  }

  /**
   * Deletes an inventory item by ID
   * @param id Item ID
   * @returns true if deleted, false otherwise
   */
  deleteItem(id: string): boolean {
    const index = this.items.findIndex(item => item.id === id);
    if (index !== -1) {
      this.items.splice(index, 1);
      this.itemsSubject.next(this.items);
      return true;
    }
    return false;
  }

  /**
   * Generates a unique ID
   * @returns Unique string ID
   */
  private generateId(): string {
    return `inv_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Gets inventory statistics
   * @returns Statistics object
   */
  getStatistics() {
    const totalItems = this.items.length;
    const totalQuantity = this.items.reduce((sum, item) => sum + item.quantity, 0);
    const lowStockCount = this.getLowStockItems().length;
    const categories = [...new Set(this.items.map(item => item.category))].length;

    return {
      totalItems,
      totalQuantity,
      lowStockCount,
      categories
    };
  }
}
