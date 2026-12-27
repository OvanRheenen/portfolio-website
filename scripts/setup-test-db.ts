/**
 * CI and local testing only: creates the Payload tables in an empty throwaway
 * Postgres and fills them with sample content, so `next build` can prerender
 * pages and the smoke tests have something to look at. Payload pushes the schema
 * on connect when NODE_ENV is not production. Never run this against the live database.
 */
import { getPayload } from 'payload';
import config from '@payload-config';

const { hostname } = new URL(process.env.SUPABASE_URI ?? '');
if (hostname !== 'localhost' && hostname !== '127.0.0.1') {
  throw new Error(`setup-test-db: refusing to run against non-local database "${hostname}"`);
}

const payload = await getPayload({ config });

const { totalDocs } = await payload.count({ collection: 'works' });
if (totalDocs === 0) {
  // Written straight to the database: payload.create() would upload a file to S3.
  const image = await payload.db.create({
    collection: 'media',
    data: { filename: 'sample.jpg', mimeType: 'image/jpeg', width: 1200, height: 900, prefix: 'media' },
  });

  for (const category of ['2d', '3d'] as const) {
    await payload.create({
      collection: 'works',
      data: {
        title: `Sample ${category} work`,
        description: 'Sample description',
        year: 2026,
        category,
        medium: 'Paper',
        active: true,
        previewImage: Number(image.id),
        punchholeImage: Number(image.id),
        projectImages: [Number(image.id)],
      },
    });
  }

  await payload.updateGlobal({
    slug: 'about',
    data: {
      role: 'Artist',
      location: 'Amsterdam',
      lead: 'Sample lead',
      paragraphs: [{ paragraph: 'Sample bio' }],
      photo: Number(image.id),
    },
  });
  await payload.updateGlobal({
    slug: 'contact',
    data: { links: [{ medium: 'Email', value: 'sample@example.com', link: 'mailto:sample@example.com' }] },
  });
}

process.exit(0);
