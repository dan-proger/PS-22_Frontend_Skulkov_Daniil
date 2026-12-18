import { describe, it, expect } from 'vitest';

import { createPresentation } from '../functions/presentation.js';
import { addImageObject } from '../functions/objects.js';

import {
    addSlide,
    removeSlides,
    updateSlide,
    moveSlide,
    duplicateSlide,
    setSlideBackgroundColor,
    setSlideBackgroundImage,
    setSlideBackgroundGradient,
    clearSlideBackground,
} from '../functions/slide.js';

describe('Slide functions', () => {
    it('adds a slide', () => {
        const presentation = createPresentation('Test');
        const original = structuredClone(presentation);
        const updated = addSlide(presentation);

        expect(updated.slides).toHaveLength(2);
        expect(updated.slides[0]).toEqual(original.slides[0]);
        expect(updated.slides[1]).toMatchObject({ name: 'Слайд 2', objects: [] });
        expect(updated.slides[1].id).not.toBe(original.slides[0].id);
        expect(presentation).toEqual(original);
    });

    it('removes a slide', () => {
        const presentation = addSlide(createPresentation('Test'));
        const original = structuredClone(presentation);
        const slideId = presentation.slides[1].id;

        const updated = removeSlides(presentation, [slideId]);

        expect(updated.slides).toEqual([original.slides[0]]);
        expect(presentation).toEqual(original);
    });

    it('removes several slides by ID', () => {
        const presentation = addSlide(addSlide(createPresentation('Test')));
        const original = structuredClone(presentation);
        const [first, second, third] = original.slides;
        const updated = removeSlides(presentation, [first.id, third.id]);

        expect(updated.slides).toEqual([second]);
        expect(presentation).toEqual(original);
    });

    it('keeps at least one slide', () => {
        const presentation = createPresentation('Test');
        const original = structuredClone(presentation);
        const updated = removeSlides(presentation, [presentation.slides[0].id]);

        expect(updated.slides).toHaveLength(1);
        expect(updated.slides[0].id).not.toBe(original.slides[0].id);
        expect(updated.slides[0].objects).toEqual([]);
        expect(presentation).toEqual(original);
    });

    it('updates only the selected slide', () => {
        const presentation = addSlide(createPresentation('Test'));
        const original = structuredClone(presentation);
        const edited = setSlideBackgroundColor(presentation.slides[1], '#112233');
        const updated = updateSlide(presentation, edited);

        expect(updated.slides).toEqual([original.slides[0], edited]);
        expect(presentation).toEqual(original);
    });

    it.each([
        { from: 2, to: 0, order: [2, 0, 1] },
        { from: 0, to: 1, order: [1, 0, 2] },
        { from: 0, to: 2, order: [1, 2, 0] },
    ])('moves a slide from index $from to $to', ({ from, to, order }) => {
        const presentation = addSlide(addSlide(createPresentation('Test')));
        const original = structuredClone(presentation);
        const updated = moveSlide(presentation, presentation.slides[from].id, to);

        expect(updated.slides).toEqual(order.map((index) => original.slides[index]));
        expect(presentation).toEqual(original);
    });

    it('duplicates a slide', () => {
        const initial = createPresentation('Test');
        const slide = addImageObject(initial.slides[0], {
            type: 'image',
            imageUrl: 'image.jpg',
            x: 10,
            y: 20,
            width: 200,
            height: 100,
        });
        const presentation = updateSlide(initial, slide);
        const before = structuredClone(presentation);
        const original = before.slides[0];

        const updated = duplicateSlide(presentation, original.id);

        expect(updated.slides).toHaveLength(2);
        expect(updated.slides[1].id).not.toBe(original.id);
        expect(updated.slides[1].name).toContain('копия');
        const copy = updated.slides[1].objects[0];
        expect(copy.id).not.toBe(original.objects[0].id);
        expect(copy).toEqual({ ...original.objects[0], id: copy.id });
        expect(presentation).toEqual(before);
    });

    it('sets background color', () => {
        const slide = createPresentation('Test').slides[0];
        const updated = setSlideBackgroundColor(slide, '#ff0000');
        expect(slide.background).toBeUndefined();

        expect(updated.background).toEqual({
            type: 'color',
            color: '#ff0000',
        });
    });

    it('sets background image', () => {
        const slide = createPresentation('Test').slides[0];
        const updated = setSlideBackgroundImage(slide, 'image.jpg');
        expect(slide.background).toBeUndefined();

        expect(updated.background).toEqual({
            type: 'image',
            imageUrl: 'image.jpg',
        });
    });

    it('sets background gradient', () => {
        const slide = createPresentation('Test').slides[0];
        const colors = ['red', 'blue'];
        const updated = setSlideBackgroundGradient(slide, { colors, angle: 45 });
        expect(slide.background).toBeUndefined();
        expect(colors).toEqual(['red', 'blue']);

        expect(updated.background).toEqual({
            type: 'gradient',
            colors: ['red', 'blue'],
            angle: 45,
        });
    });

    it('clears background', () => {
        const slide = setSlideBackgroundColor(createPresentation('Test').slides[0], '#ff0000');
        const updated = clearSlideBackground(slide);

        expect(updated.background).toBeUndefined();
        expect(slide.background).toEqual({ type: 'color', color: '#ff0000' });
    });
});
