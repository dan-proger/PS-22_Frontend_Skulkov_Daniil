import { serverReducer } from './slices/serverSlice.js';
import { configureStore } from '@reduxjs/toolkit';
import { presentationReducer } from './slices/presentationSlice.js';

const store = configureStore({
    reducer: { server: serverReducer, presentation: presentationReducer },
    devTools: import.meta.env.DEV,
});

type RootState = ReturnType<typeof store.getState>;
type AppDispatch = typeof store.dispatch;

export { store };
export type { RootState, AppDispatch };
