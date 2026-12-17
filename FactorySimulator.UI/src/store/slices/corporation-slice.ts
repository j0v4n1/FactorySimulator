import {
  createAsyncThunk,
  createSlice,
  type PayloadAction,
} from "@reduxjs/toolkit";
import {
  ConstructionCategory,
  type CorporationData,
  type EnergyStation,
  type Enterprise,
  type EnterpriseSettingsUpdate,
  EnterpriseStatus,
  type Item,
  type Resource,
  type Warehouse,
} from "../../types/types.ts";
import api from "../../utils/api.ts";
import type { AxiosResponse } from "axios";

export const fetchCorporationData = createAsyncThunk(
  "corporation/fetchCorporationData",
  async () => {
    const response: AxiosResponse<CorporationData> = await api.get(
      "http://localhost:5188/api/corporation",
    );
    return response.data;
  },
);

export const saveEnterpriseSettings = createAsyncThunk(
  "corporation/saveEnterpriseSettings",
  async ({ id, equipmentCount, employees }: EnterpriseSettingsUpdate) => {
    const url = `/api/corporation/enterprises/${id}`;

    if (equipmentCount !== undefined) {
      await api.patch(`${url}/equipment`, { equipmentCount });
      return { id, equipmentCount };
    }

    await api.patch(`${url}/employees`, { employees });
    return { id, employees };
  },
);

type CorporationStatus = "idle" | "loading" | "succeeded" | "failed";

type CorporationState = {
  balance: number;
  warehouses: Warehouse[];
  enterprises: Enterprise[];
  energyStations: EnergyStation[];
  status: CorporationStatus;
};

const initialState: CorporationState = {
  balance: 0,
  warehouses: [],
  enterprises: [],
  energyStations: [],
  status: "idle",
};

const corporationSlice = createSlice({
  name: "corporation",
  initialState,
  extraReducers: (builder) => {
    builder.addCase(fetchCorporationData.pending, (state) => {
      state.status = "loading";
    });

    builder.addCase(
      fetchCorporationData.fulfilled,
      (state, action: PayloadAction<CorporationData>) => {
        state.status = "succeeded";

        state.balance = action.payload.balance;

        const enterprises = action.payload.enterprises;

        state.enterprises = [];
        state.energyStations = [];

        enterprises.forEach((e) => {
          if (e.category === ConstructionCategory.Energy) {
            state.energyStations.push(e);
          } else {
            state.enterprises.push(e);
          }
        });

        state.warehouses = [];

        state.warehouses = action.payload.warehouses;
      },
    );

    builder.addCase(fetchCorporationData.rejected, (state) => {
      state.status = "failed";
    });

    builder.addCase(saveEnterpriseSettings.fulfilled, (state, { payload }) => {
      const enterprise =
        state.enterprises.find((item) => item.id === payload.id) ??
        state.energyStations.find((item) => item.id === payload.id);

      if (!enterprise) return;

      if (payload.equipmentCount !== undefined) {
        enterprise.equipmentCount = payload.equipmentCount;
      }

      if (payload.employees !== undefined) {
        enterprise.employees = payload.employees;
      }
    });
  },

  reducers: {
    updateBalance: (state, action: PayloadAction<number>) => {
      state.balance = action.payload;
    },
    updateEnterpriseStatus: (
      state,
      action: PayloadAction<{ id: string; status: number }[]>,
    ) => {
      action.payload.map((item) => {
        const enterprise = state.enterprises.find((e) => e.id === item.id);

        const energyStation = state.energyStations.find(
          (e) => e.id === item.id,
        );

        if (enterprise !== undefined) {
          enterprise.status = item.status;
          return;
        }

        if (energyStation !== undefined) {
          energyStation.status = item.status;
          return;
        }
      });
    },
    updateAllWarehouseStocks: (
      state,
      action: PayloadAction<{ id: string; items: Item[] }[]>,
    ) => {
      action.payload.map((i) => {
        const warehouse = state.warehouses.find(
          (warehouse) => warehouse.id === i.id,
        );
        if (warehouse !== undefined) {
          warehouse.items = i.items;
          return;
        }
      });
    },
    updateCurrentWarehouseStocks: (
      state,
      action: PayloadAction<{
        warehouseId: string;
        resource: Resource;
        amount: number;
      }>,
    ) => {
      const warehouse = state.warehouses.find(
        (warehouse) => warehouse.id === action.payload.warehouseId,
      );
      if (warehouse !== undefined) {
        const item = warehouse.items.find(
          (i) => i.resource.id === action.payload.resource.id,
        );
        if (item === undefined) {
          warehouse.items.push({
            resource: action.payload.resource,
            amount: action.payload.amount,
          });
        } else {
          item.amount = action.payload.amount;
        }
      }
    },
    addEnterprise: (state, action: PayloadAction<Enterprise>) => {
      state.enterprises.push(action.payload);
    },
    removeEnterprise: (state, action: PayloadAction<string>) => {
      const id = action.payload;

      state.enterprises = state.enterprises.filter((e) => e.id !== id);
      state.energyStations = state.energyStations.filter((e) => e.id !== id);
    },
    addWarehouse: (state, action: PayloadAction<Warehouse>) => {
      state.warehouses.push(action.payload);
    },
    addEnergyStation: (state, action: PayloadAction<Enterprise>) => {
      state.energyStations.push(action.payload);
    },
    setEnterpriseConnection: (
      state,
      action: PayloadAction<{
        enterpriseId: string;
        isConnect: boolean;
        status: EnterpriseStatus;
        powerSupplyStationId: string | null;
      }>,
    ) => {
      const currentEnterprise = state.enterprises.find(
        (e) => e.id === action.payload.enterpriseId,
      );
      if (currentEnterprise === undefined) return;
      currentEnterprise.isConnect = action.payload.isConnect;
      currentEnterprise.status = action.payload.status;
      currentEnterprise.powerSupplyStationId =
        action.payload.powerSupplyStationId;
    },
  },
});
export const {
  updateBalance,
  addEnterprise,
  addWarehouse,
  addEnergyStation,
  updateEnterpriseStatus,
  setEnterpriseConnection,
  updateAllWarehouseStocks,
  removeEnterprise,
  updateCurrentWarehouseStocks,
} = corporationSlice.actions;
export default corporationSlice.reducer;
