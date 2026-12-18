import { describe, it, expect } from 'vitest';

import {
    createPresentation,
    updatePresentationName,
    savePresentation,
    loadPresentation,
} from '../functions/presentation.js';

describe('Presentation functions', () => {
    it('creates a presentation', () => {
        const presentation = createPresentation('Test');

        expect(presentation.name).toBe('Test');
        expect(presentation.slides).toHaveLength(1);
        expect(presentation.slides[0]).toMatchObject({ name: 'Слайд 1', objects: [] });
        expect(presentation.id).not.toBe(presentation.slides[0].id);
        expect(presentation).not.toHaveProperty('activeSlideId');
    });

    it('updates presentation name', () => {
        const presentation = createPresentation('Old');
        const original = structuredClone(presentation);
        const updated = updatePresentationName(presentation, 'New');

        expect(updated).toEqual({ ...original, name: 'New' });
        expect(presentation).toEqual(original);
    });

    it('saves presentation to JSON', () => {
        const presentation = createPresentation('Test');
        const original = structuredClone(presentation);
        const json = savePresentation(presentation);

        expect(typeof json).toBe('string');
        expect(JSON.parse(json)).toEqual(original);
        expect(presentation).toEqual(original);
    });

    it('loads presentation from JSON', () => {
        const presentation = createPresentation('Test');
        const json = savePresentation(presentation);
        const loaded = loadPresentation(json);

        expect(loaded).toEqual(presentation);
        expect(loaded.slides[0]).not.toBe(presentation.slides[0]);
        expect(JSON.stringify(loaded)).toBe(json);
    });
});
