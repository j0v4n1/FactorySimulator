import {
  createAsyncThunk,
  createSlice,
  type PayloadAction,
} from "@reduxjs/toolkit";
import type {
  Construction,
  Deposit,
  Equipment,
  GameData,
  Recipe,
  Resource,
  WarehouseType,
} from "../../types/types.ts";
import api from "../../utils/api.ts";
import axios, { type AxiosResponse } from "axios";
import { removeEnterprise } from "./corporation-slice.ts";

export const fetchGameData = createAsyncThunk(
  "game/fetchGameData",
  async () => {
    const response: AxiosResponse<GameData> = await api.get(
      "http://localhost:5188/api/game",
    );
    console.log(response.data);
    return response.data;
  },
);

export const fetchConstructions = createAsyncThunk<Construction[]>(
  "game/fetchConstructions",
  async () => {
    await new Promise((resolve) => setTimeout(resolve, 1500));
    const response = await axios.get<Construction[]>(
      "http://localhost:5188/api/constructions",
    );
    return response.data;
  },
);

type GameStatus = "idle" | "loading" | "succeeded" | "failed";

type GameState = {
  constructions: Construction[];
  recipes: Recipe[];
  warehouses: WarehouseType[];
  deposits: Deposit[];
  resources: Resource[];
  equipments: Equipment[];
  status: GameStatus;
  isGameStarted: boolean;
};

const initialState: GameState = {
  constructions: [],
  recipes: [],
  warehouses: [],
  deposits: [],
  resources: [],
  equipments: [],
  status: "idle",
  isGameStarted: false,
};

const gameSlice = createSlice({
  name: "game",
  initialState,
  extraReducers: (builder) => {
    builder.addCase(fetchGameData.pending, (state) => {
      state.status = "loading";
    });

    builder.addCase(
      fetchGameData.fulfilled,
      (state, action: PayloadAction<GameData>) => {
        state.status = "succeeded";
        state.recipes = action.payload.recipes;
        state.warehouses = action.payload.warehouses;
        state.deposits = action.payload.deposits;
        state.resources = action.payload.resources;
        state.equipments = action.payload.equipments;
        state.isGameStarted = action.payload.isGameStarted;
      },
    );

    builder.addCase(fetchGameData.rejected, (state) => {
      state.status = "failed";
    });

    builder.addCase(fetchConstructions.fulfilled, (state, action) => {
      state.constructions = action.payload;
    });

    builder.addCase(removeEnterprise, (state, action) => {
      const deposit = state.deposits.find(
        (d) => d.enterpriseId === action.payload,
      );

      if (deposit !== undefined) {
        deposit.enterpriseId = null;
      }
    });
  },

  reducers: {
    updateDepositStatus: (
      state,
      action: PayloadAction<{
        id: string;
        field: "isOwned" | "isLeased";
        value: boolean;
      }>,
    ) => {
      const deposit = state.deposits.find((d) => d.id === action.payload.id);
      if (!deposit) return;
      if (action.payload.field === "isLeased") {
        deposit.isLeased = action.payload.value;
      }
      if (action.payload.field === "isOwned") {
        deposit.isOwned = action.payload.value;
      }
    },

    addDepositEnterpriseId: (
      state,
      action: PayloadAction<{ depositId: string; enterpriseId: string }>,
    ) => {
      const deposit = state.deposits.find(
        (d) => d.id === action.payload.depositId,
      );
      if (deposit) {
        deposit.enterpriseId = action.payload.enterpriseId;
      }
    },
    updateDepositRemainingReserves: (
      state,
      action: PayloadAction<{ id: string; remainingReserves: number }[]>,
    ) => {
      action.payload.map((i) => {
        const deposit = state.deposits.find((d) => d.id === i.id);
        if (deposit !== undefined) {
          deposit.remainingReserves = i.remainingReserves;
          return;
        }
      });
    },
    startGameAction: (state, action: PayloadAction<{ isStarted: boolean }>) => {
      state.isGameStarted = action.payload.isStarted;
    },
  },
});
export const {
  updateDepositStatus,
  addDepositEnterpriseId,
  updateDepositRemainingReserves,
  startGameAction,
} = gameSlice.actions;
export default gameSlice.reducer;
