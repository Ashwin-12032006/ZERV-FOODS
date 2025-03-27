"use client";
import { useSelector } from "react-redux";
import { RootState } from "@/store/store";
import ItemDetailsModal from "./item-details-view-modal";
import { useDispatch } from "react-redux";
import { closeItemDetailsModal } from "@/store/slices/modal.slice";

const GlobalModals = () => {
  const dispatch = useDispatch();
  const { isOpen, productId, branchId } = useSelector(
    (state: RootState) => state?.modal?.itemDetailsModal
  );

  return (
    <>
      <ItemDetailsModal
        open={isOpen}
        onOpenChange={(open) => {
          if (!open) {
            dispatch(closeItemDetailsModal());
          }
        }}
        productId={productId}
        branchId={branchId!}
      />
    </>
  );
};

export default GlobalModals; 