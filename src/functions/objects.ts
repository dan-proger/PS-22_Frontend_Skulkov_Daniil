import type { Slide } from '../types/slide.js';
import type { TextObject, ImageObject } from '../types/objects.js';
import { generateId } from './presentation.js';

function addTextObject(slide: Slide, textObject: Omit<TextObject, 'id'>): Slide {
    const newObject: TextObject = {
        ...textObject,
        id: generateId(),
    };

    return {
        ...slide,
        objects: [...slide.objects, newObject],
    };
}

function addImageObject(slide: Slide, imageObject: Omit<ImageObject, 'id'>): Slide {
    const newObject: ImageObject = {
        ...imageObject,
        id: generateId(),
    };

    return {
        ...slide,
        objects: [...slide.objects, newObject],
    };
}

function removeObject(slide: Slide, objectId: string): Slide {
    return {
        ...slide,
        objects: slide.objects.filter((object) => object.id !== objectId),
    };
}

function moveObject(
    slide: Slide,
    { objectId, x, y }: { objectId: string; x: number; y: number },
): Slide {
    return {
        ...slide,
        objects: slide.objects.map((object) =>
            object.id === objectId ? { ...object, x, y } : object,
        ),
    };
}

function resizeObject(
    slide: Slide,
    { objectId, width, height }: { objectId: string; width: number; height: number },
): Slide {
    return {
        ...slide,
        objects: slide.objects.map((object) =>
            object.id === objectId ? { ...object, width, height } : object,
        ),
    };
}

function updateTextObjectStyle(
    slide: Slide,
    {
        objectId,
        fontFamily,
        fontSize,
        fontColor,
    }: {
        objectId: string;
        fontFamily: string;
        fontSize: number;
        fontColor: string;
    },
): Slide {
    return {
        ...slide,
        objects: slide.objects.map((object) =>
            object.id === objectId && object.type === 'text'
                ? {
                      ...object,
                      fontFamily,
                      fontSize,
                      fontColor,
                  }
                : object,
        ),
    };
}

export {
    addTextObject,
    addImageObject,
    removeObject,
    moveObject,
    resizeObject,
    updateTextObjectStyle,
};
