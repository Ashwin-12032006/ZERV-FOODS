import React from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";
import { IconRosetteDiscountFilled } from "@tabler/icons-react";
import { ICoupon, DiscountType } from "@/services/coupon.service";
import { useDispatch, useSelector, useStore } from "react-redux";
import {
  setAppliedCoupon,
  clearAppliedCoupon,
} from "@/store/system/system.slice";
import { ORDER_SAGA_ACTIONS } from "@/store/order/order.sagaActions";
import { toast } from "sonner";
import { ConfettiButton } from "../magicui/confetti";
import confetti from "canvas-confetti";

export const CouponCard = ({
  amount,
  title,
  code,
  couponType,
  onApply,
  onRemove,
  isApplied,
  isAuthenticated,
  onSignInRequired,
}: {
  amount: number;
  title: string;
  code: string;
  couponType: DiscountType;
  onApply: () => void;
  onRemove?: () => void;
  isApplied?: boolean;
  isAuthenticated?: boolean;
  onSignInRequired?: () => void;
}) => {
  const handleCopyCode = (e: React.MouseEvent) => {
    e.preventDefault();
    navigator.clipboard.writeText(code);
    toast.success("Coupon code copied to clipboard!");
  };

  const handleApplyWithConfetti = (e: React.MouseEvent) => {
    if (!isAuthenticated) {
      onSignInRequired?.();
      return;
    }

    onApply();
    const rect = e.currentTarget.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    confetti({
      origin: {
        x: x / window.innerWidth,
        y: y / window.innerHeight,
      },
      particleCount: 30,
      spread: 80,
      startVelocity: 40,
      decay: 0.9,
      gravity: 1,
      ticks: 100,
    });
  };

  return (
    <div
      className={`
        flex items-center border rounded-2xl bg-white w-full max-w-[500px] p-3 h-[150px] transition-all
        ${
          isApplied
            ? "border-green-500 border-2"
            : "border-2 border-neutral-200"
        }
      `}
      style={{ boxSizing: "border-box" }}
    >
      <div className="text-primary pr-4">
        <IconRosetteDiscountFilled size={70} color="currentColor" stroke={2} />
      </div>

      <div className="flex flex-col justify-center flex-1 gap-1 font-montserrat border-l-2 border-dashed border-neutral-200 h-full pl-4">
        <div className="font-semibold text-lg sm:text-xl">
          {couponType === "bogo"
            ? "Buy 1, Get 1 Free"
            : couponType === "fixed"
            ? `$${amount}`
            : couponType === "percentage"
            ? `${amount}%`
            : amount}{" "}
          {couponType !== "bogo" && "OFF"}
        </div>
        <div className="font-medium text-sm sm:text-base text-gray-700">
          {title}
        </div>

        <div className="flex md:items-center items-start flex-col md:flex-row justify-between gap-2">
          <div
            onClick={handleCopyCode}
            className="uppercase font-mono text-xs sm:text-sm bg-gray-100 rounded px-2 py-1 w-24 border border-gray-200 text-center cursor-pointer hover:bg-gray-200 transition-colors select-all mt-1"
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") handleCopyCode(e as any);
            }}
          >
            {code}
          </div>

          {isApplied ? (
            <div
              className="mt-1 text-xs sm:text-sm font-semibold cursor-pointer w-fit text-red-600 hover:underline"
              onClick={onRemove}
              tabIndex={0}
              role="button"
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") onRemove && onRemove();
              }}
            >
              Remove Coupon
            </div>
          ) : (
            <div
              className="mt-1 text-xs sm:text-sm font-semibold cursor-pointer w-fit text-primary hover:underline"
              onClick={handleApplyWithConfetti}
              tabIndex={0}
              role="button"
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") handleApplyWithConfetti(e as any);
              }}
            >
              Apply Coupon
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

interface CouponsMenuSliderProps {
  branchId: string;
  coupons: ICoupon[];
  isLoading: boolean;
  error: any;
  isAuthenticated?: boolean;
  onSignInRequired?: () => void;
}

const CouponsMenuSlider: React.FC<CouponsMenuSliderProps> = ({ 
  branchId, 
  coupons, 
  isLoading, 
  error,
  isAuthenticated = false,
  onSignInRequired
}) => {
  const dispatch = useDispatch();
  const store = useStore();
  const appliedCouponCode = useSelector(
    (state: any) => state.system.appliedCouponCode
  );
  const cart = useSelector((state: any) => state.order.cart);

  const appliedCouponIndex = coupons.findIndex(
    (c) => c.couponCode === appliedCouponCode
  );

  return (
    <div className=" flex flex-col gap-6  rounded-lg">
      <div className="flex flex-col gap-4 font-inter w-full">
        <div className="w-full">
          {isLoading ? (
            <div className="text-center py-8 text-zinc-400">
              Loading coupons...
            </div>
          ) : error ? (
            <div className="text-center py-8 text-red-500">
              Failed to load coupons.
            </div>
          ) : (
            <div className="relative">
              <Swiper
                pagination={{ clickable: true }}
                modules={[Pagination]}
                slidesPerView={1}
                spaceBetween={12}
                initialSlide={appliedCouponIndex >= 0 ? appliedCouponIndex : 0}
                breakpoints={{
                  400: {
                    slidesPerView: 1,
                    spaceBetween: 12,
                  },
                  600: {
                    slidesPerView: 1,
                    spaceBetween: 12,
                  },
                  900: {
                    slidesPerView: 1,
                    spaceBetween: 12,
                  },
                  1024: {
                    slidesPerView: 2,
                    spaceBetween: 12,
                  },
                  1200: {
                    slidesPerView: 2,
                    spaceBetween: 12,
                  },
                }}
                watchOverflow={true}
              >
                {coupons.map((c, i, arr) => {
                  const isApplied = c.couponCode === appliedCouponCode;
                  return (
                    <SwiperSlide key={c.couponCode || i}>
                      <CouponCard
                        amount={c.discountValue}
                        title={c.title}
                        code={c.couponCode}
                        couponType={c.discountType}
                        isApplied={isApplied}
                        isAuthenticated={isAuthenticated}
                        onSignInRequired={onSignInRequired}
                        onApply={() => {
                          dispatch(
                            setAppliedCoupon({ couponCode: c.couponCode })
                          );
                          const latestCart = store.getState().order.cart;
                          if (
                            latestCart &&
                            latestCart.items &&
                            latestCart.items.length > 0
                          ) {
                            dispatch({
                              type: ORDER_SAGA_ACTIONS.UPDATE_CART_COUPON,
                              payload: {},
                            });
                          }
                        }}
                        onRemove={() => {
                          dispatch(clearAppliedCoupon());
                          const latestCart = store.getState().order.cart;
                          if (
                            latestCart &&
                            latestCart.items &&
                            latestCart.items.length > 0
                          ) {
                            dispatch({
                              type: ORDER_SAGA_ACTIONS.UPDATE_CART_COUPON,
                              payload: {},
                            });
                          }
                        }}
                      />
                    </SwiperSlide>
                  );
                })}
              </Swiper>
              <div className="absolute bottom-0 left-0 w-full">
                <div className="swiper-pagination"></div>
              </div>
            </div>
          )}
          <style>{`
            .swiper-pagination {
              margin-top: 10px;
              position: static;
            }
          `}</style>
        </div>
      </div>
    </div>
  );
};

export default CouponsMenuSlider;
