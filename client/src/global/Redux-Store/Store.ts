/**
 * @module global/Redux-Store/Store
 * @description Persisted Redux Toolkit store configuration and typed RootState/AppDispatch exports.
 */
import { configureStore } from "@reduxjs/toolkit";
import uniSportXReducer from "../Redux-actions/actions";
import {
  persistStore,
  persistReducer,
  FLUSH,
  REHYDRATE,
  PAUSE,
  PERSIST,
  PURGE,
  REGISTER,
} from 'redux-persist'
import storage from 'redux-persist/lib/storage'
const persistConfig = {
  key: 'root',
  version: 1,
  storage,
}

const persistedReducer = persistReducer(persistConfig, uniSportXReducer)

export const store = configureStore({
    reducer: {
        uniSportX: persistedReducer,
      },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }),
})

export const persistor = persistStore(store)

export type AppDispatch = typeof store.dispatch
export type RootState = ReturnType<typeof store.getState>
