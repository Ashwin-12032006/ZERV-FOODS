import { configureStore } from '@reduxjs/toolkit';
import storage from 'redux-persist/lib/storage'; // Use localStorage as default
import { persistReducer, persistStore } from 'redux-persist';
import { combineReducers } from 'redux';
import userReducer from './slices/user.slice';
import { FLUSH, PAUSE, PERSIST, PURGE, REGISTER, REHYDRATE } from 'redux-persist';

// 1. Configure persist settings
const persistConfig = {
  key: 'root', // Key for local storage
  storage,     // Storage type (can be sessionStorage, AsyncStorage, etc.)
};

// 2. Combine reducers
const rootReducer = combineReducers({
  user: userReducer, // Example reducer
});

// 3. Create persisted reducer
const persistedReducer = persistReducer(persistConfig, rootReducer);

// 4. Configure store
const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }),
});

// 5. Create persistor
const persistor = persistStore(store);

export { store, persistor };
