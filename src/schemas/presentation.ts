import { z } from 'zod';
const id = z.string().min(1).max(128);
const color = z.string().regex(/^#[0-9a-f]{6}$/i);
const imageUrl = z
    .string()
    .regex(
        /^\/api\/files\/[a-z0-9_]+\/[a-z0-9]+\/[a-z0-9_.%-]+\.(png|jpe?g|gif|webp)$/i,
        'Нужна ссылка на загруженное изображение',
    );
const position = z.object({
    id,
    x: z.number(),
    y: z.number(),
    width: z.number().positive(),
    height: z.number().positive(),
});
const TextSchema = position.extend({
    type: z.literal('text'),
    content: z.string(),
    fontFamily: z.string(),
    fontSize: z.number().positive(),
    fontColor: color,
});
const ImageSchema = position.extend({ type: z.literal('image'), imageUrl });
const BackgroundSchema = z.discriminatedUnion('type', [
    z.object({ type: z.literal('none') }),
    z.object({ type: z.literal('color'), color }),
    z.object({ type: z.literal('image'), imageUrl }),
    z.object({
        type: z.literal('gradient'),
        colors: z.array(color).min(2),
        angle: z.number(),
        kind: z.enum(['linear', 'radial']).optional(),
    }),
]);
function uniqueIds(items: { id: string }[]) {
    return new Set(items.map((item) => item.id)).size === items.length;
}
const SlideSchema = z.object({
    id,
    name: z.string(),
    background: BackgroundSchema.optional(),
    objects: z
        .array(z.discriminatedUnion('type', [TextSchema, ImageSchema]))
        .refine(uniqueIds, 'Повторяются ID объектов'),
});
const PresentationSchema = z.object({
    id,
    name: z
        .string()
        .max(200)
        .refine((name) => !!name.trim(), 'Введите название'),
    slides: z.array(SlideSchema).min(1).refine(uniqueIds, 'Повторяются ID слайдов'),
});
const DocumentSchema = z
    .object({ presentation: PresentationSchema, activeSlideId: id })
    .refine(
        (data) => data.presentation.slides.some((slide) => slide.id === data.activeSlideId),
        'Не найден активный слайд',
    );
export type DocumentData = z.infer<typeof DocumentSchema>;
export {
    PresentationSchema,
    SlideSchema,
    BackgroundSchema,
    TextSchema,
    ImageSchema,
    DocumentSchema,
};
