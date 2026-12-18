import axios from "axios";
import type { AppDispatch } from "../store/store";
import { openAlert } from "../store/slices/ui-slice";

export function convertNumToLocale(num: number) {
  return num.toLocaleString("en-US");
}

export const formatNumber = (value: number) =>
  new Intl.NumberFormat("en-US").format(value);

export const formatUnits = (value: number) =>
  `${formatNumber(value)} ${value === 1 ? "unit" : "units"}`;

export const capitalizeFirst = (str: string): string => {
  if (!str) return "";
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
};

export const delay = (ms: number) =>
  new Promise((resolve) => setTimeout(resolve, ms));

export const convertDistance = (distance: number): string => {
  switch (distance) {
    case 0:
      return "Near";
    case 1:
      return "Medium";
    case 2:
      return "Far";
    default:
      throw new Error("Unknown distance");
  }
};

export const axiosErrorHandler = (
  error: unknown,
  errorCode: string,
  dispatch: AppDispatch,
  text: string,
  title: string,
) => {
  if (axios.isAxiosError<string>(error) && error.response?.data === errorCode) {
    dispatch(openAlert({ text, title }));
  }
};
