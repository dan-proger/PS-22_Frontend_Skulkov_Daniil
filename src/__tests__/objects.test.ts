import { describe, expect, it } from 'vitest';
import { createDefaultSlide } from '../functions/presentation.js';
import {
    addTextObject,
    addImageObject,
    removeObject,
    moveObject,
    resizeObject,
    updateTextObjectStyle,
} from '../functions/objects.js';
import type { TextObject } from '../types/objects.js';

const text: Omit<TextObject, 'id'> = {
    type: 'text',
    content: 'Hello',
    x: 10,
    y: 20,
    width: 200,
    height: 100,
    fontFamily: 'Arial',
    fontSize: 24,
    fontColor: '#000000',
};

function createTextSlide() {
    return addTextObject(createDefaultSlide(), text);
}

describe('Slide objects', () => {
    it('adds a text object without changing the slide or input', () => {
        const slide = createDefaultSlide();
        const updated = addTextObject(slide, text);

        expect(updated.objects).toEqual([{ ...text, id: expect.any(String) }]);
        expect(slide.objects).toEqual([]);
        expect(text).not.toHaveProperty('id');
    });

    it('adds an image object', () => {
        const slide = createDefaultSlide();
        const updated = addImageObject(slide, {
            type: 'image',
            imageUrl: 'image.jpg',
            x: 10,
            y: 20,
            width: 200,
            height: 100,
        });

        expect(updated.objects).toHaveLength(1);
        expect(updated.objects[0]).toMatchObject({ type: 'image', imageUrl: 'image.jpg' });
        expect(slide.objects).toEqual([]);
    });

    it('removes an object', () => {
        const slide = createTextSlide();
        const updated = removeObject(slide, slide.objects[0].id);

        expect(updated.objects).toHaveLength(0);
        expect(slide.objects).toHaveLength(1);
    });

    it('moves an object without moving the original', () => {
        const slide = createTextSlide();
        const updated = moveObject(slide, { objectId: slide.objects[0].id, x: 50, y: 60 });

        expect(updated.objects[0]).toMatchObject({ x: 50, y: 60 });
        expect(slide.objects[0]).toMatchObject(text);
    });

    it('resizes an object without resizing the original', () => {
        const slide = createTextSlide();
        const updated = resizeObject(slide, {
            objectId: slide.objects[0].id,
            width: 300,
            height: 200,
        });

        expect(updated.objects[0]).toMatchObject({ width: 300, height: 200 });
        expect(slide.objects[0]).toMatchObject(text);
    });

    it('updates text style', () => {
        const slide = createTextSlide();
        const updated = updateTextObjectStyle(slide, {
            objectId: slide.objects[0].id,
            fontFamily: 'Times New Roman',
            fontSize: 32,
            fontColor: 'red',
        });

        expect(updated.objects[0]).toMatchObject({
            type: 'text',
            fontFamily: 'Times New Roman',
            fontSize: 32,
            fontColor: 'red',
        });
        expect(slide.objects[0]).toMatchObject(text);
    });
});
