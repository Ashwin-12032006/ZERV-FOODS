import { configureStore } from '@reduxjs/toolkit';
import { combineReducers } from 'redux';
import userReducer from './slices/user.slice';
import modalReducer from './slices/modal.slice';
import { FLUSH, PAUSE, PERSIST, persistReducer, persistStore, PURGE, REGISTER, REHYDRATE } from 'redux-persist';
import createSagaMiddleware from 'redux-saga';
import { all, fork } from 'redux-saga/effects';
import createWebStorage from "redux-persist/lib/storage/createWebStorage";

const createNoopStorage = () => {
  return {
    getItem(_key: any) {
      return Promise.resolve(null);
    },
    setItem(_key: any, value: any) {
      return Promise.resolve(value);
    },
    removeItem(_key: any) {
      return Promise.resolve();
    },
  };
};

const storage =
  typeof window !== "undefined"
    ? createWebStorage("local")
    : createNoopStorage();

// Import your slices
import orderSlice from './order/order.slice';
import systemSlice from './system/system.slice';

// Import your sagas
import orderSaga from './order/order.saga';

// Root saga
function* rootSaga() {
  yield all([
    fork(orderSaga),
  ]);
}

// Add a root action type for resetting the entire store
export const RESET_STATE = 'RESET_STATE';

// Root reducer with reset capability
const rootReducer = (state: any, action: any) => {
  if (action.type === RESET_STATE) {
    // Clear persisted storage
    storage.removeItem('persist:root');
    // Return undefined to reset reducers to their initial state
    return undefined;
  }

  // Handle rehydration of stale state keys (like 'restaurants')
  // that are no longer present in the reducer but still exist in the user's local storage
  let cleanedState = state;
  if (state && typeof state === 'object' && !Array.isArray(state)) {
    const knownKeys = ['user', 'order', 'system', 'modal', '_persist'];
    const stateKeys = Object.keys(state);
    const hasUnknownKeys = stateKeys.some(key => !knownKeys.includes(key));

    if (hasUnknownKeys) {
      cleanedState = stateKeys
        .filter(key => knownKeys.includes(key))
        .reduce((obj: any, key) => {
          obj[key] = state[key];
          return obj;
        }, {});
    }
  }

  return combineReducers({
    user: userReducer,
    order: orderSlice.reducer,
    system: systemSlice.reducer,
    modal: modalReducer,
  })(cleanedState, action);
};

// Persist config
const persistConfig = {
  key: 'root',
  storage,
  whitelist: ['order', 'system'],
};

// Create persisted reducer
const persistedReducer = persistReducer(persistConfig, rootReducer);


// Create saga middleware
const sagaMiddleware = createSagaMiddleware();

// Create store
const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }).concat(sagaMiddleware),
});

// Run saga
sagaMiddleware.run(rootSaga);

// Create persistor
const persistor = persistStore(store);

// Export types
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

// Action creators for dispatching saga actions
export const orderActions = {
  getCart: (payload?: any) => ({
    type: 'GET_CART',
    payload
  }),
  appendCart: (params: {
    action: string;
    kitchenId?: string;
    mealType?: string;
    date?: string;
    item?: any;
    availableMealTimes?: any;
    fromCart?: boolean;
    qty?: number;
    isForceUpdate?: boolean;
  }) => ({
    type: 'APPEND_CART',
    ...params
  })
};

// Add this to your exported actions
export const resetStore = () => ({
  type: RESET_STATE
});

export { store, persistor };
