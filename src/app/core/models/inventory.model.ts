/**
 * Inventory item interface
 */
export interface InventoryItem {
  id: string;
  name: string;
  code: string;
  description: string;
  quantity: number;
  minStock: number;
  unit: string;
  category: string;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Inventory categories
 */
export enum InventoryCategory {
  ELECTRONICS = 'Electrónica',
  FURNITURE = 'Muebles',
  FOOD = 'Alimentos',
  CLOTHING = 'Ropa',
  TOOLS = 'Herramientas',
  OTHER = 'Otros'
}

/**
 * Unit of measurement
 */
export enum UnitOfMeasurement {
  UNIT = 'Unidad',
  KG = 'Kilogramos',
  LITER = 'Litros',
  METER = 'Metros',
  BOX = 'Caja',
  PACK = 'Paquete'
}
