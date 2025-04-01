"use client";
import { Icons } from "@/components/icons";
import MenuItemCard from "@/components/menu-item-card/menu-item-card";
import { MenuService } from "@/services/menu.service";
import { useQuery } from "@tanstack/react-query";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useState, useEffect } from "react";
import PointHistoryModal from "@/components/modals/point-history-modal";
import { useDispatch, useSelector } from "react-redux";
import { openItemDetailsModal } from "@/store/slices/modal.slice";
import NoData from "@/components/empty-states/no-data";
import SkeletonMenuItem from "@/components/skeletons/skeleton-menu-item";
import { IBranch } from "@/interfaces/branch.interface";
import { UserService } from "@/services/user.service";
import { selectUserId } from "@/store/slices/user.slice";

// Add the interfaces from menu page
interface Product {
  _id: string;
  restaurantId: string;
  locations: { branchId: string; branchName: string }[];
  productName: string;
  description: string;
  price: number;
  imageUrl: string;
  dietaryOptions: { dietaryOptionId: string; dietaryOptionName: string }[];
  isFeatured: boolean;
  isAvailable: boolean;
  productId: string;
}

interface IMenuItem {
  _id: string;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  isAvailable: boolean;
  dietaryOptions: string[];
  productId: string;
  isFeatured: boolean;
}

const Rewards = () => {
  const dispatch = useDispatch();
  const userId = useSelector((state: RootState) => state?.system?.user?.user?.userId);
  const [selectedPoints, setSelectedPoints] = useState<number>(500);
  const [historyModalOpen, setHistoryModalOpen] = useState(false);
  const [selectedBranch, setSelectedBranch] = useState<string>("");

  // Update the rewards query to include userId
  const { data: rewardsData } = useQuery({
    queryKey: ["userRewards", userId],
    queryFn: () => UserService.getUserRewards(userId),
    retry: false,
    enabled: !!userId,
  });

  // Get the user's reward points
  const userPoints = rewardsData?.data?.items?.[0]?.rewardPoints || 0;

  // Query for branches
  const { data: branchData } = useQuery({
    queryKey: ["branches"],
    queryFn: MenuService.getAllBranches,
    retry: false,
  });

  // Set first branch as default when data loads
  useEffect(() => {
    if (branchData?.data?.items?.length > 0) {
      const firstBranch = branchData.data.items[0];
      setSelectedBranch(firstBranch.branchId);
    }
  }, [branchData]);

  // Products query with any filter values
  const { data: products, isLoading } = useQuery({
    queryKey: ["rewardProducts", selectedBranch, selectedPoints],
    queryFn: async () => {
      const response = await MenuService.getProductsByBranchAndCategory(
        selectedBranch || undefined,
        undefined,
        {
          pointsToRedeem: selectedPoints,
          isAvailable: true,
          isDeleted: false,
        }
      );
      return response?.data?.items || [];
    },
    enabled: true,
  });

  // Filter products to show only items the user has enough points for
  const affordableProducts = products?.filter(
    (product: Product) => userPoints >= selectedPoints
  );

  return (
    <main className="space-y-4 max-w-2xl mx-auto">
      <div className="font-montserrat text-3xl font-semibold">Rewards</div>
      <div className="bg-primary-light flex flex-col justify-center gap-4 p-4 rounded-lg">
        <div className="flex justify-between items-center font-inter text-sm md:text-base">
          <div className="font-medium">Points Available</div>
          <button
            onClick={() => setHistoryModalOpen(true)}
            className="underline hover:text-primary"
          >
            History
          </button>
        </div>
        <div className="flex items-center justify-between gap-2 text-4xl font-bold font-montserrat">
          <div className="text-primary">{Math.round(userPoints)}</div>
          <Icons.reward className="w-10 h-10 text-primary" />
        </div>
      </div>
      <div className="flex justify-between items-center">
        <div className="text-xl font-medium font-montserrat">Redeem Points</div>
        <Select
          value={selectedBranch}
          onValueChange={(value) => setSelectedBranch(value)}
        >
          <SelectTrigger className="w-[180px] font-inter">
            <SelectValue placeholder="Select Location" />
          </SelectTrigger>
          <SelectContent className="font-inter">
            <SelectGroup>
              {branchData?.data?.items?.map((branch: IBranch) => (
                <SelectItem key={branch.branchId} value={branch.branchId}>
                  {branch.name}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>
      <div className="flex items-center gap-2">
        {[
          { value: 500, label: "500" },
          { value: 1000, label: "1K" },
          { value: 1500, label: "1.5K" },
          { value: 2000, label: "2K" },
          { value: 2500, label: "2.5K" },
          { value: 3000, label: "3K" },
        ].map((option) => (
          <button
            key={option.value}
            onClick={() => setSelectedPoints(option.value)}
            className={`border-2 px-4 py-1 rounded-xl transition-colors ${
              selectedPoints === option.value
                ? "bg-primary text-white border-transparent"
                : "border-zinc-300 hover:bg-zinc-200 hover:border-primary"
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>

      <div className="w-full space-y-4">
        {isLoading ? (
          <div className="grid grid-cols-1 gap-8">
            {[...Array(2)].map((_, index) => (
              <SkeletonMenuItem key={index} />
            ))}
          </div>
        ) : affordableProducts && affordableProducts.length > 0 ? (
          <div className="grid grid-cols-1 gap-8">
            {affordableProducts.map((product: Product) => {
              return (
                <MenuItemCard
                  key={product._id}
                  item={{ ...product, IsAddedFromRewards: true }}
                  branchId={selectedBranch}
                  pointsToRedeem={selectedPoints}
                  onPressCard={() => {
                    dispatch(
                      openItemDetailsModal({
                        productId: product.productId,
                        branchId: selectedBranch,
                        pointsToRedeem: selectedPoints,
                      })
                    );
                  }}
                />
              );
            })}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center gap-2 text-center font-montserrat py-24 text-zinc-400">
            <NoData
              text={
                userPoints < selectedPoints
                  ? `You need ${selectedPoints} points to redeem these items. You currently have ${userPoints} points.`
                  : `No items available for ${selectedPoints} points!`
              }
            />
          </div>
        )}
      </div>

      <PointHistoryModal
        open={historyModalOpen}
        onOpenChange={setHistoryModalOpen}
      />
    </main>
  );
};

export default Rewards;
