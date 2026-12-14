import {
  createAsyncThunk,
  createSlice,
  type PayloadAction,
} from "@reduxjs/toolkit";
import api from "../../utils/api.ts";
import type {
  LogisticsNodePosition,
  LogisticsRoute,
} from "../../types/types.ts";

type LogisticsState = {
  routes: LogisticsRoute[];
  positions: LogisticsNodePosition[];
};

const initialState: LogisticsState = {
  routes: [],
  positions: [],
};

export const fetchLogisticsRoutes = createAsyncThunk(
  "logistics/fetchRoutes",
  async () => {
    const { data } = await api.get<{ routes: LogisticsRoute[] }>(
      "/api/logistics/routes",
    );

    return data.routes;
  },
);

export const fetchLogisticsPositions = createAsyncThunk(
  "logistics/fetchPositions",
  async () => {
    const { data } = await api.get<{ positions: LogisticsNodePosition[] }>(
      "/api/logistics/positions",
    );

    return data.positions;
  },
);

const logisticsSlice = createSlice({
  name: "logistics",
  initialState,
  extraReducers: (builder) => {
    builder.addCase(fetchLogisticsRoutes.fulfilled, (state, action) => {
      state.routes = action.payload;
    });
    builder.addCase(fetchLogisticsPositions.fulfilled, (state, action) => {
      state.positions = action.payload;
    });
  },
  reducers: {
    setRoutes: (state, action: PayloadAction<LogisticsRoute[]>) => {
      state.routes = action.payload;
    },
    addRoute: (state, action: PayloadAction<LogisticsRoute>) => {
      state.routes.push(action.payload);
    },
    removeRoute: (state, action: PayloadAction<string>) => {
      state.routes = state.routes.filter((r) => r.id !== action.payload);
    },
    updatePosition: (state, action: PayloadAction<LogisticsNodePosition>) => {
      const position = state.positions.find(
        (p) => p.nodeId == action.payload.nodeId,
      );
      if (position !== undefined) {
        position.x = action.payload.x;
        position.y = action.payload.y;
      } else {
        state.positions.push(action.payload);
      }
    },
  },
});

export const { setRoutes, addRoute, removeRoute, updatePosition } =
  logisticsSlice.actions;
export default logisticsSlice.reducer;
