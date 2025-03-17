import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { ICartObject, IItemDetail } from '@utilis/interfaces/menu.interface';

interface OrderState {
  cart: Array<ICartObject>;
  cartMap: Record<string, IItemDetail>;
  cartLoading: boolean;
  cartProcessing: boolean;
  cartUpdateProcessing: boolean;
  orderType: 'pickup' | 'delivery';
}

const initialState: OrderState = {
  cart: [],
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
    orderConfiguration: (state, action: PayloadAction<Partial<OrderState>>) => {
      return { ...state, ...action.payload };
    },
    setOrderType: (state, action: PayloadAction<'pickup' | 'delivery'>) => {
      state.orderType = action.payload;
    },
  },
});

export const { orderConfiguration, setOrderType } = orderSlice.actions;
export default orderSlice; 