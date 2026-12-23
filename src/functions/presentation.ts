import { PresentationSchema } from '../schemas/presentation.js';
import type { Presentation } from '../types/presentation.js';
import type { Slide } from '../types/slide.js';

function generateId(): string {
    const timestamp = Date.now().toString(36);
    const randomPart = Math.random().toString(36).substring(2, 8);
    return `${timestamp}-${randomPart}`;
}

function createDefaultSlide(name: string = 'Слайд 1'): Slide {
    return {
        id: generateId(),
        name,
        objects: [],
    };
}

function createPresentation(name: string): Presentation {
    const firstSlide = createDefaultSlide();

    return {
        id: generateId(),
        name,
        slides: [firstSlide],
    };
}

function updatePresentationName(presentation: Presentation, name: string): Presentation {
    return {
        ...presentation,
        name,
    };
}

function savePresentation(presentation: Presentation): string {
    return JSON.stringify(presentation);
}

function loadPresentation(json: string): Presentation {
    const result = PresentationSchema.safeParse(JSON.parse(json));
    if (!result.success) {
        const issue = result.error.issues[0];
        throw Error(
            'Ошибка в поле ' +
                (issue.path.join('.') || 'presentation') +
                '. Проверьте формат презентации.',
        );
    }
    return result.data;
}

export {
    generateId,
    createDefaultSlide,
    createPresentation,
    updatePresentationName,
    savePresentation,
    loadPresentation,
};
