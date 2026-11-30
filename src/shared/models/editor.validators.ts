import z from "zod";

const imageFileSchema = z.discriminatedUnion('kind', [
    z.object({
        kind: z.literal('local'),
        imageId: z.uuid(),
        url: z.url({ protocol: /^blob$/ }),
    }),
    z.object({
        kind: z.literal('remote'),
        mediaId: z.uuid(),
        url: z.url({ protocol: /^https?$/ }),
    }),
]); 

const listItemSchema = z.object({
    content: z.string(),
    meta: z.record(z.string(), z.unknown()).optional(),

    get items(): z.ZodOptional<z.ZodArray<typeof listItemSchema>> {
        return z.array(listItemSchema).optional();
    },
});

const blockSchema = z.object({
    id: z.string().optional(),
})

export const editorContentSchema = z.object({
    time: z.number().optional(),
    version: z.string().optional(),

    blocks: z.array(z.union([
        blockSchema.extend({
            type: z.literal('paragraph'),
            data: z.object({
                text: z.string(),
            }),
        }),

        blockSchema.extend({
            type: z.literal('header'),
            data: z.object({
                text: z.string(),
                level: z.literal([1, 2, 3, 4, 5, 6]),
            }),
        }),

        blockSchema.extend({
            type: z.literal('list'),
            data: z.object({
                style: z.enum(['ordered', 'unordered', 'checklist']),
                meta: z.record(z.string(), z.unknown()).optional(),
                items: z.array(listItemSchema),
            }),
        }),

        blockSchema.extend({
            type: z.literal('quote'),
            data: z.record(z.string(), z.unknown()),
        }),

        blockSchema.extend({
            type: z.literal('image'),
            data: z.object({
                file: imageFileSchema,
                caption: z.string().optional(),
                withBorder: z.boolean().optional(),
                withBackground: z.boolean().optional(),
                stretched: z.boolean().optional(),
            }),
        }),

        blockSchema.extend({
            type: z.literal('gallery'),
            data: z.object({
                images: z.array(z.object({
                    file: imageFileSchema,
                })),
            }),
        }),
    ])),
});

export type TEditorContent = z.infer<typeof editorContentSchema>;