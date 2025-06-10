import { Product } from '@/services/menu.service';
import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface OrderState {
  cart: any;
  cartMap: Record<string, Product>;
  cartLoading: boolean;
  cartProcessing: boolean;
  cartUpdateProcessing: boolean;
  orderType: "pickup" | "delivery";
  selectedOrder: {
    date: string | null;
    time: { open: string | null; closed: string | null } | null;
  };
  selectedBranchData: {
    branchId: string | null;
    branchName: string | null;
  };
  couponApplying: boolean;
  removingCoupon: boolean;
}

const initialState: OrderState = {
  cart: {},
  cartMap: {},
  cartLoading: false,
  cartProcessing: false,
  cartUpdateProcessing: false,
  orderType: "pickup",
  selectedOrder: {
    date: null,
    time: { open: null, closed: null },
  },
  selectedBranchData: {
    branchId: null,
    branchName: null,
  },
  couponApplying: false,
  removingCoupon: false,
};

const orderSlice = createSlice({
  name: "order",
  initialState,
  reducers: {
    orderConfiguration: (state, action) => {
      return { ...state, ...action.payload };
    },
    setOrderType: (state, action: PayloadAction<"pickup" | "delivery">) => {
      state.orderType = action.payload;
    },
    setSelectedOrder: (
      state,
      action: PayloadAction<{
        date: string;
        time: { open: string; closed: string };
      }>
    ) => {
      state.selectedOrder = {
        date: action.payload.date || null,
        time: {
          open: action.payload.time.open || null,
          closed: action.payload.time.closed || null,
        },
      };
    },
    setSelectedBranchData: (
      state,
      action: PayloadAction<{
        branchId: string;
        branchName: string;
      }>
    ) => {
      state.selectedBranchData = {
        branchId: action.payload.branchId,
        branchName: action.payload.branchName,
      };
    },
    clearCart: (state) => {
      state.cart = {};
      state.cartMap = {};
    },
    resetOrder: () => initialState,
    setCouponApplying: (state, action: PayloadAction<boolean>) => {
      state.couponApplying = action.payload;
    },
    setRemovingCoupon: (state, action: PayloadAction<boolean>) => {
      state.removingCoupon = action.payload;
    },
  },
});

export const {
  orderConfiguration,
  setOrderType,
  setSelectedOrder,
  setSelectedBranchData,
  clearCart,
  resetOrder,
  setCouponApplying,
  setRemovingCoupon,
} = orderSlice.actions;
export default orderSlice;