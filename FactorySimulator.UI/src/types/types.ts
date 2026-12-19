export enum NodeType {
  Facility,
  Warehouse,
}

export enum FacilityStatus {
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

export type Facility = {
  id: string;
  name: string;
  totalConstructionCost: number;
  category: ConstructionCategory;
  status: FacilityStatus;
  construction: Construction;
  powerSupplyStationId: string | null;
  isConnect: boolean;
  equipmentCount: number;
  employees: number;
  recipe: Recipe;
  equipment: Equipment;
  depositId: string | null;
  ConnectedFacilityIds: string[];
};

export type EnergyStation = Facility;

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
  facilities: Facility[];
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
  incoming?: number;
  outgoing?: number;
  resource: Resource;
  amount: number;
};

export interface BaseWarehouse {
  id: string;
  name: string;
  size: WarehouseSize;
  facilityId: string | null;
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
  showModal: boolean;
  size?: "sm" | "lg" | "xl";
  title: string;
  text: string;
  confirmAction?: (() => void | Promise<void>) | null;
};

export type AlertState = {
  showAlert: boolean;
  textAndTitleAlert: {
    text: string;
    title: string;
  };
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
  facilityId: string | null;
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
  isActive?: boolean;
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

export type FacilitySettingsUpdate = {
  id: string;
  equipmentCount?: number;
  employees?: number;
};

export const statusLabel: Record<FacilityStatus, string> = {
  0: "Under construction",
  1: "Running",
  2: "Paused",
  3: "Out of resources",
  4: "Awaiting connection",
  5: "Insufficient storage",
  6: "No routes",
  7: "No power",
};

export const statusBadge: Record<FacilityStatus, string> = {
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
  facilityId: string | null;
  rentPrice: number | null;
  warehousePrice: number | null;
  capacity: number;
  name: string;
  distance: string;
};

export interface ConstructionLocationState {
  tabId?: string;
}
