"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ScrollArea } from "../ui/scroll-area";
import moment from "moment";
import { useInfiniteQuery } from "@tanstack/react-query";
import { UserService } from "@/services/user.service";
import { useSelector } from "react-redux";
import React, { useEffect } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { useInView } from "react-intersection-observer";
import { useRouter } from "next/navigation";
import NoData from "../empty-states/no-data";

interface RewardTransactionLog {
  _id: string;
  userId: string;
  adjustType: "add" | "subtract";
  quantity: number;
  reason: string;
  adjustedBy: string;
  createdAt: string;
  updatedAt: string;
  restaurantId: string;
}

interface PointHistoryModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const statusConfig = {
  add: {
    label: "Earned",
    bgColor: "bg-green-100",
    textColor: "text-green-800",
    pointsColor: "text-green-600",
  },
  subtract: {
    label: "Redeemed",
    bgColor: "bg-red-100",
    textColor: "text-red-800",
    pointsColor: "text-red-600",
  },
};

const PAGE_SIZE = 10;

const SkeletonLoader = () => (
  <div className="space-y-3">
    {[1, 2, 3].map((index) => (
      <div
        key={index}
        className="bg-zinc-50 p-3 rounded-lg flex justify-between"
      >
        <div className="space-y-2 w-full">
          <Skeleton className="h-7 w-20" />
          <Skeleton className="h-5 w-32" />
          <Skeleton className="h-4 w-48" />
        </div>
        <Skeleton className="h-7 w-16 ml-4" />
      </div>
    ))}
  </div>
);

const PointHistoryModal: React.FC<PointHistoryModalProps> = ({
  open,
  onOpenChange,
}) => {
  const userId = useSelector(
    (state: RootState) => state?.system?.user?.user?.userId
  );
  const { ref, inView } = useInView();
  const router = useRouter();

  const {
    data,
    isLoading,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    refetch,
  } = useInfiniteQuery({
    queryKey: ["rewardTransactionLogs", userId],
    queryFn: async ({ pageParam = 0 }) => {
      const skip = Math.max(0, pageParam * PAGE_SIZE);
      const response = await UserService.getRewardTransactionLogs(
        userId,
        skip,
        PAGE_SIZE
      );
      return response;
    },
    getNextPageParam: (lastPage) => {
      if (!lastPage?.data) return undefined;

      const currentPage = Math.floor(lastPage.data.skip / PAGE_SIZE);
      const totalPages = Math.ceil(lastPage.data.totalItems / PAGE_SIZE);

      return currentPage < totalPages - 1 ? currentPage + 1 : undefined;
    },
    enabled: false,
  });

  // Fetch initial data when modal opens
  useEffect(() => {
    if (open && userId) {
      refetch();
    }
  }, [open, userId, refetch]);

  // Fetch next page when scrolled to bottom
  useEffect(() => {
    if (inView && hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [inView, hasNextPage, isFetchingNextPage, fetchNextPage]);

  const allTransactionLogs =
    data?.pages.flatMap((page) => page.data.items) || [];

  const handleViewOrderDetails = (orderId: string) => {
    router.push(`/order?orderId=${orderId}`);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle className="font-montserrat font-semibold text-2xl">
            Point History
          </DialogTitle>
        </DialogHeader>
        <ScrollArea className="max-h-[400px]">
          {isLoading ? (
            <SkeletonLoader />
          ) : (
            <div className="space-y-3">
              {allTransactionLogs.map((log, index) => {
                const status = statusConfig[log.adjustType];
                return (
                  <div
                    key={log._id}
                    className="bg-zinc-50 p-3 rounded-lg flex justify-between font-inter"
                  >
                    <div className="space-y-2">
                      <div
                        className={`${status.bgColor} ${status.textColor} w-fit px-2 py-1 rounded-lg text-sm`}
                      >
                        {status.label}
                      </div>
                      <div className="text-zinc-600">
                        {moment(log.createdAt).format("MMM DD, YYYY HH:mm")}
                      </div>
                      {log.reason.includes("order") && (
                        <div
                          className="underline text-primary cursor-pointer hover:text-primary/80"
                          onClick={() => handleViewOrderDetails(log.orderId)}
                        >
                          View Order Details
                        </div>
                      )}
                      {/* <div className="text-zinc-600 text-sm">
                        {log.reason}
                      </div> */}
                    </div>
                    <div
                      className={`${status.pointsColor} font-medium text-lg`}
                    >
                      {log.adjustType === "add" ? "+" : "-"}
                      {log.quantity}
                    </div>
                  </div>
                );
              })}

              {/* Loading more indicator */}
              {isFetchingNextPage && <SkeletonLoader />}

              {/* Intersection observer target */}
              <div ref={ref} className="h-1" />

              {!isLoading && allTransactionLogs.length === 0 && (
                <div className="flex justify-center items-center py-8">
                  <NoData icon="coin" text="No point history available" />
                </div>
              )}
            </div>
          )}
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
};

export default PointHistoryModal;
