import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { AlertState, ModalState } from "../../types/types.ts";

type UiState = {
  modal: ModalState;
  alert: AlertState;
};

const initialState: UiState = {
  modal: {
    isLoading: false,
    showModal: false,
    size: "sm",
    title: "",
    text: "",
    confirmAction: null
  },
  alert: {
    showAlert: false,
    textAndTitleAlert: {
      title: "",
      text: "",
    },
  },
};

const uiSlice = createSlice({
  name: "ui",
  initialState,
  reducers: {
    openModal: (
      state,
      action: PayloadAction<Omit<ModalState, "showModal" | "isLoading">>,
    ) => {
      state.modal = {
        ...action.payload,
        showModal: true,
        isLoading: false,
      };
    },
    closeModal: (state) => {
      state.modal.showModal = false;
    },
    changeStatusIsLoading: (state, action: PayloadAction<boolean>) => {
      state.modal.isLoading = action.payload;
    },
    openAlert: (
      state,
      action: PayloadAction<AlertState["textAndTitleAlert"]>,
    ) => {
      state.alert.textAndTitleAlert = action.payload;
      state.alert.showAlert = true;
    },
    closeAlert: (state) => {
      state.alert.showAlert = false;
      state.alert.textAndTitleAlert = { title: "", text: "" };
    },
  },
});
export const {
  openModal,
  closeModal,
  changeStatusIsLoading,
  openAlert,
  closeAlert,
} = uiSlice.actions;
export default uiSlice.reducer;
