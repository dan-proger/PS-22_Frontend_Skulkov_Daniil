type BaseSlideObject = {
    id: string;
    x: number;
    y: number;
    width: number;
    height: number;
};

type TextObject = BaseSlideObject & {
    type: 'text';
    content: string;
    fontFamily: string;
    fontSize: number;
    fontColor: string;
};

type ImageObject = BaseSlideObject & {
    type: 'image';
    imageUrl: string;
};

type SlideObject = TextObject | ImageObject;

export type { TextObject, ImageObject, SlideObject };
