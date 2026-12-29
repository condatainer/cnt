import { defineCollection } from 'astro:content';
import { docsLoader } from '@astrojs/starlight/loaders';
import { docsSchema } from '@astrojs/starlight/schema';
import { z } from 'astro/zod';

export const collections = {
	docs: defineCollection({
		loader: docsLoader(),
		// For the page of a helper. group: the heading its card is under. project: the website of the app. color: the color of the app.
		schema: docsSchema({ extend: z.object({ group: z.string().optional(), project: z.string().url().optional(), color: z.string().optional() }) }),
	}),
};
