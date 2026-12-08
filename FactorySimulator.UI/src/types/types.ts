import type { EnterpriseStatus } from "../store/types";

export const statusLabel: Record<EnterpriseStatus, string> = {
  0: "Строится",
  1: "Работает",
  2: "Остановлено",
  3: "Нет ресурсов",
};

export const statusBadge: Record<EnterpriseStatus, string> = {
  0: "info",
  1: "success",
  2: "warning",
  3: "danger",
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
