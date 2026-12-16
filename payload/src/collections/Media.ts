import type { CollectionConfig } from 'payload'

export const Media: CollectionConfig = {
  slug: 'media',
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      required: true,
    },
  ],
  upload: {
    // Without a bucket (S3_* variables), files are written here: a Shipo volume, e.g. /data/uploads.
    staticDir: process.env.UPLOADS_DIR || 'media',
  },
}
