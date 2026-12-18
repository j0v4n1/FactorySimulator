import {
  createAsyncThunk,
  createSlice,
  type PayloadAction,
} from "@reduxjs/toolkit";
import {
  ConstructionCategory,
  type CorporationData,
  type EnergyStation,
  type Facility,
  type FacilitySettingsUpdate,
  FacilityStatus,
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

export const saveFacilitySettings = createAsyncThunk(
  "corporation/saveFacilitySettings",
  async ({ id, equipmentCount, employees }: FacilitySettingsUpdate) => {
    const url = `/api/corporation/facilities/${id}`;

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
  facilities: Facility[];
  energyStations: EnergyStation[];
  status: CorporationStatus;
};

const initialState: CorporationState = {
  balance: 0,
  warehouses: [],
  facilities: [],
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

        const facilities = action.payload.facilities;

        state.facilities = [];
        state.energyStations = [];

        facilities.forEach((e) => {
          if (e.category === ConstructionCategory.Energy) {
            state.energyStations.push(e);
          } else {
            state.facilities.push(e);
          }
        });

        state.warehouses = [];

        state.warehouses = action.payload.warehouses;
      },
    );

    builder.addCase(fetchCorporationData.rejected, (state) => {
      state.status = "failed";
    });

    builder.addCase(saveFacilitySettings.fulfilled, (state, { payload }) => {
      const facility =
        state.facilities.find((item) => item.id === payload.id) ??
        state.energyStations.find((item) => item.id === payload.id);

      if (!facility) return;

      if (payload.equipmentCount !== undefined) {
        facility.equipmentCount = payload.equipmentCount;
      }

      if (payload.employees !== undefined) {
        facility.employees = payload.employees;
      }
    });
  },

  reducers: {
    updateBalance: (state, action: PayloadAction<number>) => {
      state.balance = action.payload;
    },
    updateFacilityStatus: (
      state,
      action: PayloadAction<{ id: string; status: number }[]>,
    ) => {
      action.payload.map((item) => {
        const facility = state.facilities.find((e) => e.id === item.id);

        const energyStation = state.energyStations.find(
          (e) => e.id === item.id,
        );

        if (facility !== undefined) {
          facility.status = item.status;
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
          item.amount += action.payload.amount;
        }
      }
    },
    addFacility: (state, action: PayloadAction<Facility>) => {
      state.facilities.push(action.payload);
    },
    removeFacility: (state, action: PayloadAction<string>) => {
      const id = action.payload;

      state.facilities = state.facilities.filter((e) => e.id !== id);
      state.energyStations = state.energyStations.filter((e) => e.id !== id);
    },
    addWarehouse: (state, action: PayloadAction<Warehouse>) => {
      state.warehouses.push(action.payload);
    },
    addEnergyStation: (state, action: PayloadAction<Facility>) => {
      state.energyStations.push(action.payload);
    },
    setFacilityConnection: (
      state,
      action: PayloadAction<{
        facilityId: string;
        isConnect: boolean;
        status: FacilityStatus;
        powerSupplyStationId: string | null;
      }>,
    ) => {
      const currentFacility = state.facilities.find(
        (e) => e.id === action.payload.facilityId,
      );
      if (currentFacility === undefined) return;
      currentFacility.isConnect = action.payload.isConnect;
      currentFacility.status = action.payload.status;
      currentFacility.powerSupplyStationId =
        action.payload.powerSupplyStationId;
    },
  },
});
export const {
  updateBalance,
  addFacility,
  addWarehouse,
  addEnergyStation,
  updateFacilityStatus,
  setFacilityConnection,
  updateAllWarehouseStocks,
  removeFacility,
  updateCurrentWarehouseStocks,
} = corporationSlice.actions;
export default corporationSlice.reducer;
