import type { Slide } from '../types/slide.js';
import { moveObject, resizeObject } from './objects.js';

type Gesture = {
    ids: string[];
    startX: number;
    startY: number;
    scale: number;
    resize: boolean;
};

function transformSlide(slide: Slide, gesture: Gesture, x: number, y: number) {
    const dx = Math.round((x - gesture.startX) * gesture.scale);
    const dy = Math.round((y - gesture.startY) * gesture.scale);
    if (!dx && !dy) return slide;

    return slide.objects.reduce((result, object) => {
        if (!gesture.ids.includes(object.id)) return result;
        if (gesture.resize) {
            return resizeObject(result, {
                objectId: object.id,
                width: Math.max(30, object.width + dx),
                height: Math.max(30, object.height + dy),
            });
        }
        return moveObject(result, { objectId: object.id, x: object.x + dx, y: object.y + dy });
    }, slide);
}

export { transformSlide };
export type { Gesture };
