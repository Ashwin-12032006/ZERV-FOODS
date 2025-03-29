import { Product } from '@/services/menu.service';
import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface OrderState {
  cart: any;
  cartMap: Record<string, Product>;
  cartLoading: boolean;
  cartProcessing: boolean;
  cartUpdateProcessing: boolean;
  orderType: 'pickup' | 'delivery';
  selectedOrder: { 
    date: string | null; 
    time: { open: string | null; closed: string | null } | null;
  };
}

const initialState: OrderState = {
  cart: {},
  cartMap: {},
  cartLoading: false,
  cartProcessing: false,
  cartUpdateProcessing: false,
  orderType: 'pickup',
  selectedOrder: { 
    date: null, 
    time: { open: null, closed: null }
  },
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
    clearCart: (state) => {
      state.cart = {};
      state.cartMap = {};
    },
    resetOrder: () => initialState,
  },
});

export const {
  orderConfiguration,
  setOrderType,
  setSelectedOrder,
  clearCart,
  resetOrder,
} = orderSlice.actions;
export default orderSlice; 