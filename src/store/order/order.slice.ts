import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { ICartObject, IItemDetail } from '@utilis/interfaces/menu.interface';

interface OrderState {
  cart: Array<ICartObject>;
  cartMap: Record<string, IItemDetail>;
  cartLoading: boolean;
  cartProcessing: boolean;
  cartUpdateProcessing: boolean;
}

const initialState: OrderState = {
  cart: [],
  cartMap: {},
  cartLoading: false,
  cartProcessing: false,
  cartUpdateProcessing: false,
};

const orderSlice = createSlice({
  name: 'order',
  initialState,
  reducers: {
    orderConfiguration: (state, action: PayloadAction<Partial<OrderState>>) => {
      return { ...state, ...action.payload };
    },
  },
});

export default orderSlice; 