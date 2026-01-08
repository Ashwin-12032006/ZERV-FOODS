import { call, put, select, takeLatest, delay } from "redux-saga/effects";
import { ORDER_SAGA_ACTIONS } from "./order.sagaActions";
import orderSlice from "./order.slice";
import { Product } from "@/services/menu.service";
import { UserService } from "@/services/user.service";
import systemSlice, { setAppliedCoupon, clearAppliedCoupon, ensureUserId, IUser } from "../system/system.slice";
import { nanoid } from 'nanoid';
import axios from 'axios';
import { RootState } from "@/store/store";
import { current } from "@reduxjs/toolkit";
import { toast } from 'sonner';

type anyObject = any;
type IUserObject = any;

export const getUser = (state: { system: { user: { user: IUser } } }) =>
  state.system.user.user;
export const getZone = (state: { system: { zone: any } }) =>
  state.system.zone;
export const getCartData = (state: { order: { cart: any } }) =>
  state.order.cart;
export const getCartUpdateProcessing = (state: {
  order: { cartUpdateProcessing: boolean };
}) => state.order.cartUpdateProcessing;
export const getCartProcessing = (state: {
  order: { cartProcessing: boolean };
}) => state.order.cartProcessing;
export const getSelectedOrderType = (state: {
  order: { orderType: string };
}) => state.order.orderType;
export const getSelectedOrderData = (state: {
  order: { selectedOrder: any };
}) => state.order.selectedOrder;

function* handleCartErrorAndRefresh(error: any) {
  // Check for error response and code
  const code = error?.response?.data?.errorCode;
  const message = error?.response?.data?.message || error?.message;

  // Handle address required error specifically
  if (message && String(message).toLowerCase().includes("address is required")) {
    toast.error("Please set a delivery address first");
    return true;
  }

  if (["US400104", "US400103", "US400102"].includes(code)) {
    // Show toast with error message
    toast.error(message || "Cart error occurred");

    // Clear coupon code in Redux
    yield put(clearAppliedCoupon());

    // Fetch the latest cart from backend
    yield put({
      type: ORDER_SAGA_ACTIONS.GET_CART,
      payload: { loader: true },
    });
    // Set couponApplying to false on error
    yield put(orderSlice.actions.setCouponApplying(false));
    return true;
  }

  if (message) {
    toast.error(message);
  }

  return false;
}


const convertCartToMap = (cart: any) => {
  try {
    const data: Record<string, Product> = {};

    // Convert items array to a map if it exists
    if (cart?.items && Array.isArray(cart.items)) {
      cart.items.forEach((item: any) => {
        const hashMapKey = item.productId;
        const itemQuantity = Number(item.quantity) || 0;
        if (data[hashMapKey]) {
          (data[hashMapKey] as any).quantity += itemQuantity;
        } else {
          data[hashMapKey] = Object.assign({}, item);
          (data[hashMapKey] as any).quantity = itemQuantity;
        }
        data[item?.cartItemId] = Object.assign({}, item);
        (data[item?.cartItemId] as any).quantity = itemQuantity;
      });
      return data;
    }

    return data;
  } catch (error) {
    console.error("Error converting cart to map:", error);
    return {};
  }
};

// Add a debounce delay constant (in milliseconds)
const DEBOUNCE_DELAY = 900; // 500ms debounce

// Create a variable to store the current cancel token
let currentCancelToken: any = null;

// Helper function to check if two items match exactly (including modifiers)
const areItemsExactMatch = (item1: any, item2: any): boolean => {
  // First check productId
  if (item1.productId !== item2.productId) {
    return false;
  }

  // Check IsAddedFromRewards
  if (!!item1.IsAddedFromRewards !== !!item2.IsAddedFromRewards) {
    return false;
  }

  // Check special instructions - normalize undefined, null, and empty string
  const instructions1 = item1.specialInstructions || "";
  const instructions2 = item2.specialInstructions || "";
  if (instructions1 !== instructions2) {
    return false;
  }

  // Get modifier groups from both items
  const groups1 = item1.modifierGroups || [];
  const groups2 = item2.modifierGroups || [];

  // If different number of modifier groups, they don't match
  if (groups1.length !== groups2.length) {
    return false;
  }

  // Check each modifier group
  for (const group1 of groups1) {
    // Find matching group in item2
    const group2 = groups2.find((g: any) => g.modifierGroupId === group1.modifierGroupId);

    // If group not found, they don't match
    if (!group2) {
      return false;
    }

    // Get options from both groups
    const options1 = group1.options || [];
    const options2 = group2.options || [];

    // If different number of options, they don't match
    if (options1.length !== options2.length) {
      return false;
    }

    // Check each option
    for (const option1 of options1) {
      // Find matching option in group2
      const option2 = options2.find((o: any) => o.optionId === option1.optionId);

      // If option not found, they don't match
      if (!option2) {
        return false;
      }
    }
  }

  return true;
};

