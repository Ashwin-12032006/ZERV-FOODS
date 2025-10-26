"use client";
import { Icons } from "@/components/icons";
import MenuItemCard from "@/components/menu-item-card/menu-item-card";
import { MenuService } from "@/services/menu.service";
import { useQuery } from "@tanstack/react-query";
import { useState, useEffect } from "react";
import PointHistoryModal from "@/components/modals/point-history-modal";
import { useDispatch, useSelector } from "react-redux";
import { openItemDetailsModal } from "@/store/slices/modal.slice";
import NoData from "@/components/empty-states/no-data";
import SkeletonMenuItem from "@/components/skeletons/skeleton-menu-item";
import { IBranch } from "@/interfaces/branch.interface";
import { UserService } from "@/services/user.service";
import OrderNowModal from "@/components/modals/order-now-modal";
import { Loader, Loader2, MapPin } from "lucide-react";

// Add the interfaces from menu page
interface Product {
  _id: string;
  restaurantId: string;
  locations: { branchId: string; branchName?: string; isAvailable?: boolean }[];
  productName: string;
  description: string;
  price: number;
  imageUrl: string;
  dietaryOptions: { dietaryOptionId: string; dietaryOptionName: string }[];
  isFeatured: boolean;
  isAvailable: boolean;
  productId: string;
  pointsToRedeem?: number;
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
  const userId = useSelector((state: any) => state?.system?.user?.user?.userId);
  const [selectedPoints, setSelectedPoints] = useState<number>(500);
  const [historyModalOpen, setHistoryModalOpen] = useState(false);
  const [orderModalOpen, setOrderModalOpen] = useState(false);

  // Get selected branch from Redux
  const selectedBranchData = useSelector(
    (state: any) => state?.order?.selectedBranchData
  );
  
  // Get orderType from Redux
  const orderType = useSelector((state: any) => state?.order?.orderType);

  // Update the rewards query to include userId
  const { data: rewardsData, isLoading: isPointsLoading } = useQuery({
    queryKey: ["userRewards", userId],
    queryFn: () => UserService.getUserRewards(userId),
    retry: false,
    enabled: !!userId,
  });

  // Get the user's reward points
  const userPoints = rewardsData?.data?.items?.[0]?.rewardPoints || 0;

  // Products query with selected branch from Redux - fetch ALL products
  const { data: products, isLoading } = useQuery({
    queryKey: ["rewardProducts", selectedBranchData?.branchId],
    queryFn: async () => {
      const response = await MenuService.getProductsByBranchAndCategory(
        selectedBranchData?.branchId,
        undefined,
        {

          isAvailable: true,
          isDeleted: false,
        }
      );
      return response?.data?.items || [];
    },
    enabled: Boolean(selectedBranchData?.branchId),
  });

  // Calculate available point tiers from products
  const availablePointTiers = products
    ? Array.from(new Set(products.map((product: Product) => product?.pointsToRedeem).filter(Boolean)))
        .sort((a, b) => (a || 0) - (b || 0))
    : [];

  // Filter point options to only show tiers with available items
  const pointOptions = [
    { value: 500, label: "500 Points" },
    { value: 1000, label: "1,000 Points" },
    { value: 1500, label: "1,500 Points" },
    { value: 2000, label: "2,000 Points" },
    { value: 2500, label: "2,500 Points" },
    { value: 3000, label: "3,000 Points" },
  ].filter(option => availablePointTiers.includes(option.value));

  // Filter products for the selected point tier (show all, not just affordable)
  const productsInTier = products?.filter(
    (product: Product) => product?.pointsToRedeem === selectedPoints
  );

  const handleSelectBranch = (branch: IBranch) => {
    // Close the modal after selection
    setOrderModalOpen(false);
  };

  // Auto-select the first available tier when products load
  useEffect(() => {
    if (pointOptions.length > 0 && !pointOptions.find(opt => opt.value === selectedPoints)) {
      setSelectedPoints(pointOptions[0].value);
    }
  }, [pointOptions, selectedPoints]);

