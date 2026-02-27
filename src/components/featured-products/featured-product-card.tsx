"use client";

import React, { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import QuantityControl from "@/components/quantity-control/quantity-control";
import { ORDER_SAGA_ACTIONS } from "@/store/order/order.sagaActions";
import ItemDetailsModal from "@/components/modals/item-details-view-modal";
import OrderNowModal from "@/components/modals/order-now-modal";
import { noPreview } from "@/assets/pngs";
import { Sparkles, Star, Plus, Clock, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useWebsiteConfig } from "@/context/webconfig-context";

interface FeaturedProductCardProps {
    item: any;
    branchId: string;
    onPressCard?: () => void;
}

const FeaturedProductCard = ({
    item,
    branchId,
    onPressCard,
}: FeaturedProductCardProps) => {
    const { config } = useWebsiteConfig();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [orderNowModalOpen, setOrderNowModalOpen] = useState(false);
    const orderType = useSelector((state: any) => state?.order?.orderType);
    const dispatch = useDispatch();
    const cartMap = useSelector((state: any) => state.order.cartMap);

    // Check quantity in cart
    const hashMapKey = item?.cartItemId ? `${item?.cartItemId}` : `${item?.productId}`;
    const quantity = cartMap?.[hashMapKey]?.quantity ?? 0;

    const handleAddToCartClick = (e: React.MouseEvent) => {
        e.stopPropagation();

        if (!orderType) {
            setOrderNowModalOpen(true);
            return;
        }

        // Check for required modifiers
        const hasRequiredModifiers = item.modifierGroups?.some(
            (group: any) => group.isRequired
        );

        if (hasRequiredModifiers) {
            setIsModalOpen(true);
            return;
        }

        // Direct add to cart
        dispatch({
            type: ORDER_SAGA_ACTIONS.APPEND_CART,
            payload: {
                action: "add",
                item,
                branchId,
                qty: 1,
            },
        });
    };

    return (
        <>
            <div
                onClick={() => setIsModalOpen(true)}
                className="relative bg-white px-2 pb-0 cursor-pointer group transition-all duration-300 hover:shadow-[0_8px_30px_rgb(0,0,0,0.12)] w-full flex flex-col h-full min-h-[260px]"
                style={{
                    // Stamp/Coupon Effect: Scalloped edges on top and bottom
                    mask: `
                        radial-gradient(circle 6px at 10px -1px, #0000 6px, #000 7px) top / 20px 20px repeat-x,
                        radial-gradient(circle 6px at 10px 21px, #0000 6px, #000 7px) bottom / 20px 20px repeat-x,
                        linear-gradient(#000, #000) center / 100% calc(100% - 38px) no-repeat
                    `,
                    WebkitMask: `
                        radial-gradient(circle 6px at 10px -1px, #0000 6px, #000 7px) top / 20px 20px repeat-x,
                        radial-gradient(circle 6px at 10px 21px, #0000 6px, #000 7px) bottom / 20px 20px repeat-x,
                        linear-gradient(#000, #000) center / 100% calc(100% - 38px) no-repeat
                    `,
                    paddingTop: "24px",
                    paddingBottom: "16px"
                }}
            >
                {/* Image Section */}
                <div className="relative w-full aspect-[16/9] overflow-hidden rounded-xl bg-zinc-100">
                    <img
                        src={item.imageUrl || noPreview.src}
                        alt={item.name}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />

                    {/* Best Seller Badge */}
                    <div
                        className="absolute top-2 left-2 text-white text-[9px] font-bold px-1.5 py-0.5 rounded flex items-center gap-1 shadow-sm z-10"
                        style={{ backgroundColor: config.theme.primary || '#3FC060' }}
                    >
                        <Sparkles className="w-2.5 h-2.5 fill-white" />
                        <span>Best Seller</span>
                    </div>
                </div>

                {/* Content Section */}
                <div className="pt-2 px-0.5 pb-2 flex flex-col flex-grow">
                    <div className="flex justify-between items-start mb-0.5">
                        <h3 className="text-zinc-900 font-bold text-base leading-tight font-montserrat line-clamp-1">
                            {item.name}
                        </h3>
                    </div>

                    <p className="text-zinc-400 text-[11px] leading-relaxed mb-2 line-clamp-2 h-8">
                        {item.description}
                    </p>
                    <div className="mt-auto flex justify-between items-center border-t border-dashed border-zinc-100 pt-2">
                        <div className="flex flex-col">
                            <div className="flex items-center gap-1 flex-wrap">
                                <span className="text-zinc-900 font-black text-xl md:text-2xl lg:text-[30px] leading-tight">
                                    ₹{item.price?.toFixed(0) || "100"}
                                </span>
                                {item.originalPrice && item.originalPrice > item.price && (
                                    <span className="text-[#999999] line-through text-xs md:text-sm lg:text-base 2xl:text-[20px]" style={{ fontFamily: 'var(--font-inter)' }}>
                                        ₹{item.originalPrice?.toFixed(0)}
                                    </span>
                                )}
                            </div>
                            {item.originalPrice && item.originalPrice > item.price && (
                                <div className="flex items-center mt-2">
                                    <span className="text-primary text-sm md:text-lg lg:text-xl 2xl:text-[20px] font-bold" style={{ fontFamily: 'var(--font-inter)' }}>
                                        {Math.round(((item.originalPrice - item.price) / item.originalPrice) * 100)}% OFF
                                    </span>
                                </div>
                            )}
                        </div>

                        {quantity > 0 ? (
                            <div onClick={(e) => e.stopPropagation()} className="h-7 w-[80px]">
                                <QuantityControl
                                    branchId={branchId}
                                    item={item}
                                    isSmallButton={true}
                                    variant="default" // Using default pill style for counter
                                />
                            </div>
                        ) : (
                            <Button
                                onClick={handleAddToCartClick}
                                variant="outline"
                                className="bg-white hover:bg-primary/5 border-primary/20 text-primary rounded-full px-4 md:px-6 py-1 h-[30px] md:h-[34px] text-sm md:text-lg lg:text-xl 2xl:text-[20px] font-bold transition-all flex items-center gap-1.5 shadow-sm active:scale-95 shrink-0"
                            >
                                <Plus className="w-3 h-3" />
                                Add
                            </Button>
                        )}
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