function* getCartInformation(props: any): Generator<any, void, any> {
  try {
    const payload = props?.payload;
    const user: any = yield select(getUser);

    const cartProcessing: boolean = yield select(getCartProcessing);
    if (cartProcessing) {
      return;
    }
    if (payload?.loader === false) {
      yield put(
        orderSlice.actions.orderConfiguration({
          cartLoading: false,
        })
      );
    } else {
      yield put(
        orderSlice.actions.orderConfiguration({
          cartLoading: true,
        })
      );
    }
    const { data }: any = yield call(() =>
      UserService.getCart(user.userId)
    );

    const cartMap: Record<string, Product> = yield convertCartToMap(data);
    yield put(
      orderSlice.actions.orderConfiguration({
        cartLoading: false,
        cart: data,
        cartMap: cartMap,
        cartUpdateProcessing: false,
        orderDate: (data as any)?.orderDate,
        orderTime: (data as any)?.orderTime,
        orderType: (data as any)?.orderType,
      })
    );
    yield put(
      (data as any)?.couponCode
        ? setAppliedCoupon({ couponCode: (data as any).couponCode })
        : clearAppliedCoupon()
    );
  } catch (error) {
    console.error("Error in getCartInformation:", error);
    yield put(
      orderSlice.actions.orderConfiguration({
        cartLoading: false,
        cart: {},
        cartMap: {},
      })
    );
  }
}

