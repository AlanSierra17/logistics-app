import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';
import { InventoryService } from '../../../../core/services/inventory.service';
import { InventoryItem, InventoryCategory, UnitOfMeasurement } from '../../../../core/models/inventory.model';

/**
 * Inventory management component
 * Handles CRUD operations for inventory items
 */
@Component({
  selector: 'app-inventory',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './inventory.component.html',
  styleUrl: './inventory.component.scss'
})
export class InventoryComponent implements OnInit, OnDestroy {
  items: InventoryItem[] = [];
  showModal: boolean = false;
  isEditMode: boolean = false;
  currentItem: Partial<InventoryItem> = {};
  searchTerm: string = '';
  filterCategory: string = 'all';
  
  private destroy$ = new Subject<void>();

  // Available categories and units
  categories = Object.values(InventoryCategory);
  units = Object.values(UnitOfMeasurement);

  // Form model
  itemForm = {
    name: '',
    code: '',
    description: '',
    quantity: 0,
    minStock: 0,
    unit: 'Unidad',
    category: 'Otros'
  };

  // Statistics
  stats = {
    totalItems: 0,
    totalQuantity: 0,
    lowStockCount: 0,
    categories: 0
  };

  constructor(private inventoryService: InventoryService) {}

  ngOnInit(): void {
    this.loadItems();
    this.loadStatistics();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  /**
   * Loads all inventory items
   */
  loadItems(): void {
    this.inventoryService.getItems()
      .pipe(takeUntil(this.destroy$))
      .subscribe(items => {
        this.items = items;
        this.loadStatistics();
      });
  }

  /**
   * Loads inventory statistics
   */
  loadStatistics(): void {
    this.stats = this.inventoryService.getStatistics();
  }

  /**
   * Gets filtered items based on search and category
   */
  get filteredItems(): InventoryItem[] {
    let filtered = this.items;

    // Filter by category
    if (this.filterCategory !== 'all') {
      filtered = filtered.filter(item => item.category === this.filterCategory);
    }

    // Filter by search term
    if (this.searchTerm) {
      const term = this.searchTerm.toLowerCase();
      filtered = filtered.filter(item =>
        item.name.toLowerCase().includes(term) ||
        item.code.toLowerCase().includes(term) ||
        item.description.toLowerCase().includes(term)
      );
    }

    return filtered;
  }

  /**
   * Opens modal to create a new item
   */
  openCreateModal(): void {
    this.isEditMode = false;
    this.resetForm();
    this.showModal = true;
  }

  /**
   * Opens modal to edit an existing item
   * @param item Item to edit
   */
  openEditModal(item: InventoryItem): void {
    this.isEditMode = true;
    this.currentItem = { ...item };
    this.itemForm = {
      name: item.name,
      code: item.code,
      description: item.description,
      quantity: item.quantity,
      minStock: item.minStock,
      unit: item.unit,
      category: item.category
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
   * Saves item (create or update)
   */
  saveItem(): void {
    if (this.isFormValid()) {
      if (this.isEditMode && this.currentItem.id) {
        this.inventoryService.updateItem(this.currentItem.id, this.itemForm);
      } else {
        this.inventoryService.createItem(this.itemForm);
      }
      this.closeModal();
    }
  }

  /**
   * Deletes an item with confirmation
   * @param item Item to delete
   */
  deleteItem(item: InventoryItem): void {
    if (confirm(`¿Estás seguro de eliminar el producto "${item.name}"?`)) {
      this.inventoryService.deleteItem(item.id);
    }
  }

  /**
   * Checks if item has low stock
   * @param item Inventory item
   * @returns true if stock is low
   */
  isLowStock(item: InventoryItem): boolean {
    return item.quantity <= item.minStock;
  }

  /**
   * Gets stock status class
   * @param item Inventory item
   * @returns CSS class name
   */
  getStockStatusClass(item: InventoryItem): string {
    if (item.quantity === 0) return 'out-of-stock';
    if (item.quantity <= item.minStock) return 'low-stock';
    return 'in-stock';
  }

  /**
   * Gets stock status text
   * @param item Inventory item
   * @returns Status text
   */
  getStockStatusText(item: InventoryItem): string {
    if (item.quantity === 0) return 'Sin Stock';
    if (item.quantity <= item.minStock) return 'Stock Bajo';
    return 'Stock Normal';
  }

  /**
   * Validates form fields
   * @returns true if form is valid
   */
  isFormValid(): boolean {
    return !!(
      this.itemForm.name.trim() && 
      this.itemForm.code.trim() && 
      this.itemForm.description.trim() &&
      this.itemForm.quantity >= 0 &&
      this.itemForm.minStock >= 0
    );
  }

  /**
   * Resets form to initial state
   */
  private resetForm(): void {
    this.itemForm = {
      name: '',
      code: '',
      description: '',
      quantity: 0,
      minStock: 0,
      unit: 'Unidad',
      category: 'Otros'
    };
    this.currentItem = {};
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
