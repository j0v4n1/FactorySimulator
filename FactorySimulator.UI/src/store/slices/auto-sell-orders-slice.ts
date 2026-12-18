import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { Resource, Warehouse } from "../../types/types";

export type AutoSellOrder = {
  autoSellOrderId: string;
  warehouse: Warehouse;
  resource: Resource;
  amountPerSecond: number;
  isActive: boolean;
};

type AutoSellOrdersState = {
  orders: AutoSellOrder[];
};

const initialState: AutoSellOrdersState = { orders: [] };

const autoSellOrdersSlice = createSlice({
  name: "autoSellOrders",
  initialState,
  reducers: {
    addAutoSellOrder: (state, action: PayloadAction<AutoSellOrder>) => {
      state.orders.push(action.payload);
    },
  },
});

export const { addAutoSellOrder } = autoSellOrdersSlice.actions;
export default autoSellOrdersSlice.reducer;