function* updateCartSaga({
  payload: { action, item, branchId, qty, orderType, existingItemIndex },
}: any): Generator<any, any, any> {
  try {
    // Cancel any existing request
    if (currentCancelToken) {
      currentCancelToken.cancel('New request started');
    }

    // Create a new cancel token for this request
    currentCancelToken = axios.CancelToken.source();

    const cart: any = yield select(getCartData);
    const cartUpdateProcessing: boolean = yield select(getCartUpdateProcessing);
    const user: IUserObject = yield select(getUser);
    // Get selectedOrderType from Redux state
    const selectedOrderType: string = yield select(getSelectedOrderType);
    // Get selectedOrder data (date and time) from Redux state
    const selectedOrder: {
      date: string | null;
      time: { open: string | null; closed: string | null } | null;
    } = yield select(getSelectedOrderData);
    // Get customer info from Redux state
    const customerInfo = yield select((state: RootState) => state.system.customerInfo);
    // Get applied coupon from Redux state
    const appliedCouponCode = yield select((state: RootState) => state.system.appliedCouponCode);

    // Format the orderTime object to change keys from open/closed to from/to
    const formattedOrderTime = selectedOrder?.time
      ? {
        from: selectedOrder.time.open,
        to: selectedOrder.time.closed,
      }
      : null;

    // Ensure userId exists
    if (!user?.userId) {
      yield put(systemSlice.actions.ensureUserId());
      // Get the updated user with userId
      const updatedUser: IUserObject = yield select(getUser);
      if (!updatedUser?.userId) {
        throw new Error("Failed to generate user ID");
      }
    }

    let cartPayload = JSON.parse(
      JSON.stringify(
        cart ?? {
          items: [],
          branchId: branchId,
          orderType: selectedOrderType || "pickup",
        }
      )
    );

    // Special case for updating only the order type
    if (action === "updateOrderType" && orderType) {
      cartPayload.orderType = orderType;

      // Set processing state to true and update local cart immediately
      yield put(
        orderSlice.actions.orderConfiguration({
          cart: cartPayload,
          cartUpdateProcessing: true,
        })
      );

      // Add debounce delay before making API call
      yield delay(DEBOUNCE_DELAY);

      // Only update if there are items in the cart
      if (cartPayload.items && cartPayload.items.length > 0) {
        // Validate delivery address
        if (cartPayload.orderType === "delivery" && !customerInfo?.address?.streetAddress) {
          toast.error("Please add a delivery address first.");
          yield put(orderSlice.actions.orderConfiguration({
            cartUpdateProcessing: false,
          }));
          return false;
        }

        const apiPayload: any = {
          branchId: cartPayload.branchId,
          orderType: cartPayload.orderType,
          items: Array.isArray(cartPayload.items)
            ? cartPayload.items.map((item: any) => ({
              productId: item.productId,
              quantity: Number(item.quantity) || 0,
              modifierGroups: item.modifierGroups || [],
              IsAddedFromRewards: item?.IsAddedFromRewards,
              cartItemId: item?.cartItemId,
              specialInstructions: item?.specialInstructions || null,
            }))
            : Object.values(cartPayload.items).map((item: any) => ({
              productId: item.productId,
              quantity: Number(item.quantity) || 0,
              modifierGroups: item.modifierGroups || [],
              IsAddedFromRewards: item?.IsAddedFromRewards,
              cartItemId: item?.cartItemId,
              specialInstructions: item?.specialInstructions || null,
            })),
          deliveryTipAmount: cartPayload.deliveryTipAmount || 0,
          couponCode: appliedCouponCode === undefined ? null : appliedCouponCode,
        };

        // Only add date/time if they're not null
        if (selectedOrder?.date) {
          apiPayload.orderDate = selectedOrder.date;
        }

        if (
          formattedOrderTime &&
          formattedOrderTime.from &&
          formattedOrderTime.to
        ) {
          apiPayload.orderTime = formattedOrderTime;
        }

        // Add address if order type is delivery and address exists in customer info
        if (cartPayload.orderType === "delivery" && customerInfo?.address) {
          apiPayload.address = {
            apartment: customerInfo.address.apartment || "",
            streetAddress: customerInfo.address.streetAddress || "",
            city: customerInfo.address.city || "",
            zipCode: customerInfo.address.zipCode || "",
            location: customerInfo.location
          };
        }

        // Call API to update cart in backend using the UserService with cancel token
        const { data } = yield call(() =>
          UserService.updateCart(user.userId, apiPayload, currentCancelToken.token)
        );

        // Check for couponError in response and show as normal toast
        if (data?.couponError) {
          toast.error(data.couponError);
        }

        // Always update coupon info in system slice from response (even if null)
        yield put(
          data?.couponCode
            ? setAppliedCoupon({ couponCode: data.couponCode })
            : clearAppliedCoupon()
        );

        // Rebuild cartMap from the API response
        const updatedCartMap: Record<string, Product> = yield convertCartToMap(data);

        // Set processing back to false after operation is complete
        yield put(
          orderSlice.actions.orderConfiguration({
            cart: data,
            cartMap: updatedCartMap,
            cartUpdateProcessing: false,
          })
        );
      }

      // Set processing back to false after operation is complete
      yield put(
        orderSlice.actions.orderConfiguration({
          cartUpdateProcessing: false,
        })
      );

      // Clear the cancel token after successful completion
      currentCancelToken = null;

      return true;
    }

    // For other actions, continue with the existing logic
    // Always set the orderType from Redux state or from payload
    cartPayload.orderType = selectedOrderType;

    if (!Array.isArray(cartPayload.items)) {
      // Convert existing hashmap to array if needed
      if (cartPayload.items && typeof cartPayload.items === "object") {
        cartPayload.items = Object.values(cartPayload.items);
      } else {
        cartPayload.items = [];
      }
    }

    if (!cartPayload?.branchId && branchId) {
      cartPayload.branchId = branchId;
    }

    // Item-related operations require the item to be defined
    if (!item) {
      return false;
    }

    if (typeof existingItemIndex !== 'number' || existingItemIndex === undefined || existingItemIndex === null) {
      existingItemIndex = -1;
      // existingItemIndex = cartPayload.items.findIndex(
      //   (cartItem: any) => cartItem.productId === item.productId
      // );
    }

    if (existingItemIndex === -1) {
      existingItemIndex = cartPayload.items.findIndex(
        (cartItem: any) => areItemsExactMatch(cartItem, item)
      );

      // Fallback: Check by cartItemId if exact match failed but we have an ID
      if (existingItemIndex === -1 && item.cartItemId) {
        existingItemIndex = cartPayload.items.findIndex(
          (cartItem: any) => cartItem.cartItemId === item.cartItemId
        );
      }

      if (existingItemIndex !== -1) {
        // Found item by search, continue to main logic
      }
    }

    // Handle actions
    if (action === "update") {
      // Only update if item exists in cart
      if (existingItemIndex !== -1) {
        // Preserve the existing quantity and nanoId
        const currentQty = cartPayload.items[existingItemIndex].quantity || 0;
        // Update item with new details but keep the same quantity and nanoId
        cartPayload.items[existingItemIndex] = {
          ...item,
          quantity: qty ?? currentQty, // Preserve existing nanoId
        };
      } else {
        // Item not in cart, can't update
        return false;
      }
    } else if (existingItemIndex === -1) {
      // Item not in cart
      if (action === "add") {
        // New item - start with quantity equal to delta (qty)
        cartPayload.items.push({
          ...item,
          quantity: qty ?? 1, // Use qty as initial value (delta)
        });
      }
      // Ignore 'sub' action for non-existent items
    } else {
      // Item exists in cart
      const currentQty = cartPayload.items[existingItemIndex].quantity || 0;

      if (action === "add") {
        // Treat qty as delta
        cartPayload.items[existingItemIndex].quantity = currentQty + (qty ?? 1);
      } else if (action === "sub") {
        // Treat qty as delta
        const delta = qty ?? 1;
        if (currentQty <= delta) {
          // Remove item if quantity would become <= 0
          cartPayload.items.splice(existingItemIndex, 1);
        } else {
          // Decrease quantity
          cartPayload.items[existingItemIndex].quantity = currentQty - delta;
        }
      }
    }

    // Check if this is the last item being removed
    const isCartEmpty = cartPayload.items.length === 0;

    // Update cartMap
    const cartMap: Record<string, Product> = yield convertCartToMap(
      cartPayload
    );

    // Set processing state to true and update local cart immediately
    yield put(
      orderSlice.actions.orderConfiguration({
        cart: cartPayload,
        cartMap,
        cartUpdateProcessing: true,
      })
    );

    // Add debounce delay before making API call
    yield delay(DEBOUNCE_DELAY);

    if (isCartEmpty && action === "sub") {
      // Clear cart in backend if last item was removed
      // We don't wait for the response as requested
      UserService.clearCart(user.userId);

      // Empty the cart immediately without waiting for API response
      yield put(
        orderSlice.actions.orderConfiguration({
          cart: { items: [], branchId: branchId },
          cartMap: {},
          cartUpdateProcessing: false,
        })
      );
    } else {
      // Validate delivery address for final update
      if (cartPayload.orderType === "delivery" && !customerInfo?.address?.streetAddress) {
        toast.error("Please add a delivery address first.");
        yield put(orderSlice.actions.orderConfiguration({
          cartUpdateProcessing: false,
        }));
        return false;
      }

      const apiPayload: any = {
        branchId: cartPayload.branchId,
        orderType: cartPayload.orderType || selectedOrderType || "pickup",
        items: cartPayload.items.map((item: any) => ({
          ...item,
          quantity: Number(item.quantity) || 0,
          modifierGroups: item.modifierGroups || [],
          IsAddedFromRewards: item?.IsAddedFromRewards,
          specialInstructions: item?.specialInstructions || null,
        })),
        deliveryTipAmount: cartPayload.deliveryTipAmount || 0,
        couponCode: appliedCouponCode === undefined ? null : appliedCouponCode,
      };

      // Only add date/time if they're not null
      if (selectedOrder?.date) {
        apiPayload.orderDate = selectedOrder.date;
      }

      if (
        formattedOrderTime &&
        formattedOrderTime.from &&
        formattedOrderTime.to
      ) {
        apiPayload.orderTime = formattedOrderTime;
      }

      if (apiPayload.orderType === "delivery" && customerInfo?.address) {
        apiPayload.address = {
          apartment: customerInfo.address.apartment || "",
          streetAddress: customerInfo.address.streetAddress || "",
          city: customerInfo.address.city || "",
          zipCode: customerInfo.address.zipCode || "",
          location: customerInfo.location
        };
      }

      // Call API to update cart in backend using the UserService with cancel token
      const { data } = yield call(() =>
        UserService.updateCart(user.userId, apiPayload, currentCancelToken.token)
      );

      // Check for couponError in response and show as normal toast
      if (data?.couponError) {
        toast.error(data.couponError);
      }

      // Always update coupon info in system slice from response (even if null)
      yield put(
        data?.couponCode
          ? setAppliedCoupon({ couponCode: data.couponCode })
          : clearAppliedCoupon()
      );


      // Rebuild cartMap from the API response
      const updatedCartMap: Record<string, Product> = yield convertCartToMap(data);

      // Set processing back to false after operation is complete
      yield put(
        orderSlice.actions.orderConfiguration({
          cart: data,
          cartMap: updatedCartMap,
          cartUpdateProcessing: false,
        })
      );
    }

    // Clear the cancel token after successful completion
    currentCancelToken = null;

    // Return success for update action
    return action === "update" ? true : undefined;
  } catch (error) {
    // If it's a cancel token error, just return without doing anything
    if (axios.isCancel(error)) {
      return;
    }

    console.error("Error in updateCartSaga:", error);
    yield put(
      orderSlice.actions.orderConfiguration({
        cartUpdateProcessing: false,
      })
    );
    const handled = yield* handleCartErrorAndRefresh(error);
    if (handled) return false;



    // Fetch the latest cart state after error
    yield put({
      type: ORDER_SAGA_ACTIONS.GET_CART,
      payload: { loader: true },
    });

    return false;
  }
}

