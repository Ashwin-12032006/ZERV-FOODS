import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface ItemDetailsModalState {
  isOpen: boolean;
  productId: string | null;
  branchId: string | null;
  existingCartItemId: string | null;
  existingItemIndex: number | null;
  IsAddedFromRewards: boolean;
}

interface ModalState {
  itemDetailsModal: ItemDetailsModalState;
  isOrderNowModalOpen: boolean;
}

const initialState: ModalState = {
  itemDetailsModal: {
    isOpen: false,
    productId: null,
    branchId: null,
    existingCartItemId: null,
    existingItemIndex: null,
    IsAddedFromRewards: false,
  },
  isOrderNowModalOpen: false,
};

const modalSlice = createSlice({
  name: 'modal',
  initialState,
  reducers: {
    openItemDetailsModal: (state, action: PayloadAction<{ productId: string; branchId: string; existingCartItemId?: string; existingItemIndex?: number; IsAddedFromRewards?: boolean }>) => {
      state.itemDetailsModal.isOpen = true;
      state.itemDetailsModal.productId = action.payload.productId;
      state.itemDetailsModal.branchId = action.payload.branchId;
      state.itemDetailsModal.existingCartItemId = action.payload.existingCartItemId ?? null;
      state.itemDetailsModal.existingItemIndex = action.payload.existingItemIndex ?? null;
      state.itemDetailsModal.IsAddedFromRewards = action.payload.IsAddedFromRewards ?? false;
    },
    closeItemDetailsModal: (state) => {
      state.itemDetailsModal.isOpen = false;
      state.itemDetailsModal.productId = null;
      state.itemDetailsModal.branchId = null;
      state.itemDetailsModal.existingCartItemId = null;
      state.itemDetailsModal.existingItemIndex = null;
      state.itemDetailsModal.IsAddedFromRewards = false;
    },
    openOrderNowModal: (state) => {
      state.isOrderNowModalOpen = true;
    },
    closeOrderNowModal: (state) => {
      state.isOrderNowModalOpen = false;
    },
  },
});

export const { openItemDetailsModal, closeItemDetailsModal, openOrderNowModal, closeOrderNowModal } = modalSlice.actions;
export default modalSlice.reducer; 