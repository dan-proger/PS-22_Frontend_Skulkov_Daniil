import { fetchDocument, createDocument, deleteDocument, signOut } from './serverSlice.js';
import { isAnyOf } from '@reduxjs/toolkit';
import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { Presentation } from '../../types/presentation.js';
import type { Slide } from '../../types/slide.js';
import * as slides from '../../functions/slide.js';
import * as objects from '../../functions/objects.js';
import { updatePresentationName as rename } from '../../functions/presentation.js';
import { transformSlide } from '../../functions/transform.js';
import type { Gesture } from '../../functions/transform.js';

type Snapshot = { presentation: Presentation; activeSlideId: string | null };
type PresentationState = {
    presentation: Presentation | null;
    activeSlideId: string | null;
    isPreviewMode: boolean;
    selectedObjectIds: string[];
    past: Snapshot[];
    future: Snapshot[];
};

const initialState: PresentationState = {
    presentation: null,
    activeSlideId: null,
    isPreviewMode: false,
    selectedObjectIds: [],
    past: [],
    future: [],
};

function commit(
    state: PresentationState,
    presentation: Presentation,
    activeSlideId = state.activeSlideId,
) {
    if (!state.presentation || state.presentation === presentation) return;
    state.past.push({ presentation: state.presentation, activeSlideId: state.activeSlideId });
    state.future = [];
    state.presentation = presentation;
    if (activeSlideId !== state.activeSlideId) state.selectedObjectIds = [];
    state.activeSlideId = activeSlideId;
}

function editSlide(state: PresentationState, slideId: string, change: (slide: Slide) => Slide) {
    const model = state.presentation;
    const slide = model?.slides.find((item) => item.id === slideId);
    if (!model || !slide) return;
    const updated = change(slide);
    if (updated !== slide) commit(state, slides.updateSlide(model, updated));
}

function restore(state: PresentationState, from: Snapshot[], to: Snapshot[]) {
    const snapshot = from.pop();
    if (!snapshot || !state.presentation) return;
    to.push({ presentation: state.presentation, activeSlideId: state.activeSlideId });
    state.presentation = snapshot.presentation;
    state.activeSlideId = snapshot.activeSlideId;
    state.selectedObjectIds = [];
}

