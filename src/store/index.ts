import { combineReducers, configureStore, type UnknownAction } from '@reduxjs/toolkit';
import { presentationReducer } from './slices/presentationSlice.js';
import {
    historyReducer,
    resetsHistory,
    record,
    undo,
    redo,
    stepBack,
    stepForward,
} from './slices/historySlice.js';
import { serverReducer } from './slices/serverSlice.js';

const reducers = combineReducers({
    presentation: presentationReducer,
    history: historyReducer,
    server: serverReducer,
});

type RootState = ReturnType<typeof reducers>;

function rootReducer(state: RootState | undefined, action: UnknownAction): RootState {
    if (!state || resetsHistory(action)) return reducers(state, action);

    const { presentation, activeSlideId } = state.presentation;
    if (!presentation) return reducers(state, action);

    const current = { presentation, activeSlideId };
    if (undo.match(action) || redo.match(action)) {
        const back = undo.match(action);
        const stack = back ? state.history.past : state.history.future;
        const snapshot = stack[stack.length - 1];
        if (!snapshot) return state;

        const move = back ? stepBack(current) : stepForward(current);
        return {
            ...state,
            presentation: { ...state.presentation, ...snapshot, selectedObjectIds: [] },
            history: historyReducer(state.history, move),
        };
    }

    const next = reducers(state, action);
    if (next.presentation.presentation === presentation) return next;
    return { ...next, history: historyReducer(state.history, record(current)) };
}

const store = configureStore({
    reducer: rootReducer,
    devTools: import.meta.env.DEV,
});

type AppDispatch = typeof store.dispatch;

export { store, rootReducer };
export type { RootState, AppDispatch };
