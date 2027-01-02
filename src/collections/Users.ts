import { CollectionConfig } from 'payload';

export const Users: CollectionConfig = {
	slug: 'users',
	admin: {
		useAsTitle: 'email',
	},
	auth: {
		cookies: {
			// Off in development, where some browsers refuse Secure cookies on http://localhost.
			secure: process.env.NODE_ENV === 'production',
		},
	},
	fields: [],
};
