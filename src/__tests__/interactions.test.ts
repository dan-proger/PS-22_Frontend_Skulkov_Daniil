import { it, expect } from 'vitest';
import { createTestPresentation } from '../data.js';
import { transformSlide } from '../functions/transform.js';
import {
    dispatch,
    getState,
    getHistoryState,
    redo,
    setInitialState,
    undo,
    getActiveSlideId,
} from '../editor.js';
import { addSlide, updateSlide } from '../functions/slide.js';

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
    setInitialState(presentation);
    const updated = transformSlide(slide, gesture, 30, 10);
    expect(updated.objects.map((item) => [item.x, item.y])).toEqual([
        [90, 30],
        [90, 100],
    ]);
    expect(slide.objects[0].x).toBe(50);
    dispatch(updateSlide, updated);
    undo();
    expect(getState()).toEqual(presentation);
    expect(getHistoryState()).toEqual({ canUndo: false, canRedo: true });
    redo();
    expect(getState()?.slides[0]).toEqual(updated);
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
    setInitialState(presentation);
    dispatch(addSlide, 'New');
    expect(getActiveSlideId()).toBe(getState()?.slides[3].id);
    undo();
    expect(getActiveSlideId()).toBe(slide.id);
    dispatch(addSlide, 'Different');
    redo();
    expect(getHistoryState().canRedo).toBe(false);
    expect(getState()?.slides[3].name).toBe('Different');
});
