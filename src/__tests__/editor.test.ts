import { expect, it, vi } from 'vitest';
import {
    addEditorChangeHandler,
    dispatch,
    getActiveSlideId,
    getPreviewMode,
    getState,
    setActiveSlideId,
    setInitialState,
    setPreviewMode,
} from '../editor.js';
import { createPresentation, updatePresentationName } from '../functions/presentation.js';
import { addSlide } from '../functions/slide.js';

it('selects the first slide and keeps selection outside the presentation', () => {
    const presentation = addSlide(createPresentation('Test'));
    const original = structuredClone(presentation);

    setInitialState(presentation);
    expect(getActiveSlideId()).toBe(original.slides[0].id);

    setActiveSlideId(original.slides[1].id);
    expect(getActiveSlideId()).toBe(original.slides[1].id);
    expect(presentation).toEqual(original);
});

it('updates the title and notifies the view when preview opens and closes', () => {
    const presentation = createPresentation('Test');
    const render = vi.fn();
    setInitialState(presentation);
    addEditorChangeHandler(render);

    dispatch(updatePresentationName, 'New title');
    expect(getState()?.name).toBe('New title');
    expect(presentation.name).toBe('Test');
    expect(render).toHaveBeenCalledTimes(1);

    setPreviewMode(true);
    expect(getPreviewMode()).toBe(true);
    setPreviewMode(false);
    expect(getPreviewMode()).toBe(false);
    expect(render).toHaveBeenCalledTimes(3);
});
