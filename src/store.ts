import { configureStore } from "@reduxjs/toolkit";

import * as reducers from './slices'
import { useDispatch } from "react-redux";

const IS_PRODUCTION = process.env.NODE_ENV === 'production'

export const store = configureStore({
  reducer: reducers,
  devTools: !IS_PRODUCTION,
});

export const useAppDispatch = () => useDispatch<AppDispatch>()

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
