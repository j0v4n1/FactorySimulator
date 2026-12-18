import { configureStore } from "@reduxjs/toolkit";
import logisticsSlice from "./slices/logistics-slice.ts";
import corporationSlice from "./slices/corporation-slice.ts";
import gameSlice from "./slices/game-slice.ts";
import uiSlice from "./slices/ui-slice.ts";
import autoSellOrdersSlice from "./slices/auto-sell-orders-slice.ts";

export const store = configureStore({
  reducer: {
    uiSlice,
    corporationSlice,
    gameSlice,
    logisticsSlice,
    autoSellOrdersSlice,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