function* updateCartCouponSaga(): Generator<any, any, any> {
  try {
    const cart: any = yield select(getCartData);
    const user: IUserObject = yield select(getUser);
    const selectedOrderType: string = yield select(getSelectedOrderType);
    const selectedOrder: {
      date: string | null;
      time: { open: string | null; closed: string | null } | null;
    } = yield select(getSelectedOrderData);
    const customerInfo = yield select((state: RootState) => state.system.customerInfo);
    const appliedCouponCode = yield select((state: RootState) => state.system.appliedCouponCode);

    let cartPayload = JSON.parse(
      JSON.stringify(
        cart ?? {
          items: [],
        }
      )
    );

    cartPayload.orderType = selectedOrderType;

    if (!Array.isArray(cartPayload.items)) {
      if (cartPayload.items && typeof cartPayload.items === "object") {
        cartPayload.items = Object.values(cartPayload.items);
      } else {
        cartPayload.items = [];
      }
    }

    const apiPayload: any = {
      branchId: cartPayload.branchId,
      orderType: cartPayload.orderType || "delivery",
      items: cartPayload.items.map((item: any) => ({
        ...item,
        quantity: Number(item.quantity) || 0,
        modifierGroups: item.modifierGroups || [],
        IsAddedFromRewards: item?.IsAddedFromRewards,
      })),
      deliveryTipAmount: cartPayload.deliveryTipAmount || 0,
      couponCode: appliedCouponCode === undefined ? null : appliedCouponCode,
    };

    if (selectedOrder?.date) {
      apiPayload.orderDate = selectedOrder.date;
    }
    if (
      selectedOrder?.time &&
      selectedOrder.time.open &&
      selectedOrder.time.closed
    ) {
      apiPayload.orderTime = {
        from: selectedOrder.time.open,
        to: selectedOrder.time.closed,
      };
    }
    if (apiPayload.orderType === "delivery" && customerInfo?.address) {
      apiPayload.address = {
        apartment: customerInfo.address.apartment || "",
        streetAddress: customerInfo.address.streetAddress || "",
        city: customerInfo.address.city || "",
        zipCode: customerInfo.address.zipCode || "",
        location: customerInfo.location
      };
    }

    const { data } = yield call(() =>
      UserService.updateCart(user.userId, apiPayload)
    );

    // Check for couponError in response and show as normal toast
    if (data?.couponError) {
      toast.error(data.couponError);
    }

    // Always update coupon info in system slice from response (even if null)
    yield put(
      data?.couponCode
        ? setAppliedCoupon({ couponCode: data.couponCode })
        : clearAppliedCoupon()
    );

    // Only show success message if there's no couponError
    if (data?.couponCode != null && !data?.couponError) {
      toast.success("Coupon Applied Successfully");
    }

    // Rebuild cartMap from the API response
    const updatedCartMap: Record<string, Product> = yield convertCartToMap(data);

    yield put(
      orderSlice.actions.orderConfiguration({
        cart: data,
        cartMap: updatedCartMap,
        cartUpdateProcessing: false,
      })
    );
    // Set couponApplying to false on success
    yield put(orderSlice.actions.setCouponApplying(false));
    // Set removingCoupon to false on success
    yield put(orderSlice.actions.setRemovingCoupon(false));
  } catch (error) {
    const handled = yield* handleCartErrorAndRefresh(error);
    if (handled) return false;
    yield put(
      orderSlice.actions.orderConfiguration({
        cartUpdateProcessing: false,
      })
    );
    // Set couponApplying to false on error
    yield put(orderSlice.actions.setCouponApplying(false));
    // Set removingCoupon to false on error
    yield put(orderSlice.actions.setRemovingCoupon(false)); // Set removingCoupon to false on error
  }
}

function* orderSaga() {
  yield takeLatest(ORDER_SAGA_ACTIONS.GET_CART as any, getCartInformation);
  yield takeLatest(ORDER_SAGA_ACTIONS.APPEND_CART as any, updateCartSaga);
  yield takeLatest(ORDER_SAGA_ACTIONS.UPDATE_CART_ITEM as any, updateCartSaga);
  yield takeLatest(ORDER_SAGA_ACTIONS.UPDATE_CART_COUPON as any, updateCartCouponSaga);
}

export default orderSaga;
