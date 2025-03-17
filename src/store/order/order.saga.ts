import { call, put, select, takeLatest, delay } from "redux-saga/effects";
import { ORDER_SAGA_ACTIONS } from "./order.sagaActions";
import orderSlice from "./order.slice";
import { Product } from "@/services/menu.service";
import { UserService } from "@/services/user.service";
import systemSlice from "../system/system.slice";

export const getUser = (state: { system: { user: { user: IUser } } }) =>
  state.system.user.user;
export const getZone = (state: { system: { user: { user: IUser } } }) =>
  state.system.zone;
export const getCartData = (state: { order: { cart: any } }) =>
  state.order.cart;
export const getCartUpdateProcessing = (state: {
  order: { cartUpdateProcessing: boolean };
}) => state.order.cartUpdateProcessing;
export const getCartProcessing = (state: {
  order: { cartProcessing: boolean };
}) => state.order.cartProcessing;

export const convertCartToMap = (cart: any) => {
  try {
    const data: Record<string, Product> = {};

    // Convert items array to a map if it exists
    if (cart?.items && Array.isArray(cart.items)) {
      cart.items.forEach((item: any) => {
        const hashMapKey = `${item.productId}${item.branchId || ''}`;
        data[hashMapKey] = item;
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
const DEBOUNCE_DELAY = 500; // 500ms debounce

function* getCartInformation(props: { payload: any }) {
  try {
    const payload = props?.payload;
    const user: IUserObject = yield select(getUser);
    
    // Ensure userId exists
    if (!user?.userId) {
      yield put(systemSlice.actions.ensureUserId());
      // Get the updated user with userId
      const updatedUser: IUserObject = yield select(getUser);
      if (!updatedUser?.userId) {
        throw new Error("Failed to generate user ID");
      }
    }
    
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
    const { data }: { data: Array<anyObject> } = yield call(() =>
      UserService.getCart(user.userId)
    );

    const cartMap: Record<string, Product> = yield convertCartToMap(data);
    yield put(
      orderSlice.actions.orderConfiguration({
        cartLoading: false,
        cart: {},
        cartMap: cartMap,
        cartUpdateProcessing: false,
      })
    );
  } catch (error) {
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
  payload: { action, item, branchId, qty },
}: {
  payload: {
    action: "add" | "sub";
    item: Product;
    branchId: string;
    qty: number;
  };
}) {
  try {
    const cart: any = yield select(getCartData);
    const cartUpdateProcessing: boolean = yield select(getCartUpdateProcessing);
    const user: IUserObject = yield select(getUser);
    
    // Ensure userId exists
    if (!user?.userId) {
      yield put(systemSlice.actions.ensureUserId());
      // Get the updated user with userId
      const updatedUser: IUserObject = yield select(getUser);
      if (!updatedUser?.userId) {
        throw new Error("Failed to generate user ID");
      }
    }
    
    // if (cartUpdateProcessing) return;

    let cartPayload = JSON.parse(
      JSON.stringify(
        cart ?? {
          items: [],
          branchId: branchId,
        }
      )
    );

    if (!Array.isArray(cartPayload.items)) {
      // Convert existing hashmap to array if needed
      if (cartPayload.items && typeof cartPayload.items === 'object') {
        cartPayload.items = Object.values(cartPayload.items);
      } else {
        cartPayload.items = [];
      }
    }
    
    if (!cartPayload?.branchId) {
      cartPayload.branchId = branchId;
    }

    const hashMapKey = `${item.productId}${branchId}`;
    const existingItemIndex = cartPayload.items.findIndex((cartItem: any) => 
      cartItem.productId === item.productId && cartItem.branchId === branchId
    );

    // Handle quantity based on action
    if (existingItemIndex === -1) {
      // Item not in cart
      if (action === "add") {
        // New item - start with quantity 1
        cartPayload.items.push({
          ...item,
          quantity: 1,
          branchId,
        });
      }
      // Ignore 'sub' action for non-existent items
    } else {
      // Item exists in cart
      const currentQty = cartPayload.items[existingItemIndex].quantity || 0;
      
      if (action === "add") {
        cartPayload.items[existingItemIndex].quantity = currentQty + 1;
      } else if (action === "sub") {
        if (currentQty <= 1) {
          // Remove item if quantity would become 0
          cartPayload.items.splice(existingItemIndex, 1);
        } else {
          // Decrease quantity
          cartPayload.items[existingItemIndex].quantity = currentQty - 1;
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
      // Items are already in array format, just use directly
      const apiPayload = {
        branchId: cartPayload.branchId,
        orderType: cartPayload.orderType || "delivery",
        items: cartPayload.items.map((item: any) => ({
          productId: item.productId,
          quantity: item.quantity,
          modifierGroups: item.modifierGroups || []
        })),
        deliveryTipAmount: cartPayload.deliveryTipAmount || 0
      };
      
      // Call API to update cart in backend using the UserService
      yield call(() => UserService.updateCart(user.userId, apiPayload));

      // Set processing back to false after operation is complete
      yield put(
        orderSlice.actions.orderConfiguration({
          cartUpdateProcessing: false,
        })
      );
    }
  } catch (error) {
    console.error("Error in updateCartSaga:", error);
    yield put(
      orderSlice.actions.orderConfiguration({
        cartUpdateProcessing: false,
      })
    );
  }
}

function* updateCartItemSaga({
  payload: { item, branchId },
}: {
  payload: {
    item: Product;
    branchId: string;
  };
}) {
  try {
    const cart: any = yield select(getCartData);
    const cartUpdateProcessing: boolean = yield select(getCartUpdateProcessing);
    const user: IUserObject = yield select(getUser);
    
    // Ensure userId exists
    if (!user?.userId) {
      yield put(systemSlice.actions.ensureUserId());
      // Get the updated user with userId
      const updatedUser: IUserObject = yield select(getUser);
      if (!updatedUser?.userId) {
        throw new Error("Failed to generate user ID");
      }
    }
    
    // if (cartUpdateProcessing) return;

    let cartPayload = JSON.parse(
      JSON.stringify(
        cart ?? {
          items: [],
          branchId: branchId,
        }
      )
    );

    if (!Array.isArray(cartPayload.items)) {
      // Convert existing hashmap to array if needed
      if (cartPayload.items && typeof cartPayload.items === 'object') {
        cartPayload.items = Object.values(cartPayload.items);
      } else {
        cartPayload.items = [];
      }
    }

    const existingItemIndex = cartPayload.items.findIndex((cartItem: any) => 
      cartItem.productId === item.productId && cartItem.branchId === branchId
    );

    // Only update if item exists in cart
    if (existingItemIndex !== -1) {
      // Preserve the existing quantity
      const currentQty = cartPayload.items[existingItemIndex].quantity || 0;

      // Update item with new details but keep the same quantity
      cartPayload.items[existingItemIndex] = {
        ...item,
        quantity: currentQty,
        branchId
      };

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

      // Items are already in array format, just use directly
      const apiPayload = {
        branchId: cartPayload.branchId,
        orderType: cartPayload.orderType || "delivery",
        items: cartPayload.items.map((item: any) => ({
          productId: item.productId,
          quantity: item.quantity,
          modifierGroups: item.modifierGroups || []
        })),
        deliveryTipAmount: cartPayload.deliveryTipAmount || 0
      };
      
      // Call API to update cart in backend using the UserService
      yield call(() => UserService.updateCart(user.userId, apiPayload));

      // Set processing back to false after operation is complete
      yield put(
        orderSlice.actions.orderConfiguration({
          cartUpdateProcessing: false,
        })
      );

      return true; // Return success
    }

    return false; // Item not in cart
  } catch (error) {
    console.error("Error in updateCartItemSaga:", error);
    yield put(
      orderSlice.actions.orderConfiguration({
        cartUpdateProcessing: false,
      })
    );
    return false;
  }
}

function* orderSaga() {
  yield takeLatest(ORDER_SAGA_ACTIONS.GET_CART, getCartInformation);
  yield takeLatest(ORDER_SAGA_ACTIONS.APPEND_CART, updateCartSaga);
  yield takeLatest(ORDER_SAGA_ACTIONS.UPDATE_CART_ITEM, updateCartItemSaga);
}

export default orderSaga;
