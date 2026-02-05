"use client";

import React, { useState } from "react";
import { useSelector } from "react-redux";
import QuantityControl from "@/components/quantity-control/quantity-control";
import ItemDetailsModal from "@/components/modals/item-details-view-modal";
import OrderNowModal from "@/components/modals/order-now-modal";
import { placeHolder } from "@/assets/pngs";

interface FeaturedProductCardProps {
    item: any;
    branchId: string;
    onPressCard: () => void;
}

const FeaturedProductCard = ({
    item,
    branchId,
    onPressCard,
}: FeaturedProductCardProps) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [orderNowModalOpen, setOrderNowModalOpen] = useState(false);
    const orderType = useSelector((state: any) => state?.order?.orderType);

    const handleAddToCartClick = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (!orderType) {
            setOrderNowModalOpen(true);
            return;
        }
        setIsModalOpen(true);
    }

    return (
        <>
            <div
                onClick={onPressCard}
                className="relative aspect-square rounded-2xl md:rounded-3xl overflow-hidden cursor-pointer group shadow-lg transition-all duration-300 hover:shadow-2xl hover:-translate-y-1"
            >
                {/* Background Image */}
                <div className="absolute inset-0">
                    <img
                        src={item.imageUrl || placeHolder.src}
                        alt={item.name}
                        className="w-full h-full object-cover"
                    />
                    {/* Dimming Overlay */}
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors duration-500" />

                    {/* Gradient Overlays */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
                    <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-transparent opacity-60" />
                </div>

                {/* Top Content */}
                <div className="absolute top-3 md:top-5 left-3 md:left-5 right-3 md:right-5 space-y-1 md:space-y-2">
                    <h3 className="text-white font-bold text-base md:text-xl leading-tight font-montserrat drop-shadow-md line-clamp-2">
                        {item.name}
                    </h3>
                </div>

                {/* Bottom Content */}
                <div className="absolute bottom-3 md:bottom-4 left-3 md:left-4 right-3 md:right-4 flex flex-col md:flex-row md:justify-between md:items-end">
                    <div className="flex flex-col">
                        {/* Struck out price if available */}
                        {item.basePrice && item.basePrice > item.price && (
                            <span className="text-zinc-300 line-through text-[10px] md:text-xs font-medium mb-[-2px]">
                                ₹{item.basePrice.toFixed(0)}
                            </span>
                        )}
                        <span className="text-white font-bold text-lg md:text-xl font-montserrat flex items-center leading-none">
                            <span className="text-sm md:text-base mr-0.5">₹</span>
                            {item.price.toFixed(0)}
                        </span>
                    </div>

                    <div className="scale-[0.8] md:scale-100 origin-bottom-left md:origin-bottom-right mt-1.5 md:mt-0">
                        <QuantityControl
                            branchId={branchId}
                            item={item}
                            isSmallButton={false}
                            isMenuCard={true}
                            isFeaturedCard={true}
                            onAddToCartClick={handleAddToCartClick}
                        />
                    </div>
                </div>
            </div>

            <ItemDetailsModal
                open={isModalOpen}
                onOpenChange={setIsModalOpen}
                productId={item.productId}
                branchId={branchId}
            />
            <OrderNowModal
                open={orderNowModalOpen}
                onOpenChange={setOrderNowModalOpen}
            />
        </>
    );
};

export default FeaturedProductCard;
