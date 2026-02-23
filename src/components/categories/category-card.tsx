"use client";

import React, { useState } from "react";
import Link from "next/link";
import { category1, category2 } from "@/assets/pngs";
import { useWebsiteConfig } from "@/context/webconfig-context";
import { Category1Icon } from "./category-icons";

interface CategoryCardProps {
    category: any;
    branchId: string;
    index?: number;
}

const CategoryCard = ({ category, branchId, index = 0 }: CategoryCardProps) => {
    const { config } = useWebsiteConfig();
    const [isHovered, setIsHovered] = useState(false);
    const isDefaultCategory = !category.categoryImageUrl;
    const adminColor = config.theme.primary || '#009F4F';
    const defaultGray = '#575757';

    return (
        <Link
            href={`/menu?branchId=${branchId}&categoryId=${category.categoryId}`}
            className="flex flex-col items-center gap-1 md:gap-2 group cursor-pointer w-20 md:w-auto"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
        >
            {/* Minimalist Icon View */}
            <div className="relative w-16 h-16 md:w-24 md:h-24 flex items-center justify-center transition-all duration-300 group-hover:scale-110">
                <div className="relative w-full h-full flex items-center justify-center p-1">
                    {isDefaultCategory ? (
                        <img
                            src={index % 2 === 0 ? category1.src : category2.src}
                            alt={category.categoryName}
                            className={`w-full h-full object-contain transition-all duration-300 ${isHovered ? 'brightness-90' : ''}`}
                        />
                    ) : (
                        <img
                            src={category.categoryImageUrl}
                            alt={category.categoryName}
                            className="w-full h-full object-contain transition-all duration-500"
                        />
                    )}
                </div>
            </div>

            <div className="h-8 md:h-10 flex items-start justify-center w-full px-1">
                <span
                    className="text-zinc-800 font-inter font-medium text-[9px] md:text-xs text-center transition-colors duration-300 line-clamp-2 leading-tight"
                    style={{
                        color: isHovered ? (config.theme.primary || '#009F4F') : '#27272a'
                    }}
                >
                    {category.categoryName}
                </span>
            </div>
        </Link>
    );
};

export default CategoryCard;
