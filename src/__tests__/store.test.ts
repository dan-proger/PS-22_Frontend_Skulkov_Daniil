import { undo, redo } from '../store/slices/historySlice.js';
import { beforeEach, expect, it } from 'vitest';
import { createTestPresentation } from '../data.js';
import { store } from '../store/index.js';
import {
    setPresentation,
    setActiveSlide,
    setSelection,
    setPreviewMode,
    updatePresentationName,
    moveSlide,
    duplicateSlide,
    removeSlides,
    addTextObject,
    addImageObject,
    removeSelectedObjects,
    setSlideBackgroundColor,
    setSlideBackgroundImage,
    setSlideBackgroundGradient,
    clearSlideBackground,
    updateTextObjectStyle,
} from '../store/slices/presentationSlice.js';
import {
    getPresentation,
    getActiveSlide,
    getCanUndo,
    getCanRedo,
    getIsPreviewMode,
    getSelectedObjects,
} from '../store/slices/selectors.js';

const model = createTestPresentation();
const [first, second, third] = model.slides;
const { dispatch, getState } = store;
beforeEach(() => {
    dispatch(setPresentation(model));
});

it('keeps selection and preview outside the domain model and history', () => {
    expect(getActiveSlide(getState())).toEqual(first);
    dispatch(setSelection([first.objects[0].id]));
    expect(getSelectedObjects(getState())).toEqual([first.objects[0]]);
    dispatch(setActiveSlide(second.id));
    expect(getSelectedObjects(getState())).toEqual([]);
    dispatch(setPreviewMode(true));
    expect(getIsPreviewMode(getState())).toBe(true);
    dispatch(setPreviewMode(false));
    expect(getIsPreviewMode(getState())).toBe(false);
    expect(getCanUndo(getState())).toBe(false);
    expect(getPresentation(getState())).toEqual(model);
    expect(model).not.toHaveProperty('activeSlideId');
});

it('restores titles and resets history on initialization', () => {
    dispatch(updatePresentationName('New title'));
    expect(getPresentation(getState())?.name).toBe('New title');
    dispatch(undo());
    expect(getPresentation(getState())).toEqual(model);
    expect(getCanRedo(getState())).toBe(true);
    dispatch(setPresentation(model));
    expect(getCanRedo(getState())).toBe(false);
    expect(getCanUndo(getState())).toBe(false);
});

it('keeps the active slide when reordering and restores it after deletion', () => {
    dispatch(moveSlide({ slideId: first.id, newIndex: 2 }));
    expect(getPresentation(getState())?.slides).toEqual([second, third, first]);
    expect(getActiveSlide(getState())).toEqual(first);
    dispatch(removeSlides(getPresentation(getState())!, [first.id]));
    expect(getActiveSlide(getState())).toEqual(second);
    dispatch(undo());
    expect(getActiveSlide(getState())).toEqual(first);
    dispatch(redo());
    expect(getActiveSlide(getState())).toEqual(second);
});

it('replays a copy with stable IDs and keeps a slide after deleting everything', () => {
    const action = duplicateSlide(model, first.id);
    dispatch(action);
    const copy = getActiveSlide(getState())!;
    expect(copy.id).not.toBe(first.id);
    expect(copy.objects[0].id).not.toBe(first.objects[0].id);
    dispatch(undo());
    dispatch(action);
    expect(getActiveSlide(getState())).toEqual(copy);
    const updated = getPresentation(getState())!;
    dispatch(
        removeSlides(
            updated,
            updated.slides.map((item) => item.id),
        ),
    );
    expect(getPresentation(getState())?.slides).toHaveLength(1);
    expect(getActiveSlide(getState())?.objects).toEqual([]);
});

it('adds and styles objects, then undoes group deletion in one step', () => {
    dispatch(addTextObject(first, 'Example'));
    dispatch(addImageObject(first, 'image.png'));
    const objects = getActiveSlide(getState())!.objects;
    expect(objects).toHaveLength(4);
    dispatch(
        updateTextObjectStyle({
            objectId: objects[2].id,
            fontFamily: 'Georgia',
            fontSize: 35,
            fontColor: '#123456',
        }),
    );
    const updated = getActiveSlide(getState())!;
    expect(updated.objects[2]).toMatchObject({
        content: 'Example',
        fontSize: 35,
        fontFamily: 'Georgia',
        fontColor: '#123456',
    });
    dispatch(setSelection([objects[2].id, objects[3].id]));
    dispatch(removeSelectedObjects());
    expect(getActiveSlide(getState())).toEqual(first);
    expect(getSelectedObjects(getState())).toEqual([]);
    dispatch(undo());
    expect(getActiveSlide(getState())).toEqual(updated);
});

it('restores each background type through undo', () => {
    const background = () => getActiveSlide(getState())?.background;
    dispatch(setSlideBackgroundColor('#112233'));
    dispatch(setSlideBackgroundImage({ slideId: first.id, url: 'image.png' }));
    dispatch(setSlideBackgroundGradient({ colors: ['red', 'blue'], kind: 'radial', angle: 45 }));
    dispatch(clearSlideBackground());
    expect(background()).toBeUndefined();
    dispatch(undo());
    expect(background()).toMatchObject({ type: 'gradient', kind: 'radial' });
    dispatch(undo());
    expect(background()).toEqual({ type: 'image', imageUrl: 'image.png' });
    dispatch(undo());
    expect(background()).toEqual({ type: 'color', color: '#112233' });
    dispatch(undo());
    expect(getPresentation(getState())).toEqual(model);
});
