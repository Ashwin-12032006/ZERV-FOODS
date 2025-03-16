
import { call, put, select, takeLatest } from 'redux-saga/effects';
import { ORDER_SAGA_ACTIONS } from './order.sagaActions';
import orderSlice from './order.slice';

export const getUser = (state: {system: {user: {user: IUser}}}) =>
  state.system.user.user;
export const getZone = (state: {system: {user: {user: IUser}}}) =>
  state.system.zone;
export const getCartData = (state: {order: {cart: Array<ICartObject>}}) =>
  state.order.cart;
export const getCartUpdateProcessing = (state: {
  order: {cartUpdateProcessing: boolean};
}) => state.order.cartUpdateProcessing;
export const getCartProcessing = (state: {order: {cartProcessing: boolean}}) =>
  state.order.cartProcessing;
export const getUserAddress = (state: {
  system: {userAddress: IUserAddress[]};
}) => state.system.userAddress;

const sleep = (time: any) =>
  new Promise((resolve: any) => setTimeout(() => resolve(), time));

function* getCartInformation(props) {
  try {
    const payload = props?.payload;
    const user: IUserObject = yield select(getUser);
    const cartProcessing: boolean = yield select(getCartProcessing);
    if (cartProcessing) {
      return;
    }
    if (payload?.loader === false) {
      yield put(
        orderSlice.actions.orderConfiguration({
          cartLoading: false,
        }),
      );
    } else {
      yield put(
        orderSlice.actions.orderConfiguration({
          cartLoading: true,
        }),
      );
    }
    const {data}: {data: Array<ICartObject>} = yield call(() =>
      UserService.getCart(user.userId),
    );

    const cartMap: Record<string, IItemDetail> = yield convertCartToMap(data);
    yield put(
      orderSlice.actions.orderConfiguration({
        cartLoading: false,
        cart: data,
        cartMap: cartMap,
        cartUpdateProcessing: false,
      }),
    );
  } catch (error) {
    yield put(
      orderSlice.actions.orderConfiguration({
        cartLoading: false,
        cart: [],
        cartMap: {},
      }),
    );
  }
}

function* updateCartSaga({
  action,
  kitchenId,
  mealType,
  date,
  item,
  availableMealTimes,
  fromCart,
  qty,
  isForceUpdate,
}: {
  action: string;
  kitchenId: string;
}) {
  try {
    const userAddress = yield select(getUserAddress);
    const user: IUser = yield select(getUser);
    const cart: ICart = yield select(getCartData);
    const zone: ICart = yield select(getZone);
    const cartUpdateProcessing: IUserObject = yield select(
      getCartUpdateProcessing,
    );
    if (isNonEmptyArray(cart?.items) || action === 'no-update') {
      //changing immutable cart value to mutable
      let cartPayloadStringify = JSON.stringify(cart ?? {});
      let cartPayload = JSON.parse(cartPayloadStringify);
      if (action === 'no-update') {
        cartPayload = item;
      } else if (action === 'local-update') {
        cartPayload = {
          ...cartPayload,
          ...item,
        };
        return;
      } else if (action === 'append-cart') {
        cartPayload = {
          ...cartPayload,
          ...item,
        };
      } else if (action === 'update-item') {
        cartPayload.items[item?.index] = {
          ...cartPayload.items[item?.index],
          selectedDays: item.selectedDays,
          selectedSessions: item?.selectedSessions,
        };
      } else {
        let itemIndex = cartPayload.items.findIndex(
          (x: IItemDetail) =>
            x?.productId +
              (x?.customizations?.displayMeasurement ||
                String(x?.customizations?.price)) +
              (x?.customizations?.preference ||
                x?.customizations?.snackOption) ===
            item?.productId +
              (item?.customizations?.displayMeasurement ||
                String(item?.customizations?.price)) +
              (item?.customizations?.preference ||
                item?.customizations?.snackOption),
        );
        //if it is new item added to end of the list hi
        if (itemIndex < 0) {
          cartPayload.items.push({
            ...item,
            productId: item?.productId,
            name: item?.name,
            productName: item?.name || item?.productName,
            quantity: isForceUpdate ? qty : 1,
            customizations: item?.customizations,
            selectedSessions: [],
          });
        } else {
          //if existing item increment or decrement the quantity
          if (action === 'add') {
            cartPayload.items[itemIndex].quantity = isForceUpdate
              ? qty
              : (cartPayload.items[itemIndex].quantity ?? 0) + 1;
          } else if (
            action === 'sub' &&
            cartPayload.items[itemIndex].quantity < 2
          ) {
            //if it decreasing quantity get zero remove item from cart
            cartPayload.items = cartPayload.items.filter(
              (cartItem: any, index: any) => {
                return itemIndex !== index;
              },
            );
          } else if (action === 'sub') {
            cartPayload.items[itemIndex].quantity =
              (cartPayload.items[itemIndex].quantity ?? 0) - 1;
          } else if (action === 'update-item') {
            cartPayload.items = {
              ...cartPayload.items,
              ...item,
            };
          }
        }
      }

      const cartMap: Record<string, IItemDetail> = yield convertCartToMap(
        cartPayload,
      );
      yield put(
        orderSlice.actions.orderConfiguration({
          cart: cartPayload,
          cartMap,
        }),
      );

      // if (!cartPayload?.subscriptionId) {
      yield call(() => UserService.putCart(cartPayload, user.userId, true));
      //Throttling
      if (cartPayload?.items.length === 0) {
        DeleteCart();
        yield put(
          orderSlice.actions.orderConfiguration({
            cart: [],
            cartMap: {},
          }),
        );
        return;
      }
      if (!fromCart) {
        yield put(
          orderSlice.actions.orderConfiguration({
            cartProcessing: true,
          }),
        );
      }
      if (!cartUpdateProcessing) {
        yield put(
          orderSlice.actions.orderConfiguration({
            cartUpdateProcessing: true,
          }),
        );
      }
      yield call(() => sleep(500));
      //Api call for update
      yield call(() => UserService.putCart(cartPayload, user.userId));
      // }

      yield put(
        orderSlice.actions.orderConfiguration({
          cartProcessing: false,
          cartUpdateProcessing: false,
        }),
      );
    }
  } catch (error) {
    console.error('Error in updateCartSaga:', error);
    yield put(
      orderSlice.actions.orderConfiguration({
        cartLoading: false,
        cart: [],
        cartMap: {},
      }),
    );
  }
}

function* orderSaga() {
  yield takeLatest(ORDER_SAGA_ACTIONS.GET_CART, getCartInformation);
  yield takeLatest(ORDER_SAGA_ACTIONS.APPEND_CART, updateCartSaga);
}

export default orderSaga; 