import { it, expect } from 'vitest';
import { configureStore } from '@reduxjs/toolkit';
import {
    presentationReducer,
    updatePresentationName,
    undo,
} from '../store/slices/presentationSlice.js';
import {
    serverReducer,
    fetchDocument,
    saveDocument,
    deleteDocument,
    createDocument,
} from '../store/slices/serverSlice.js';
import { createPresentation, loadPresentation } from '../functions/presentation.js';
import { Registration } from '../schemas/auth.js';
import { DocumentSchema } from '../schemas/presentation.js';
function prepare() {
    const store = configureStore({
        reducer: { presentation: presentationReducer, server: serverReducer },
    });
    const presentation = createPresentation('First');
    const data = { presentation, activeSlideId: presentation.slides[0].id };
    store.dispatch(fetchDocument.fulfilled(data, 'load', presentation.id));
    return { store, data };
}
it('does not duplicate history when a save finishes', () => {
    const { store, data } = prepare();
    store.dispatch(updatePresentationName('Second'));
    const draft = { ...data, presentation: store.getState().presentation.presentation! };
    store.dispatch(saveDocument.fulfilled(structuredClone(draft), 'save', draft));
    expect(store.getState().presentation.past).toHaveLength(1);
    store.dispatch(undo());
    expect(store.getState().presentation.presentation?.name).toBe('First');
});
it('keeps edits made during an earlier save', () => {
    const { store, data } = prepare();
    store.dispatch(saveDocument.pending('save', data));
    store.dispatch(updatePresentationName('Latest'));
    store.dispatch(saveDocument.fulfilled(data, 'save', data));
    expect(store.getState().presentation.presentation?.name).toBe('Latest');
    expect(store.getState().server.saved?.presentation.name).toBe('First');
});
it('resets undo and redo when switching documents, creating and deleting', () => {
    const { store, data } = prepare();
    for (const action of [
        fetchDocument.fulfilled(data, 'get', data.presentation.id),
        createDocument.fulfilled(data, 'post', data.presentation),
        deleteDocument.fulfilled('id', 'delete', 'id'),
    ]) {
        store.dispatch(updatePresentationName('A'));
        store.dispatch(updatePresentationName('B'));
        store.dispatch(undo());
        store.dispatch(action);
        expect(store.getState().presentation.past).toEqual([]);
        expect(store.getState().presentation.future).toEqual([]);
    }
});
it('rejects invalid files, repeated IDs and an unknown active slide', () => {
    const { data } = prepare();
    expect(() => loadPresentation('{"slides":[]}')).toThrow();
    expect(DocumentSchema.safeParse({ ...data, activeSlideId: 'missing' }).success).toBe(false);
    const slide = data.presentation.slides[0];
    expect(() =>
        loadPresentation(JSON.stringify({ ...data.presentation, slides: [slide, slide] })),
    ).toThrow();
});
it('checks password confirmation', () => {
    expect(
        Registration.safeParse({
            email: 'student@example.com',
            password: 'abcdef',
            passwordConfirm: 'abcdeg',
        }).success,
    ).toBe(false);
});
