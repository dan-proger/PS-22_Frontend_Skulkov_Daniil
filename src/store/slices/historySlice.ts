import { createAction, createSlice, isAnyOf, type PayloadAction } from '@reduxjs/toolkit';
import type { Presentation } from '../../types/presentation.js';
import { setPresentation } from './presentationSlice.js';
import {
    createDocument,
    deleteDocument,
    fetchDocument,
    saveDocument,
    signOut,
} from './serverSlice.js';

type Snapshot = {
    presentation: Presentation;
    activeSlideId: string | null;
};

type HistoryState = {
    saved: Snapshot | null;
    past: Snapshot[];
    future: Snapshot[];
};

const initialState: HistoryState = { past: [], future: [], saved: null };

const undo = createAction('history/undo');
const redo = createAction('history/redo');

const resetsHistory = isAnyOf(
    setPresentation,
    signOut,
    deleteDocument.fulfilled,
    createDocument.fulfilled,
    fetchDocument.fulfilled,
);

const historySlice = createSlice({
    name: 'history',
    initialState,
    reducers: {
        record(state, { payload }: PayloadAction<Snapshot>) {
            state.past.push(payload);
            state.future = [];
        },
        stepBack(state, { payload }: PayloadAction<Snapshot>) {
            state.past.pop();
            state.future.push(payload);
        },
        stepForward(state, { payload }: PayloadAction<Snapshot>) {
            state.future.pop();
            state.past.push(payload);
        },
    },
    extraReducers(builder) {
        builder
            .addCase(saveDocument.fulfilled, (state, action) => {
                if (state.saved?.presentation.id === action.payload.presentation.id)
                    state.saved = action.meta.arg;
            })
            .addMatcher(resetsHistory, (_, action) => {
                if (createDocument.fulfilled.match(action) || fetchDocument.fulfilled.match(action))
                    return { ...initialState, saved: action.payload };
                return initialState;
            });
    },
});

const historyReducer = historySlice.reducer;
const { record, stepBack, stepForward } = historySlice.actions;

export { historyReducer, resetsHistory, record, undo, redo, stepBack, stepForward };
