import { Product } from '@/services/menu.service';
import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface OrderState {
  cart: any;
  cartMap: Record<string, Product>;
  cartLoading: boolean;
  cartProcessing: boolean;
  cartUpdateProcessing: boolean;
  orderType: 'pickup' | 'delivery';
}

const initialState: OrderState = {
  cart: {},
  cartMap: {},
  cartLoading: false,
  cartProcessing: false,
  cartUpdateProcessing: false,
  orderType: 'pickup',
};

const orderSlice = createSlice({
  name: 'order',
  initialState,
  reducers: {
    orderConfiguration: (state, action) => {
      return { ...state, ...action.payload };
    },
    setOrderType: (state, action: PayloadAction<'pickup' | 'delivery'>) => {
      state.orderType = action.payload;
    },
  },
});

export const { orderConfiguration, setOrderType } = orderSlice.actions;
export default orderSlice; 