import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { docsLoader } from '@astrojs/starlight/loaders';
import { docsSchema } from '@astrojs/starlight/schema';

export const collections = {
  docs: defineCollection({
    loader: docsLoader(),
    schema: docsSchema({
      extend: z.object({
        // Статус проверки конспекта: черновик (например, после ИИ) или проверенный материал
        status: z.enum(['AI-draft', 'Verified']).optional(),
        // Ссылка на исходник или название исходного файла/презентации
        source: z.string().optional(),
      }),
    }),
  }),
};
