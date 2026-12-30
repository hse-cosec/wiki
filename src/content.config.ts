import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { docsLoader } from '@astrojs/starlight/loaders';
import { docsSchema } from '@astrojs/starlight/schema';

export const collections = {
  docs: defineCollection({
    loader: docsLoader(),
    schema: docsSchema({
      extend: z.object({
        // Номер курса (1–5), задаётся в index.md предмета для группировки в сайдбаре и на главной
        course: z.number().int().min(1).max(5).optional(),
        // Статус проверки конспекта: черновик (например, после ИИ) или проверенный материал
        status: z.enum(['AI-draft', 'Verified']).optional(),
        // Ссылка на исходник или название исходного файла/презентации
        source: z.string().optional(),
      }),
    }),
  }),
};
