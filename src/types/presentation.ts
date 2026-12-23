import type { z } from 'zod';
import type { PresentationSchema } from '../schemas/presentation.js';
export type Presentation = z.infer<typeof PresentationSchema>;
