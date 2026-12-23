import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from '../index.js';

const getPresentation = (state: RootState) => state.presentation.presentation;
const getActiveSlideId = (state: RootState) => state.presentation.activeSlideId;
const getSelectedObjectIds = (state: RootState) => state.presentation.selectedObjectIds;
const getCanUndo = (state: RootState) => state.presentation.past.length > 0;
const getCanRedo = (state: RootState) => state.presentation.future.length > 0;
const getIsPreviewMode = (state: RootState) => state.presentation.isPreviewMode;

const getActiveSlide = createSelector(
    [getPresentation, getActiveSlideId],
    (presentation, id) => presentation?.slides.find((slide) => slide.id === id) ?? null,
);
const getSelectedObjects = createSelector(
    [getActiveSlide, getSelectedObjectIds],
    (slide, ids) => slide?.objects.filter((object) => ids.includes(object.id)) ?? [],
);

export {
    getPresentation,
    getActiveSlideId,
    getSelectedObjectIds,
    getActiveSlide,
    getSelectedObjects,
    getCanUndo,
    getCanRedo,
    getIsPreviewMode,
};
