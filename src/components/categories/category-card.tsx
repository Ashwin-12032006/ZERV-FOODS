"use client";

import React from "react";
import { placeHolder } from "@/assets/pngs";
import Link from "next/link";

interface CategoryCardProps {
    category: any;
    branchId: string;
}

const CategoryCard = ({ category, branchId }: CategoryCardProps) => {
    return (
        <Link
            href={`/menu?branchId=${branchId}&categoryId=${category.categoryId}`}
            className="flex flex-col items-center gap-2 md:gap-4 group cursor-pointer w-20 md:w-auto"
        >
            {/* Image Container - Minimal, just the image */}
            <div className="relative w-20 h-20 md:w-44 md:h-44 transition-transform duration-300 group-hover:-translate-y-1">
                <img
                    src={category.categoryImageUrl || placeHolder.src}
                    alt={category.categoryName}
                    className="w-full h-full object-cover rounded-2xl drop-shadow-sm group-hover:drop-shadow-lg transition-all duration-500"
                />
            </div>

            <span className="text-zinc-800 font-medium text-xs md:text-base text-center group-hover:text-primary transition-colors duration-300 line-clamp-2 leading-tight">
                {category.categoryName}
            </span>
        </Link>
    );
};

export default CategoryCard;
