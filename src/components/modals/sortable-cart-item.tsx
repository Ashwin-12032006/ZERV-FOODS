import React from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import CartItemCard from "./cart-item-card";
import { GripVertical } from "lucide-react";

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
            className="relative group"
        >
            {/* Drag Handle */}
            <div
                {...attributes}
                {...listeners}
                className="absolute left-0 top-1/2 -translate-y-1/2 z-10 cursor-grab active:cursor-grabbing opacity-0 group-hover:opacity-100 transition-opacity bg-white/90 rounded-r-lg p-1 shadow-md"
            >
                <GripVertical className="w-5 h-5 text-gray-500" />
            </div>

            {/* Cart Item Card */}
            <div className="pl-2">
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
