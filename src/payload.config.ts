import path from 'path';
import { fileURLToPath } from 'url';
import sharp from 'sharp';
import { buildConfig } from 'payload';
import { postgresAdapter } from '@payloadcms/db-postgres';
import { lexicalEditor } from '@payloadcms/richtext-lexical';
import { Media, Users, Works } from '@/collections';
import { isLocalDatabase } from '@/database';
import { About, Contact } from '@/globals';
import { s3Storage } from '@payloadcms/storage-s3';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default buildConfig({
  editor: lexicalEditor(),

  upload: {
    limits: {
      fileSize: 50_000_000, // 50MB, match Supabase bucket
    },
  },

  typescript: {
    outputFile: path.resolve(__dirname, 'payload-types.ts'),
  },

	collections: [
		Media,
		Works,
		Users,
	],

	globals: [
		About,
		Contact,
	],

	secret: process.env.PAYLOAD_SECRET || '',
  
	db: postgresAdapter({
    pool: {
      connectionString: process.env.SUPABASE_URI,
    },
    // Outside production, Payload changes the tables to match this config on every start.
    // Only a local database gets that by itself; `pnpm db:push` does it for the live one.
    push: process.env.PUSH_SCHEMA === 'true' || isLocalDatabase(process.env.SUPABASE_URI),
    // Without this, a schema push turns row level security off on every table.
    afterSchemaInit: [
      ({ schema }) => {
        for (const table of Object.values(schema.tables)) table.enableRLS();
        return schema;
      },
    ],
  }),
  
	sharp,
	
	plugins: [
		s3Storage({
			clientUploads: true,
			collections: {
				media: {
					prefix: 'media',
				}
			},
			bucket: process.env.S3_BUCKET || '',
			config: {
				forcePathStyle: true,
				credentials: {
					accessKeyId: process.env.S3_ACCESS_KEY_ID || '',
					secretAccessKey: process.env.S3_SECRET_ACCESS_KEY || '',
				},
				region: process.env.S3_REGION || '',
				endpoint: process.env.S3_ENDPOINT || '',
			}
		}),
	],
});