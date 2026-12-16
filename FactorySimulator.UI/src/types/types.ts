export enum NodeType {
  Enterprise,
  Warehouse,
}

export enum EnterpriseStatus {
  UnderConstruction,
  Operational,
  Paused,
  NoResources,
  AwaitingPowerConnection,
  NoWarehouseSpace,
  NoRoutes,
  NoPower,
}

export enum ConstructionCategory {
  Extraction,
  Production,
  Energy,
  Melting,
}

export enum Distance {
  Near,
  Medium,
  Far,
}

export enum WarehouseSize {
  Small,
  Medium,
  Large,
}

export enum WarehouseTypeEnum {
  Rent,
  Owned,
}

export type Enterprise = {
  id: string;
  name: string;
  totalConstructionCost: number;
  category: ConstructionCategory;
  status: EnterpriseStatus;
  construction: Construction;
  powerSupplyStationId: string | null;
  isConnect: boolean;
  equipmentCount: number;
  employees: number;
  recipe: Recipe;
  equipment: Equipment;
  depositId: string | null;
  ConnectedEnterpriseIds: string[];
};

export type EnergyStation = Enterprise;

export type Resource = {
  id: string;
  name: string;
  imageKey: string;
  description: string;
  basePrice: number;
};

type RecipeResourceInput = {
  resource: Resource;
  amount: number;
};

export type Recipe = {
  id: string;
  name: string;
  inputs: RecipeResourceInput[];
  outputResource: Resource;
};

export type Construction = {
  id: string;
  name: string;
  description: string;
  category: ConstructionCategory;
  cost: number;
  imageKey: string;
  allowedEquipment: {
    equipment: Equipment;
    minCount: number;
    maxCount: number;
  };
  minEmployees: number;
  maxEmployees: number;
  allowedRecipes: Recipe[];
};

export type CorporationData = {
  balance: number;
  enterprises: Enterprise[];
  warehouses: Warehouse[];
};

interface BaseWarehouseType {
  id: string;
  name: string;
  size: WarehouseSize;
  benefit: string;
  distance: Distance;
  capacity: number;
}

export interface RentWarehouseType extends BaseWarehouseType {
  type: WarehouseTypeEnum.Rent;
  rentPrice: number;
  buildPrice: null;
}

export interface OwnedWarehouseType extends BaseWarehouseType {
  type: WarehouseTypeEnum.Owned;
  rentPrice: null;
  buildPrice: number;
}

export type WarehouseType = RentWarehouseType | OwnedWarehouseType;

export type Item = {
  resource: Resource;
  amount: number;
};

export interface BaseWarehouse {
  id: string;
  name: string;
  size: WarehouseSize;
  enterpriseId: string | null;
  code: string;
  distance: Distance;
  capacity: number;
  items: Item[];
}

export interface RentWarehouse extends BaseWarehouse {
  type: WarehouseTypeEnum.Rent;
  rentPrice: number;
  buildPrice: null;
}

export interface OwnedWarehouse extends BaseWarehouse {
  type: WarehouseTypeEnum.Owned;
  rentPrice: null;
  buildPrice: number;
}

export type Warehouse = RentWarehouse | OwnedWarehouse;

export type Equipment = {
  id: string;
  name: string;
  description: string;
  powerConsumption: number;
  unitCost: number;
  productionPerSecond: number;
  reducedProductionPerSecond: number;
};

export type ModalState = {
  isLoading: boolean;
  show: boolean;
  size?: "sm" | "lg" | "xl";
  title: string;
};

export type Deposit = {
  id: string;
  name: string;
  description: string;
  resource: Resource;
  totalReserves: number;
  remainingReserves: number;
  distance: Distance;
  rentPrice: number;
  purchasePrice: number;
  isOwned: boolean;
  isLeased: boolean;
  enterpriseId: string | null;
};

export type GameData = {
  constructions: Construction[];
  recipes: Recipe[];
  warehouses: WarehouseType[];
  deposits: Deposit[];
  resources: Resource[];
  equipments: Equipment[];
  isStarted: boolean;
};

export type LogisticsRoute = {
  id: string;
  sourceId: string;
  sourceType: NodeType;
  targetId: string;
  targetType: NodeType;
  resourceIds: string[];
};

export type LogisticsNodePosition = {
  nodeId: string;
  nodeType: NodeType;
  x: number;
  y: number;
};

export type EnterpriseSettingsUpdate = {
  id: string;
  equipmentCount?: number;
  employees?: number;
};

export const statusLabel: Record<EnterpriseStatus, string> = {
  0: "Строится",
  1: "Работает",
  2: "Остановлено",
  3: "Нет ресурсов",
  4: "Ожидает подключения",
  5: "Нет места на складе",
  6: "Нет маршрутов",
  7: "Нет электричества",
};

export const statusBadge: Record<EnterpriseStatus, string> = {
  0: "info",
  1: "success",
  2: "warning",
  3: "danger",
  4: "warning",
  5: "danger",
  6: "warning",
  7: "warning",
};

export type WarehousePost = {
  id: string;
  warehouseTypeCode: string;
  enterpriseId: string | null;
  rentPrice: number | null;
  warehousePrice: number | null;
  capacity: number;
  name: string;
  distance: string;
};

export interface ConstructionLocationState {
  tabId?: string;
}
