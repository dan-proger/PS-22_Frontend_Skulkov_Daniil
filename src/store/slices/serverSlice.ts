import { createSlice, createAsyncThunk, isAnyOf, type PayloadAction } from '@reduxjs/toolkit';
import * as api from '../../services/api.js';
import type { DocumentData } from '../../schemas/presentation.js';
import type { Presentation } from '../../types/presentation.js';
export const fetchList = createAsyncThunk('server/list', api.list);
export const fetchDocument = createAsyncThunk('server/open', api.open);
export const createDocument = createAsyncThunk('server/create', (presentation: Presentation) =>
    api.write({ presentation, activeSlideId: presentation.slides[0].id }, true),
);
export const saveDocument = createAsyncThunk('server/save', (data: DocumentData) =>
    api.write(data),
);
export const deleteDocument = createAsyncThunk('server/delete', api.remove);

const initialState = {
    items: [] as DocumentData[],
    saved: null as DocumentData | null,
    loading: false,
    saving: false,
    error: '',
    notice: '',
};

const server = createSlice({
    name: 'server',
    initialState,
    reducers: {
        signOut: () => initialState,
        notify(state, action: PayloadAction<string>) {
            state.notice = action.payload;
        },
    },
    extraReducers(builder) {
        builder
            .addCase(fetchList.fulfilled, (state, { payload }) => {
                state.items = payload;
            })
            .addCase(fetchDocument.fulfilled, (state, { payload }) => {
                state.saved = payload;
            })
            .addCase(createDocument.fulfilled, (state, { payload }) => {
                state.saved = payload;
                state.notice = 'Презентация создана';
            })
            .addCase(deleteDocument.fulfilled, (state, { payload }) => {
                state.items = state.items.filter((item) => item.presentation.id !== payload);
                state.saved = null;
                state.notice = 'Презентация удалена';
            })
            .addCase(saveDocument.pending, (state) => {
                state.saving = true;
                state.error = '';
            })
            .addCase(saveDocument.fulfilled, (state, action) => {
                state.saved = action.meta.arg;
                state.saving = false;
                state.notice = 'Изменения сохранены';
            })
            .addCase(saveDocument.rejected, (state, action) => {
                state.saving = false;
                state.error = action.error.message || 'Ошибка сохранения';
            })
            .addMatcher(
                isAnyOf(
                    fetchList.pending,
                    fetchDocument.pending,
                    createDocument.pending,
                    deleteDocument.pending,
                ),
                (state) => {
                    state.loading = true;
                    state.error = '';
                },
            )
            .addMatcher(
                isAnyOf(
                    fetchList.fulfilled,
                    fetchDocument.fulfilled,
                    createDocument.fulfilled,
                    deleteDocument.fulfilled,
                ),
                (state) => {
                    state.loading = false;
                },
            )
            .addMatcher(
                isAnyOf(
                    fetchList.rejected,
                    fetchDocument.rejected,
                    createDocument.rejected,
                    deleteDocument.rejected,
                ),
                (state, action) => {
                    state.loading = false;
                    state.error = action.error.message || 'Ошибка запроса';
                },
            );
    },
});
export const serverReducer = server.reducer;
export const { notify, signOut } = server.actions;
