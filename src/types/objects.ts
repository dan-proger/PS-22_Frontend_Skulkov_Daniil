import type { z } from 'zod';
import type { TextSchema, ImageSchema } from '../schemas/presentation.js';
export type TextObject = z.infer<typeof TextSchema>;
export type ImageObject = z.infer<typeof ImageSchema>;
export type SlideObject = TextObject | ImageObject;