const presentationSlice = createSlice({
    name: 'presentation',
    initialState,
    extraReducers(builder) {
        builder
            .addCase(signOut, () => initialState)
            .addCase(deleteDocument.fulfilled, () => initialState)
            .addMatcher(
                isAnyOf(fetchDocument.fulfilled, createDocument.fulfilled),
                (_, action) => ({ ...initialState, ...action.payload }),
            );
    },
    reducers: {
        setPresentation(_, { payload }: PayloadAction<Presentation>) {
            return {
                ...initialState,
                presentation: payload,
                activeSlideId: payload.slides[0]?.id ?? null,
            };
        },
        setActiveSlide(state, { payload }: PayloadAction<string>) {
            if (!state.presentation?.slides.some((slide) => slide.id === payload)) return;
            state.activeSlideId = payload;
            state.selectedObjectIds = [];
        },
        setPreviewMode(state, { payload }: PayloadAction<boolean>) {
            state.isPreviewMode = payload;
            state.selectedObjectIds = [];
        },
        setSelection(state, { payload }: PayloadAction<string[]>) {
            state.selectedObjectIds = payload;
        },
        updatePresentationName(state, { payload }: PayloadAction<string>) {
            if (state.presentation && state.presentation.name !== payload)
                commit(state, rename(state.presentation, payload));
        },
        addSlide: {
            prepare(model: Presentation) {
                return { payload: slides.addSlide(model).slides[model.slides.length] };
            },
            reducer(state, { payload }: PayloadAction<Slide>) {
                if (!state.presentation) return;
                commit(
                    state,
                    { ...state.presentation, slides: [...state.presentation.slides, payload] },
                    payload.id,
                );
            },
        },
        duplicateSlide: {
            prepare(model: Presentation, slideId: string) {
                const updated = slides.duplicateSlide(model, slideId);
                const index = model.slides.findIndex((item) => item.id === slideId);
                return { payload: { index, copy: updated.slides[index + 1] } };
            },
            reducer(state, { payload }: PayloadAction<{ index: number; copy: Slide }>) {
                if (!state.presentation || payload.index < 0) return;
                const list = [...state.presentation.slides];
                list.splice(payload.index + 1, 0, payload.copy);
                commit(state, { ...state.presentation, slides: list }, payload.copy.id);
            },
        },
        removeSlides: {
            prepare(model: Presentation, slideIds: string[]) {
                return { payload: slides.removeSlides(model, slideIds) };
            },
            reducer(state, { payload }: PayloadAction<Presentation>) {
                const active =
                    payload.slides.find((slide) => slide.id === state.activeSlideId) ??
                    payload.slides[0];
                commit(state, payload, active.id);
            },
        },
        moveSlide(state, { payload }: PayloadAction<{ slideId: string; newIndex: number }>) {
            if (state.presentation)
                commit(
                    state,
                    slides.moveSlide(state.presentation, payload.slideId, payload.newIndex),
                );
        },
        addTextObject: {
            prepare(slide: Slide, content: string) {
                const updated = objects.addTextObject(slide, {
                    type: 'text',
                    content,
                    x: 100,
                    y: 260,
                    width: 400,
                    height: 60,
                    fontFamily: 'Arial',
                    fontSize: 24,
                    fontColor: '#222222',
                });
                return {
                    payload: { slideId: slide.id, object: updated.objects[slide.objects.length] },
                };
            },
            reducer: appendObject,
        },
        addImageObject: {
            prepare(slide: Slide, imageUrl: string) {
                const updated = objects.addImageObject(slide, {
                    type: 'image',
                    imageUrl,
                    x: 200,
                    y: 150,
                    width: 300,
                    height: 200,
                });
                return {
                    payload: { slideId: slide.id, object: updated.objects[slide.objects.length] },
                };
            },
            reducer: appendObject,
        },
        removeSelectedObjects(state) {
            if (!state.activeSlideId || !state.selectedObjectIds.length) return;
            editSlide(state, state.activeSlideId, (slide) =>
                state.selectedObjectIds.reduce(objects.removeObject, slide),
            );
            state.selectedObjectIds = [];
        },
        transformObjects(
            state,
            { payload }: PayloadAction<{ slideId: string; gesture: Gesture; x: number; y: number }>,
        ) {
            editSlide(state, payload.slideId, (slide) =>
                transformSlide(slide, payload.gesture, payload.x, payload.y),
            );
        },
        updateTextObjectStyle(
            state,
            { payload }: PayloadAction<Parameters<typeof objects.updateTextObjectStyle>[1]>,
        ) {
            if (state.activeSlideId)
                editSlide(state, state.activeSlideId, (slide) =>
                    objects.updateTextObjectStyle(slide, payload),
                );
        },
        setSlideBackgroundColor(state, { payload }: PayloadAction<string>) {
            if (state.activeSlideId)
                editSlide(state, state.activeSlideId, (slide) =>
                    slides.setSlideBackgroundColor(slide, payload),
                );
        },
        setSlideBackgroundImage(
            state,
            { payload }: PayloadAction<{ slideId: string; url: string }>,
        ) {
            editSlide(state, payload.slideId, (slide) =>
                slides.setSlideBackgroundImage(slide, payload.url),
            );
        },
        setSlideBackgroundGradient(
            state,
            { payload }: PayloadAction<Parameters<typeof slides.setSlideBackgroundGradient>[1]>,
        ) {
            if (state.activeSlideId)
                editSlide(state, state.activeSlideId, (slide) =>
                    slides.setSlideBackgroundGradient(slide, payload),
                );
        },
        clearSlideBackground(state) {
            if (state.activeSlideId)
                editSlide(state, state.activeSlideId, slides.clearSlideBackground);
        },
        undo(state) {
            restore(state, state.past, state.future);
        },
        redo(state) {
            restore(state, state.future, state.past);
        },
    },
});

function appendObject(
    state: PresentationState,
    { payload }: PayloadAction<{ slideId: string; object: Slide['objects'][number] }>,
) {
    editSlide(state, payload.slideId, (slide) => ({
        ...slide,
        objects: [...slide.objects, payload.object],
    }));
}

const presentationReducer = presentationSlice.reducer;
const {
    setPresentation,
    setActiveSlide,
    setPreviewMode,
    setSelection,
    updatePresentationName,
    addSlide,
    duplicateSlide,
    removeSlides,
    moveSlide,
    addTextObject,
    addImageObject,
    removeSelectedObjects,
    transformObjects,
    updateTextObjectStyle,
    setSlideBackgroundColor,
    setSlideBackgroundImage,
    setSlideBackgroundGradient,
    clearSlideBackground,
    undo,
    redo,
} = presentationSlice.actions;

export {
    presentationReducer,
    setPresentation,
    setActiveSlide,
    setPreviewMode,
    setSelection,
    updatePresentationName,
    addSlide,
    duplicateSlide,
    removeSlides,
    moveSlide,
    addTextObject,
    addImageObject,
    removeSelectedObjects,
    transformObjects,
    updateTextObjectStyle,
    setSlideBackgroundColor,
    setSlideBackgroundImage,
    setSlideBackgroundGradient,
    clearSlideBackground,
    undo,
    redo,
};
export type { PresentationState };