  return (
    <main className="space-y-4 max-w-2xl mx-auto">
      <div className="font-montserrat text-3xl font-semibold">Rewards</div>
      <div className="bg-primary-light flex flex-col justify-center gap-3 p-6 rounded-lg">
        <div className="flex justify-between items-center font-inter text-sm md:text-base">
          <div className="font-medium">Points Available</div>
          <button
            onClick={() => setHistoryModalOpen(true)}
            className="underline hover:text-primary"
          >
            History
          </button>
        </div>
        
        <div className="flex items-baseline gap-2">
          <div className="text-4xl md:text-5xl font-bold font-montserrat">
            {isPointsLoading ? (
              <Loader2 className="h-10 w-10 animate-spin text-primary" />
            ) : (
              <span className="text-zinc-900">{Math.round(userPoints)}</span>
            )}
          </div>
          <div className="text-xl md:text-2xl font-semibold text-primary">Points</div>
        </div>

        {/* Progress Tracker */}
        {!isPointsLoading && availablePointTiers.length > 0 && (() => {
          const nextTier = availablePointTiers.find(tier => (tier || 0) > userPoints);
          const maxTier = Math.max(...availablePointTiers.filter((t): t is number => t !== undefined));
          
          if (nextTier) {
            const pointsToNext = nextTier - userPoints;
            const progressPercentage = (userPoints / maxTier) * 100;
            
            return (
              <div className="space-y-3 pt-2">
                <div className="text-sm text-zinc-700 font-inter">
                  {pointsToNext.toLocaleString()}pts until your next reward
                </div>
                
                {/* Progress Bar with Gift Icon */}
                <div className="relative">
                  {/* Background bar */}
                  <div className="w-full h-2 bg-white rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-primary to-primary-hover transition-all duration-500"
                      style={{ width: `${Math.min(progressPercentage, 100)}%` }}
                    />
                  </div>
                  
                  {/* Gift Icon on progress */}
                  <div
                    className="absolute -top-2 transform -translate-x-1/2 transition-all duration-500"
                    style={{ left: `${Math.min(progressPercentage, 100)}%` }}
                  >
                    <div className="bg-primary rounded-full p-1.5 shadow-lg">
                      <Icons.reward className="w-5 h-5 text-white" />
                    </div>
                  </div>
                </div>
                
                {/* Milestone markers */}
                <div className="flex justify-between items-center text-xs text-zinc-600 font-inter px-1">
                  {availablePointTiers.map((tier) => (
                    <div 
                      key={tier} 
                      className={`${
                        (tier || 0) <= userPoints ? 'font-semibold text-primary' : ''
                      }`}
                    >
                      {(tier || 0).toLocaleString()}
                    </div>
                  ))}
                </div>
              </div>
            );
          } else if (userPoints > 0) {
            // User has reached the highest tier
            return (
              <div className="pt-2">
                <div className="flex items-center gap-2 text-sm font-inter text-primary font-semibold">
                  <Icons.reward className="w-5 h-5" />
                  <span>🎉 You've unlocked all reward tiers!</span>
                </div>
              </div>
            );
          }
          return null;
        })()}
      </div>
      <div className="flex justify-between items-center">
        <div className="text-sm md:text-xl font-medium font-montserrat">Redeem Points</div>
        <button
          onClick={() => setOrderModalOpen(true)}
          className="flex items-center gap-1 bg-primary hover:bg-primary-hover text-white px-4 py-2 rounded-lg transition-colors font-inter text-sm md:text-base"
        >
          <MapPin size={17} />
          <span className="font-medium text-nowrap">
            {selectedBranchData?.branchName || "Select Branch"}
          </span>
        </button>
      </div>
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar scrollbar-thumb-rounded-full scrollbar-track-rounded-full scrollbar-thumb-zinc-400 scrollbar-h-1 text-sm md:text-base">
        {pointOptions.length > 0 ? (
          pointOptions.map((option) => (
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
          ))
        ) : (
          !isLoading && selectedBranchData?.branchId && (
            <div className="text-zinc-400 text-sm">No reward items available</div>
          )
        )}
      </div>

      {!selectedBranchData?.branchId ? (
        <div className="flex flex-col items-center justify-center gap-2 text-center font-montserrat py-24 text-zinc-400">
          <NoData text="Please select a branch to view available reward items" />
        </div>
      ) : (
        <div className="w-full space-y-4">
          {isLoading ? (
            <div className="grid grid-cols-1 gap-8">
              {[...Array(2)].map((_, index) => (
                <SkeletonMenuItem key={index} />
              ))}
            </div>
          ) : productsInTier && productsInTier.length > 0 ? (
            <div className="grid grid-cols-1 gap-8">
              {productsInTier.map((product: Product) => {
                const isLocked = userPoints < (product.pointsToRedeem || 0);
                const pointsNeeded = (product.pointsToRedeem || 0) - userPoints;
                
                return (
                  <MenuItemCard
                    key={product._id}
                    item={{ 
                      ...product, 
                      IsAddedFromRewards: true,
                      isLocked,
                      pointsNeeded 
                    }}
                    branchId={selectedBranchData.branchId}
                    userPoints={userPoints}
                    onPressCard={() => {
                      if (isLocked) return; // Prevent clicking on locked items
                      
                      if (!orderType) {
                        setOrderModalOpen(true);
                        return;
                      }
                      dispatch(
                        openItemDetailsModal({
                          productId: product.productId,
                          branchId: selectedBranchData.branchId,
                          IsAddedFromRewards: true,
                        } as any)
                      );
                    }}
                  />
                );
              })}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center gap-2 text-center font-montserrat py-24 text-zinc-400">
              <NoData text={`No items available for ${selectedPoints} points!`} />
            </div>
          )}
        </div>
      )}

      <PointHistoryModal
        open={historyModalOpen}
        onOpenChange={setHistoryModalOpen}
      />

      <OrderNowModal open={orderModalOpen} onOpenChange={setOrderModalOpen} />
    </main>
  );
};

export default Rewards;
