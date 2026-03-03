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

    const [imageError, setImageError] = useState(false);

    return (
        <>
            <div
                onClick={() => dispatch(openItemDetailsModal({ productId: item.productId, branchId }))}
                className="bg-[#F9F9F9] rounded-[27.6px] p-[22.1px] cursor-pointer group transition-all duration-300 hover:shadow-lg border border-transparent hover:border-zinc-200 flex flex-col h-[327px] w-full"
                style={{ gap: '13.8px' }}
            >
                {/* Image Container */}
                <div className="relative h-[220px] md:h-[240px] w-full rounded-[18px] overflow-hidden bg-zinc-200">
                    {/* Trending Badge */}
                    <div
                        className="absolute top-[14px] left-[14px] px-3 py-1.5 rounded-[12px] z-10 flex items-center justify-center min-w-[110px] h-[30px] gap-1.5"
                        style={{ backgroundColor: config.theme.primary || '#14A842' }}
                    >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5">
                            <path d="M12 2L14.4 9.6L22 12L14.4 14.4L12 22L9.6 14.4L2 12L9.6 9.6L12 2Z" fill="white" />
                        </svg>
                        <span className="text-white text-[13px] font-normal leading-tight" style={{ fontFamily: 'Inter, sans-serif' }}>Trending Today</span>
                    </div>

                    <img
                        src={!imageError ? ((typeof item.imageUrl === 'string' ? item.imageUrl : item.imageUrl?.src) || (item.images?.[0]?.src || item.images?.[0]) || (placeHolder?.src || placeHolder)) : (placeHolder?.src || placeHolder)}
                        alt={item.productName || item.name}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        onError={() => setImageError(true)}
                    />
                </div>

                {/* Content Section */}
                <div className="flex flex-col flex-grow gap-[4px]">
                    <div className="flex justify-between items-start">
                        <h3 className="text-zinc-900 font-bold text-xl md:text-2xl leading-none font-inter line-clamp-1">
                            {item.productName || item.name}
                        </h3>
                    </div>

                    <p className="text-[#727272] text-[14px] font-normal leading-relaxed line-clamp-2 h-[40px]" style={{ fontFamily: 'Inter, sans-serif' }}>
                        {item.description || "Savor the most loved dishes from our Kitchen, Crafted with passion, love and served fresh"}
                    </p>

                    <div className="flex items-center justify-between mt-1.5">
                        <div className="flex flex-col">
                            <div className="flex items-center gap-1.5">
                                <span className="text-black text-[22px] font-bold" style={{ fontFamily: 'Inter, sans-serif' }}>₹{Number(item.price)?.toFixed(0)}</span>
                                {Number(item.originalPrice) > Number(item.price) && (
                                    <span className="text-[#999999] line-through text-[16px]" style={{ fontFamily: 'Inter, sans-serif' }}>
                                        ₹{Number(item.originalPrice)?.toFixed(0)}
                                    </span>
                                )}
                            </div>
                        </div>

                        <button
                            onClick={handleAddToCartClick}
                            className="bg-white border-[1.2px] rounded-[12px] w-[80px] h-[40px] flex items-center justify-center transition-all hover:bg-green-50 active:scale-95"
                            style={{ borderColor: `${config.theme.primary || '#14A842'}4D` }} // 30% opacity (4D in hex)
                        >
                            <span className="text-[20px] font-bold" style={{ fontFamily: 'Roboto, sans-serif', color: config.theme.primary || '#14A842' }}>+ Add</span>
                        </button>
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
