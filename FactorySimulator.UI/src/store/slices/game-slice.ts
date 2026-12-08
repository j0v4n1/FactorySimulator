import {
  createAsyncThunk,
  createSlice,
  type PayloadAction,
} from "@reduxjs/toolkit";
import type {
  Deposit,
  Equipment,
  GameData,
  Recipe,
  Resource,
  WarehouseType,
} from "../types.ts";
import api from "../../utils/api.ts";
import type { AxiosResponse } from "axios";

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

type GameStatus = "idle" | "loading" | "succeeded" | "failed";

type GameState = {
  recipes: Recipe[];
  warehouses: WarehouseType[];
  deposits: Deposit[];
  resources: Resource[];
  equipments: Equipment[];
  status: GameStatus;
};

const initialState: GameState = {
  recipes: [],
  warehouses: [],
  deposits: [],
  resources: [],
  equipments: [],
  status: "idle",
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
      },
    );

    builder.addCase(fetchGameData.rejected, (state) => {
      state.status = "failed";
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
  },
});
export const { updateDepositStatus, addDepositEnterpriseId } =
  gameSlice.actions;
export default gameSlice.reducer;
