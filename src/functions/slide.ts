import type { Presentation } from '../types/presentation.js';
import type { Slide } from '../types/slide.js';
import { generateId, createDefaultSlide } from './presentation.js';

function addSlide(presentation: Presentation, slideName?: string): Presentation {
    const newSlide = createDefaultSlide(slideName ?? `Слайд ${presentation.slides.length + 1}`);

    return {
        ...presentation,
        slides: [...presentation.slides, newSlide],
    };
}

function removeSlides(presentation: Presentation, slideIds: string[]): Presentation {
    const remainingSlides = presentation.slides.filter((slide) => !slideIds.includes(slide.id));

    return {
        ...presentation,
        slides: remainingSlides.length ? remainingSlides : [createDefaultSlide()],
    };
}

function updateSlide(presentation: Presentation, updatedSlide: Slide): Presentation {
    return {
        ...presentation,
        slides: presentation.slides.map((slide) =>
            slide.id === updatedSlide.id ? updatedSlide : slide,
        ),
    };
}

function moveSlide(presentation: Presentation, slideId: string, newIndex: number): Presentation {
    const oldIndex = presentation.slides.findIndex((slide) => slide.id === slideId);

    if (oldIndex === -1) {
        return presentation;
    }

    const slides = [...presentation.slides];
    const [slide] = slides.splice(oldIndex, 1);

    const index = Math.max(0, Math.min(newIndex, slides.length));

    slides.splice(index, 0, slide);

    return {
        ...presentation,
        slides,
    };
}

function duplicateSlide(presentation: Presentation, slideId: string): Presentation {
    const slideIndex = presentation.slides.findIndex((slide) => slide.id === slideId);

    if (slideIndex === -1) {
        return presentation;
    }

    const slide = presentation.slides[slideIndex];
    const duplicatedSlide: Slide = {
        ...slide,
        id: generateId(),
        name: `${slide.name} (копия)`,
        objects: slide.objects.map((object) => ({
            ...object,
            id: generateId(),
        })),
    };

    const slides = [...presentation.slides];
    slides.splice(slideIndex + 1, 0, duplicatedSlide);

    return {
        ...presentation,
        slides,
    };
}

function setSlideBackgroundColor(slide: Slide, color: string): Slide {
    return {
        ...slide,
        background: {
            type: 'color',
            color,
        },
    };
}

function setSlideBackgroundImage(slide: Slide, imageUrl: string): Slide {
    return {
        ...slide,
        background: {
            type: 'image',
            imageUrl,
        },
    };
}

function setSlideBackgroundGradient(
    slide: Slide,
    { colors, angle = 0, kind }: { colors: string[]; angle?: number; kind?: 'linear' | 'radial' },
): Slide {
    return {
        ...slide,
        background: {
            type: 'gradient',
            kind,
            colors: [...colors],
            angle,
        },
    };
}

function clearSlideBackground(slide: Slide): Slide {
    const { background, ...slideWithoutBackground } = slide;

    return slideWithoutBackground;
}

export {
    addSlide,
    removeSlides,
    updateSlide,
    moveSlide,
    duplicateSlide,
    setSlideBackgroundColor,
    setSlideBackgroundImage,
    setSlideBackgroundGradient,
    clearSlideBackground,
};
