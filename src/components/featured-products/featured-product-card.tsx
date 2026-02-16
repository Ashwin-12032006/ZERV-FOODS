"use client";

import React, { useState } from "react";
import { useSelector } from "react-redux";
import QuantityControl from "@/components/quantity-control/quantity-control";
import ItemDetailsModal from "@/components/modals/item-details-view-modal";
import OrderNowModal from "@/components/modals/order-now-modal";
import { placeHolder } from "@/assets/pngs";
import { Sparkles, Star, Plus, Clock, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";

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

    return (
        <>
            <div
                onClick={onPressCard}
                className="relative bg-white pt-3 px-3 pb-0 cursor-pointer group transition-all duration-300 hover:shadow-[0_8px_30px_rgb(0,0,0,0.12)] w-full flex flex-col h-full min-h-[260px]"
                style={{
                    // Stamp/Coupon Effect: Scalloped edges on top and bottom
                    mask: `
                        radial-gradient(circle 6px at 50% 0, #0000 6px, #000 7px) top / 20px 20px repeat-x,
                        radial-gradient(circle 6px at 50% 100%, #0000 6px, #000 7px) bottom / 20px 20px repeat-x,
                        linear-gradient(#000, #000) center / 100% calc(100% - 40px) no-repeat
                    `,
                    WebkitMask: `
                        radial-gradient(circle 6px at 50% 0, #0000 6px, #000 7px) top / 20px 20px repeat-x,
                        radial-gradient(circle 6px at 50% 100%, #0000 6px, #000 7px) bottom / 20px 20px repeat-x,
                        linear-gradient(#000, #000) center / 100% calc(100% - 40px) no-repeat
                    `,
                    paddingTop: "12px",
                    paddingBottom: "12px"
                }}
            >
                {/* Image Section */}
                <div className="relative w-full aspect-[16/9] overflow-hidden rounded-2xl bg-zinc-100">
                    <img
                        src={item.imageUrl || placeHolder.src}
                        alt={item.name}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    
                    {/* Best Seller Badge */}
                    <div className="absolute top-3 left-3 bg-[#3FC060] text-white text-[10px] font-bold px-2 py-1 rounded md:rounded-lg flex items-center gap-1 shadow-sm z-10">
                        <Sparkles className="w-3 h-3 fill-white" />
                        <span>Best Seller</span>
                    </div>
                </div>

                {/* Content Section */}
                <div className="pt-2 px-1 pb-3 flex flex-col flex-grow">
                    <div className="flex justify-between items-start mb-1">
                        <h3 className="text-zinc-900 font-bold text-base leading-tight font-montserrat line-clamp-1">
                            {item.name}
                        </h3>
                        {/* Rating */}
                         <div className="bg-[#3FC060] text-white text-[10px] font-bold px-1.5 py-0.5 rounded flex items-center gap-0.5 min-w-fit">
                            <span>4.0</span>
                            <Star className="w-2.5 h-2.5 fill-white" />
                        </div>
                    </div>

                    <p className="text-zinc-400 text-[10px] leading-relaxed mb-3 line-clamp-2 h-8">
                       {item.description}
                    </p>
                    
                    {/* Meta Info - Icons with text */}
                    <div className="flex items-center gap-4 text-zinc-500 text-[10px] font-medium mb-4">
                        <div className="flex items-center gap-1">
                            <Clock className="w-3 h-3 text-zinc-400" />
                            <span>25-45 mins</span>
                        </div>
                        <div className="flex items-center gap-1">
                            <MapPin className="w-3 h-3 text-zinc-400" />
                            <span>1.5 km</span>
                        </div>
                    </div>

                    <div className="mt-auto flex justify-between items-center pt-2 border-t border-dashed border-zinc-100">
                         <span className="text-zinc-900 font-black text-lg">
                            ₹{item.price?.toFixed(0) || "100"}
                        </span>

                        <Button
                            onClick={handleAddToCartClick}
                            variant="outline"
                            className="bg-white hover:bg-zinc-50 text-[#3FC060] border border-zinc-200 hover:border-[#3FC060] rounded px-3 py-1 h-8 text-xs font-bold transition-all flex items-center gap-1"
                        >
                            <Plus className="w-3.5 h-3.5" />
                            Add
                        </Button>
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
