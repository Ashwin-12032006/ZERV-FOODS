import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface ItemDetailsModalState {
  isOpen: boolean;
  productId: string | null;
  branchId: string | null;
}

interface ModalState {
  itemDetailsModal: ItemDetailsModalState;
}

const initialState: ModalState = {
  itemDetailsModal: {
    isOpen: false,
    productId: null,
    branchId: null,
  },
};

const modalSlice = createSlice({
  name: 'modal',
  initialState,
  reducers: {
    openItemDetailsModal: (state, action: PayloadAction<{ productId: string; branchId: string }>) => {
      state.itemDetailsModal.isOpen = true;
      state.itemDetailsModal.productId = action.payload.productId;
      state.itemDetailsModal.branchId = action.payload.branchId;
    },
    closeItemDetailsModal: (state) => {
      state.itemDetailsModal.isOpen = false;
      state.itemDetailsModal.productId = null;
      state.itemDetailsModal.branchId = null;
    },
  },
});

export const { openItemDetailsModal, closeItemDetailsModal } = modalSlice.actions;
export default modalSlice.reducer; 