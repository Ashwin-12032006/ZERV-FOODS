"use client";

import React, { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Plus, Clock, MapPin, Sparkles, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import ItemDetailsModal from "@/components/modals/item-details-view-modal";
import OrderNowModal from "@/components/modals/order-now-modal";
import { openItemDetailsModal } from "@/store/slices/modal.slice";
import { placeHolder } from "@/assets/pngs";
import { useWebsiteConfig } from "@/context/webconfig-context";

interface TrendingCardProps {
    item: any;
    branchId: string;
}

const TrendingCard = ({ item, branchId }: TrendingCardProps) => {
    const { config } = useWebsiteConfig();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [orderNowModalOpen, setOrderNowModalOpen] = useState(false);
    const orderType = useSelector((state: any) => state?.order?.orderType);
    const dispatch = useDispatch();

    const handleAddToCartClick = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (!orderType) {
            setOrderNowModalOpen(true);
            return;
        }
        dispatch(
            openItemDetailsModal({
                productId: item.productId,
                branchId: branchId,
            })
        );
    };

    return (
        <>
            <div
                onClick={() => dispatch(openItemDetailsModal({ productId: item.productId, branchId }))}
                className="bg-[#F9F9F9] rounded-[27.6px] p-[22.1px] cursor-pointer group transition-all duration-300 hover:shadow-lg border border-transparent hover:border-zinc-200 flex flex-col h-[327px] w-full"
                style={{ gap: '13.8px' }}
            >
                {/* Image Container */}
                <div className="relative w-full h-[180px] overflow-hidden rounded-[20px]">
                    <img
                        src={item.imageUrl || placeHolder.src}
                        alt={item.name}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    {/* Trending Today Badge on Image */}
                    <div
                        className="absolute top-3 left-3 text-white flex items-center justify-center shadow-sm z-10 w-[214.45px] h-[46.93px] rounded-[17.94px]"
                        style={{
                            gap: '8.28px',
                            padding: '11.04px',
                            backgroundColor: config.theme.primary || '#14A842'
                        }}
                    >
                        <Sparkles className="w-[22.09px] h-[22.09px] fill-white" />
                        <span className="font-inter text-[22.085px] leading-[150%]">Trending Today</span>
                    </div>
                </div>

                {/* Content Section */}
                <div className="flex flex-col flex-grow gap-[4px]">
                    <div className="flex justify-between items-start">
                        <h3 className="text-zinc-900 font-bold text-xl md:text-2xl leading-none font-inter line-clamp-1">
                            {item.name}
                        </h3>
                        {/* Rating Badge */}
                        <div
                            className="text-white text-[12px] font-bold px-2 py-0.5 rounded-md flex items-center gap-1 min-w-fit shadow-sm"
                            style={{ backgroundColor: config.theme.primary || '#14A842' }}
                        >
                            <span className="font-inter">4.0</span>
                            <Star className="w-3 h-3 fill-white" />
                        </div>
                    </div>

                    <p className="text-zinc-500 text-[14px] leading-snug font-inter line-clamp-1 opacity-80">
                        {item.description || "Savor the most loved dishes from our Kitchen"}
                    </p>

                    {/* Meta Info */}
                    <div className="flex items-center gap-4 text-zinc-500 text-[14px] font-medium font-inter">
                        <div className="flex items-center gap-1.5">
                            <Clock className="w-4 h-4 text-zinc-400" />
                            <span>25-45 mins</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                            <MapPin className="w-4 h-4 text-zinc-400" />
                            <span>1.5 km</span>
                        </div>
                    </div>

                    {/* Footer: Price & Add Button */}
                    <div className="mt-auto flex justify-between items-center">
                        <span className="text-zinc-900 font-bold text-2xl md:text-3xl font-inter flex items-center gap-1">
                            <span className="text-xl md:text-2xl">₹</span>
                            {item.price?.toFixed(0) || "100"}
                        </span>

                        <Button
                            onClick={handleAddToCartClick}
                            className="bg-white hover:opacity-90 rounded-[14px] px-8 h-12 text-lg font-bold transition-all flex items-center gap-1.5 shadow-sm"
                            style={{
                                color: config.theme.primary || '#14A842',
                                border: `1px solid ${config.theme.primary || '#14A842'}`
                            }}
                        >
                            <Plus className="w-5 h-5" />
                            <span className="font-inter">Add</span>
                        </Button>
                    </div>
                </div>
            </div>

            <OrderNowModal
                open={orderNowModalOpen}
                onOpenChange={setOrderNowModalOpen}
            />
        </>
    );
};

export default TrendingCard;
