import React from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";
import { IconRosetteDiscountFilled } from "@tabler/icons-react";
import { useQuery } from "@tanstack/react-query";
import { CouponService, ICoupon } from "@/services/coupon.service";
import { useDispatch, useSelector, useStore } from "react-redux";
import { setAppliedCoupon, clearAppliedCoupon } from "@/store/system/system.slice";
import { ORDER_SAGA_ACTIONS } from "@/store/order/order.sagaActions";

const CouponCard = ({
  amount,
  title,
  code,
  couponType,
  onApply,
  onRemove,
  isApplied,
}: {
  amount: number;
  title: string;
  code: string;
  couponType: any;
  onApply: () => void;
  onRemove?: () => void;
  isApplied?: boolean;
}) => (
  <div
    className={`
      flex items-center border rounded-2xl bg-white
      min-w-[300px] max-w-[390px] w-full p-4 gap-4
      h-[160px] sm:h-[170px] md:h-[180px] transition-all
      ${isApplied ? "border-green-500 shadow-[0_0_0_2px_rgba(34,197,94,0.2)]" : "border-gray-300"}
    `}
    style={{ boxSizing: "border-box" }}
  >
    <div
      className="flex-shrink-0 flex items-center justify-center text-primary"
      style={{ width: 64, height: 64 }}
    >
      <IconRosetteDiscountFilled size={64} color="currentColor" stroke={2} />
    </div>

    <div className="flex items-stretch h-full py-4">
      <div className="border-l-2 border-dashed border-gray-300 mx-2 h-full " />
    </div>

    <div className="flex flex-col justify-center flex-1 gap-1">
      <div className="font-semibold text-lg sm:text-xl">
        {couponType === "fixed"
          ? `$${amount}`
          : couponType === "percentage"
          ? `${amount}%`
          : amount}{" "}
        OFF
      </div>
      <div className="font-medium text-sm sm:text-base text-gray-700">
        {title}
      </div>

      <input
        type="text"
        value={code}
        readOnly
        className="uppercase font-mono text-xs sm:text-sm bg-gray-100 rounded px-2 py-1 w-24 border border-gray-200 text-center select-all mt-1"
        maxLength={8}
      />

      {isApplied ? (
        <div
          className="mt-1 text-xs sm:text-sm font-semibold cursor-pointer w-fit text-green-600"
          onClick={onRemove}
          tabIndex={0}
          role="button"
          onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') onRemove && onRemove(); }}
        >
          Remove Coupon
        </div>
      ) : (
        <div
          className="mt-1 text-xs sm:text-sm font-semibold cursor-pointer w-fit text-primary"
          onClick={onApply}
          tabIndex={0}
          role="button"
          onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') onApply(); }}
        >
          Apply Coupon
        </div>
      )}
    </div>
  </div>
);

const CouponsMenuSlider = ({ branchId }: { branchId: string }) => {
  const { data, isLoading, error } = useQuery({
    queryKey: ["coupons", branchId],
    queryFn: () =>
      branchId
        ? CouponService.getAllCoupons(branchId)
        : Promise.resolve({ data: { items: [] } }),
    enabled: !!branchId,
    refetchOnWindowFocus: false,
  });

  const coupons: ICoupon[] = data?.data?.items || [];

  const dispatch = useDispatch();
  const store = useStore();
  const appliedCouponCode = useSelector((state: any) => state.system.appliedCouponCode);
  const cart = useSelector((state: any) => state.order.cart);

  // Hide the slider if there are no coupons and not loading/error
  if (!isLoading && !error && coupons.length === 0) {
    return null;
  }

  return (
    <div className="bg-white flex flex-col gap-6 p-4 rounded-lg">
      <div className="flex flex-col gap-4 font-inter w-full">
        <div className="flex-col gap-2 ">
          <h4 className="font-montserrat text-3xl font-semibold">
            Coupons & Discounts
          </h4>
        </div>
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
            <Swiper
              pagination={{ clickable: true }}
              modules={[Pagination]}
              spaceBetween={16}
              slidesPerView={1}
              slidesOffsetBefore={16}
              slidesOffsetAfter={16}
              breakpoints={{
                400: {
                  slidesPerView: 1,
                  spaceBetween: 12,
                  slidesOffsetBefore: 12,
                  slidesOffsetAfter: 12,
                },
                600: {
                  slidesPerView: 2,
                  spaceBetween: 14,
                  slidesOffsetBefore: 14,
                  slidesOffsetAfter: 14,
                },
                900: {
                  slidesPerView: 2,
                  spaceBetween: 12,
                  slidesOffsetBefore: 12,
                  slidesOffsetAfter: 12,
                },
                1024: {
                  slidesPerView: 3,
                  spaceBetween: 12,
                  slidesOffsetBefore: 12,
                  slidesOffsetAfter: 12,
                },
                1200: {
                  slidesPerView: 3,
                  spaceBetween: 24,
                  slidesOffsetBefore: 24,
                  slidesOffsetAfter: 24,
                },
              }}
              watchOverflow={true}
              style={{ paddingBottom: "8px" }}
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
                      onApply={() => {
                        dispatch(setAppliedCoupon({ couponCode: c.couponCode }));
                        const latestCart = store.getState().order.cart;
                        if (latestCart && latestCart.items && latestCart.items.length > 0) {
                          dispatch({
                            type: ORDER_SAGA_ACTIONS.UPDATE_CART_COUPON,
                            payload: {}, // no need for extra payload, saga will pick coupon code from state
                          });
                        }
                      }}
                      onRemove={() => {
                        dispatch(clearAppliedCoupon());
                        const latestCart = store.getState().order.cart;
                        if (latestCart && latestCart.items && latestCart.items.length > 0) {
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
          )}
          <style>{`
            .swiper-pagination {
              margin-top: 16px;
              position: static;
            }
          `}</style>
        </div>
      </div>
    </div>
  );
};

export default CouponsMenuSlider;
