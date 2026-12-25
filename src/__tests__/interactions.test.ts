import { undo, redo } from '../store/slices/historySlice.js';
import { it, expect } from 'vitest';
import { createTestPresentation } from '../data.js';
import { transformSlide } from '../functions/transform.js';
import { store } from '../store/index.js';
import { addSlide, transformObjects, setPresentation } from '../store/slices/presentationSlice.js';
import {
    getPresentation,
    getActiveSlideId,
    getCanRedo,
    getCanUndo,
} from '../store/slices/selectors.js';
const { dispatch, getState } = store;

const presentation = createTestPresentation();
const slide = presentation.slides[0];
const gesture = {
    ids: slide.objects.map((object) => object.id),
    startX: 10,
    startY: 20,
    scale: 2,
    resize: false,
};

it('moves a group in slide coordinates and undoes the whole gesture', () => {
    dispatch(setPresentation(presentation));
    const updated = transformSlide(slide, gesture, 30, 10);
    expect(updated.objects.map((item) => [item.x, item.y])).toEqual([
        [90, 30],
        [90, 100],
    ]);
    expect(slide.objects[0].x).toBe(50);
    dispatch(transformObjects({ slideId: slide.id, gesture, x: 30, y: 10 }));
    dispatch(undo());
    expect(getPresentation(getState())).toEqual(presentation);
    expect(getCanUndo(getState())).toBe(false);
    expect(getCanRedo(getState())).toBe(true);
    dispatch(redo());
    expect(getPresentation(getState())?.slides[0]).toEqual(updated);
});

it('limits resizing to 30 pixels and changes only the target', () => {
    const result = transformSlide(
        slide,
        { ...gesture, resize: true, ids: [slide.objects[0].id] },
        -500,
        -500,
    );
    expect(result.objects[0]).toMatchObject({ width: 30, height: 30 });
    expect(result.objects[1]).toEqual(slide.objects[1]);
    expect(slide.objects[0].width).toBe(400);
});

it('restores slide selection and clears redo after a new command', () => {
    dispatch(setPresentation(presentation));
    dispatch(addSlide(presentation));
    const originalId = getActiveSlideId(getState());
    expect(getActiveSlideId(getState())).toBe(getPresentation(getState())?.slides[3].id);
    dispatch(undo());
    expect(getActiveSlideId(getState())).toBe(slide.id);
    dispatch(addSlide(presentation));
    dispatch(redo());
    expect(getCanRedo(getState())).toBe(false);
    expect(getPresentation(getState())?.slides[3].id).not.toBe(originalId);
});
