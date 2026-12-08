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
  type Warehouse,
} from "../types.ts";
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
  },

  reducers: {
    updateBalance: (state, action: PayloadAction<number>) => {
      state.balance = action.payload;
    },
    updateEnterpriseStatus: (
      state,
      action: PayloadAction<{ id: string; status: number }>,
    ) => {
      const enterprise = state.enterprises.find(
        (e) => e.id === action.payload.id,
      );

      const energyStation = state.energyStations.find(
        (e) => e.id === action.payload.id,
      );

      if (enterprise !== undefined) {
        enterprise.status = action.payload.status;
        return;
      }

      if (energyStation !== undefined) {
        energyStation.status = action.payload.status;
        return;
      }
    },
    addEnterprise: (state, action: PayloadAction<Enterprise>) => {
      state.enterprises.push(action.payload);
    },
    addWarehouse: (state, action: PayloadAction<Warehouse>) => {
      state.warehouses.push(action.payload);
    },
    addEnergyStation: (state, action: PayloadAction<Enterprise>) => {
      state.energyStations.push(action.payload);
    },
    setEnterpriseConnection: (
      state,
      action: PayloadAction<{ enterpriseId: string; isConnect: boolean }>,
    ) => {
      const currentEnterprise = state.enterprises.find(
        (e) => e.id === action.payload.enterpriseId,
      );
      if (currentEnterprise === undefined) return;
      currentEnterprise.isConnect = action.payload.isConnect;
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
} = corporationSlice.actions;
export default corporationSlice.reducer;
