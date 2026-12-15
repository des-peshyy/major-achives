# Crab Kids

Crab Kids is a Next.js e-commerce catalogue for school shoes in Kenya. Customers browse products and order through WhatsApp. Administrators manage shoe details, images, and size stock.

## Stack

- Next.js 16 App Router
- React 19
- TypeScript
- Tailwind CSS 4
- Prisma 6
- PostgreSQL on Neon
- Cloudinary REST uploads
- Vitest

## Local setup

Requirements:

- Node.js 20 or newer
- A PostgreSQL database

Install dependencies:

```bash
npm install
```

Copy the environment template:

```bash
cp .env.example .env
```

Fill in the environment variables, then set up the database:

```bash
npm run db:migrate
npm run db:seed
npm run dev
```

Open `http://localhost:3000`.

## Environment variables

- `DATABASE_URL`: PostgreSQL connection string used by the application.
- `ADMIN_PASSWORD`: temporary plain-password value for admin login.
- `AUTH_SECRET`: random secret of at least 32 characters for signing JWT sessions.
- `NEXT_PUBLIC_WHATSAPP_NUMBER`: WhatsApp number in international format without `+` or spaces.
- `CLOUDINARY_CLOUD_NAME`: Cloudinary cloud name.
- `CLOUDINARY_API_KEY`: Cloudinary API key.
- `CLOUDINARY_API_SECRET`: Cloudinary API secret.
- `NEXT_PUBLIC_SITE_URL`: Public deployed site URL for metadata, sitemap, and robots.

Generate a local auth secret with:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
```

## Database

Create or apply migrations:

```bash
npm run db:migrate
```

Seed sample shoes:

```bash
npm run db:seed
```

Inspect the database:

```bash
npm run db:studio
```

Changing `prisma/schema.prisma` or adding migrations requires separate approval.

### Neon runtime and migration URLs

Neon commonly provides pooled and direct connection strings. The pooled URL is suitable for serverless application queries at runtime. A direct URL is better for Prisma migrations and administrative database operations.

The recommended future configuration is:

```text
DATABASE_URL=<pooled Neon URL>
DIRECT_URL=<direct Neon URL>
```

To enable it, `prisma/schema.prisma` would need the following schema change:

```prisma
datasource db {
  provider  = "postgresql"
  url       = env("DATABASE_URL")
  directUrl = env("DIRECT_URL")
}
```

Do not add `DIRECT_URL` or `directUrl` until explicitly approved. It requires a schema change and should be reviewed with the existing migration history.

## Testing and quality

```bash
npm test
npx tsc --noEmit
npm run lint
npm run build
```

## Deploying to Vercel

1. Import the repository into Vercel.
2. Set the environment variables listed above.
3. Set `DATABASE_URL` to the Neon PostgreSQL URL.
4. Set `NEXT_PUBLIC_SITE_URL` to the public Vercel domain.
5. Deploy.

Run approved migrations before or during deployment using a database shell or a separately configured migration environment. `npm install` runs `prisma generate`.
