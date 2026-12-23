import type { z } from 'zod';
import type { BackgroundSchema, SlideSchema } from '../schemas/presentation.js';
export type Slide = z.infer<typeof SlideSchema>;
export type Background = z.infer<typeof BackgroundSchema>;
