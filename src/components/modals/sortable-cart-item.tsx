import React from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import CartItemCard from "./cart-item-card";

interface SortableCartItemProps {
    id: string;
    item: any;
    cart: any;
    existingItemIndex: number;
    userPoints: number;
    isSmallButton?: boolean;
}

const SortableCartItem: React.FC<SortableCartItemProps> = ({
    id,
    item,
    cart,
    existingItemIndex,
    userPoints,
    isSmallButton = false,
}) => {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging,
    } = useSortable({ id });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
    };

    return (
        <div
            ref={setNodeRef}
            style={style}
            className="flex items-center w-full group"
        >
            {/* Persistent 6-dot Drag Handle */}
            <div
                {...attributes}
                {...listeners}
                className="shrink-0 p-1.5 cursor-grab active:cursor-grabbing text-gray-300 hover:text-primary transition-colors flex flex-col gap-0.5"
            >
                <div className="flex gap-1">
                    <div className="w-1 h-1 rounded-full bg-current" />
                    <div className="w-1 h-1 rounded-full bg-current" />
                </div>
                <div className="flex gap-1">
                    <div className="w-1 h-1 rounded-full bg-current" />
                    <div className="w-1 h-1 rounded-full bg-current" />
                </div>
                <div className="flex gap-1">
                    <div className="w-1 h-1 rounded-full bg-current" />
                    <div className="w-1 h-1 rounded-full bg-current" />
                </div>
            </div>

            {/* Cart Item Card */}
            <div className="flex-1 min-w-0">
                <CartItemCard
                    name={item?.name}
                    productName={item?.productName}
                    price={item?.price}
                    image={item?.image}
                    onModify={() => console.log(`Modify ${item.id}`)}
                    onRemove={() => console.log(`Remove ${item.id}`)}
                    cart={cart}
                    item={item}
                    existingItemIndex={existingItemIndex}
                    userPoints={userPoints}
                    isSmallButton={isSmallButton}
                />
            </div>
        </div>
    );
};

export default SortableCartItem;
