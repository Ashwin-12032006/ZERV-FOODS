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
  orderType: "delivery",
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
        branchId: string | null;
        branchName: string | null;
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
    reorderCartItems: (state, action: PayloadAction<any[]>) => {
      // Update cart items with the new order
      if (state.cart && state.cart.items) {
        state.cart.items = action.payload;
        // Rebuild cartMap with the new order
        const newCartMap: Record<string, Product> = {};
        action.payload.forEach((item: any) => {
          const hashMapKey = item.productId;
          if (newCartMap[hashMapKey]) {
            (newCartMap[hashMapKey] as any).quantity += item.quantity;
          } else {
            newCartMap[hashMapKey] = Object.assign({}, item);
          }
          newCartMap[item?.cartItemId] = Object.assign({}, item);
        });
        state.cartMap = newCartMap;
      }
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
  reorderCartItems,
  resetOrder,
  setCouponApplying,
  setRemovingCoupon,
} = orderSlice.actions;
export default orderSlice;