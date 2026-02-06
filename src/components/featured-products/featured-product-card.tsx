"use client";

import React, { useState } from "react";
import { useSelector } from "react-redux";
import QuantityControl from "@/components/quantity-control/quantity-control";
import ItemDetailsModal from "@/components/modals/item-details-view-modal";
import OrderNowModal from "@/components/modals/order-now-modal";
import { placeHolder } from "@/assets/pngs";
import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";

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
    };

    const MotionDiv = motion.div as any;

    return (
        <>
            <MotionDiv
                onClick={onPressCard}
                className="relative aspect-square rounded-[1.5rem] md:rounded-[2.5rem] overflow-hidden cursor-pointer group shadow-xl transition-all duration-500 hover:shadow-2xl hover:shadow-primary/20 hover:-translate-y-1"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
            >
                {/* Background Image */}
                <div className="absolute inset-0">
                    <img
                        src={item.imageUrl || placeHolder.src}
                        alt={item.name}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                    />

                    {/* Overlays */}
                    <div className="absolute inset-0 bg-black/10 group-hover:bg-black/30 transition-colors duration-500" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/30 to-transparent" />
                    <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-transparent opacity-40" />
                </div>

                {/* Top Content */}
                <div className="absolute top-3 md:top-5 left-3 md:left-5 right-3 md:right-5 flex flex-col items-start gap-1.5">
                    {item.isFeatured && (
                        <div className="flex items-center gap-1.5 bg-white/10 backdrop-blur-xl px-2.5 py-1 rounded-full text-[9px] md:text-[10px] font-bold uppercase tracking-widest shadow-xl border border-white/20 transition-all duration-500 group-hover:bg-gradient-to-r group-hover:from-orange-500 group-hover:to-red-600 group-hover:border-orange-400/50 group-hover:scale-105">
                            <Sparkles className="w-3.5 h-3.5 fill-primary text-primary transition-all duration-500 group-hover:fill-white group-hover:text-white" />
                            <span className="text-white">Chef's Choice</span>
                        </div>
                    )}
                    <h3 className="text-white font-bold text-base md:text-2xl leading-tight font-montserrat drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)] line-clamp-2">
                        {item.name}
                    </h3>
                </div>

                {/* Bottom Content */}
                <div className="absolute bottom-3 md:bottom-5 left-3 md:left-5 right-3 md:right-5 flex justify-between items-center gap-2">
                    <div className="flex flex-col">
                        {/* Struck out price if available */}
                        {item.basePrice && item.basePrice > item.price && (
                            <span className="text-zinc-400 line-through text-[9px] md:text-xs font-semibold">
                                ₹{item.basePrice.toFixed(0)}
                            </span>
                        )}
                        <div className="bg-white/10 backdrop-blur-md px-1.5 md:px-2.5 py-0.5 md:py-1 rounded-lg md:rounded-xl border border-white/20">
                            <span className="text-white font-bold text-sm md:text-xl font-montserrat leading-none flex items-center">
                                <span className="font-medium mr-0.5 text-[10px] md:text-base">₹</span>
                                {item.price.toFixed(0)}
                            </span>
                        </div>
                    </div>

                    <div className="hidden md:block drop-shadow-2xl">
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

                {/* Static Border */}
                <div className="absolute inset-0 rounded-[1.5rem] md:rounded-[2.5rem] border border-white/10 pointer-events-none group-hover:border-white/30 transition-colors duration-500" />
            </MotionDiv>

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
