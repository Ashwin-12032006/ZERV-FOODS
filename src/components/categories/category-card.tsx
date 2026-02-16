"use client";

import React from "react";
import { placeHolder } from "@/assets/pngs";
import Link from "next/link";
import category1 from "@/assets/temp/Category_1.png";
// import category2 from "@/assets/temp/Category_2.png";

interface CategoryCardProps {
    category: any;
    branchId: string;
    index?: number;
}

const CategoryCard = ({ category, branchId, index = 0 }: CategoryCardProps) => {
    const tempImage = index % 1 === 0 ? category1 : category1;

    return (
        <Link
            href={`/menu?branchId=${branchId}&categoryId=${category.categoryId}`}
            className="flex flex-col items-center gap-2 md:gap-4 group cursor-pointer w-20 md:w-auto"
        >
            {/* Image Container - Redesigned as Zinc-500 Circle */}
            {/* Image Container - Redesigned as Zinc-500 Circle */}
            <div className="relative w-16 h-16 md:w-24 md:h-24 rounded-full p-1 transition-transform duration-300 group-hover:scale-105">
                <div className="w-full h-full rounded-full overflow-hidden">
                    <img
                        src={tempImage.src}
                        alt={category.categoryName}
                        className="w-full h-full object-contain transition-all duration-500"
                    />
                </div>
            </div>

            <div className="h-8 md:h-10 flex items-start justify-center w-full px-1">
                <span className="text-zinc-800 font-inter font-medium text-[9px] md:text-xs text-center group-hover:text-primary transition-colors duration-300 line-clamp-2 leading-tight">
                    {category.categoryName}
                </span>
            </div>
        </Link>
    );
};

export default CategoryCard;
