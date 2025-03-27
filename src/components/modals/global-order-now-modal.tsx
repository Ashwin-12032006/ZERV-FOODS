"use client";

import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '@/store/store';
import { closeOrderNowModal } from '@/store/slices/modal.slice';
import OrderNowModal from './order-now-modal';

export const GlobalOrderNowModal = () => {
  const dispatch = useDispatch();
  const isOpen = useSelector(
    (state: RootState) => state?.modal?.isOrderNowModalOpen
  );

  return (
    <OrderNowModal
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) dispatch(closeOrderNowModal());
      }}
    />
  );
}; 