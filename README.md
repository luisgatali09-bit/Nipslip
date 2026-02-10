# Nipslip - Premium Video Streaming Platform

A modern video streaming platform built with Next.js 15, Supabase, and Stripe. Features a sleek dark theme with red accents, premium content paywalls, and secure video delivery.

## Features

- **Video Feed**: Grid layout displaying free and premium content
- **Paywall System**: Premium videos are blurred with upgrade prompts
- **User Authentication**: Email/password auth via Supabase
- **Premium Subscriptions**: One-time payment for lifetime access via Stripe
- **Row Level Security**: Database-level access control for video URLs
- **Responsive Design**: Mobile-first dark theme with Tailwind CSS

## Tech Stack

- **Frontend/Backend**: Next.js 15 (App Router)
- **Styling**: Tailwind CSS
- **Database/Auth**: Supabase (PostgreSQL)
- **Payments**: Stripe
- **Icons**: Lucide React

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- Supabase account
- Stripe account

### 1. Clone and Install

```bash
cd nipslip
npm install
```

### 2. Set Up Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to SQL Editor and run the schema:
   - Run `supabase/schema.sql` to create tables and RLS policies
   - Run `supabase/seed.sql` to add sample videos
3. Get your project credentials from Settings > API

### 3. Set Up Stripe

1. Create a Stripe account at [stripe.com](https://stripe.com)
2. Get your API keys from Developers > API keys
3. Set up a webhook endpoint:
   - Go to Developers > Webhooks
   - Add endpoint: `https://your-domain.com/api/webhooks/stripe`
   - Select events: `checkout.session.completed`, `payment_intent.succeeded`, `payment_intent.payment_failed`
   - Copy the webhook signing secret

### 4. Configure Environment

Copy `.env.local.example` to `.env.local` and fill in your credentials:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

# Stripe
STRIPE_SECRET_KEY=sk_test_xxx
STRIPE_WEBHOOK_SECRET=whsec_xxx
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_xxx

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 5. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
src/
├── app/
│   ├── api/
│   │   ├── checkout/          # Stripe checkout session
│   │   └── webhooks/stripe/   # Stripe webhook handler
│   ├── auth/callback/         # Supabase auth callback
│   ├── login/                 # Login page
│   ├── signup/                # Signup page
│   ├── premium/               # Premium content page
│   ├── upgrade/               # Upgrade page
│   │   └── success/           # Payment success page
│   ├── watch/[id]/            # Video player page
│   ├── layout.tsx
│   └── page.tsx               # Homepage
├── components/
│   ├── layout/
│   │   └── Navbar.tsx
│   ├── providers/
│   │   └── AuthProvider.tsx
│   └── video/
│       ├── VideoCard.tsx
│       └── VideoGrid.tsx
├── lib/
│   ├── supabase/
│   │   ├── admin.ts          # Admin client for webhooks
│   │   ├── client.ts         # Browser client
│   │   └── server.ts         # Server client
│   ├── stripe.ts
│   ├── videos.ts             # Client-side video fetching
│   └── videos.server.ts      # Server-side video fetching
└── types/
    └── database.ts           # TypeScript types
```

## Database Schema

### profiles
| Column | Type | Description |
|--------|------|-------------|
| id | uuid | User ID (FK to auth.users) |
| email | text | User email |
| is_premium | boolean | Premium status |
| stripe_customer_id | text | Stripe customer ID |
| created_at | timestamp | Created date |
| updated_at | timestamp | Updated date |

### videos
| Column | Type | Description |
|--------|------|-------------|
| id | uuid | Video ID |
| title | text | Video title |
| description | text | Video description |
| url | text | Video URL |
| thumbnail_url | text | Thumbnail URL |
| blurred_thumbnail_url | text | Blurred thumbnail for premium |
| is_premium | boolean | Premium content flag |
| duration | integer | Duration in seconds |
| views | integer | View count |
| created_at | timestamp | Created date |

## Security Considerations

1. **Video URL Protection**: The video URL is protected at the application level. For production, use signed URLs from a video hosting provider like Mux or Cloudflare Stream.

2. **RLS Policies**: Row Level Security ensures users can only access their own profile data and that premium status can only be modified by service role (webhooks).

3. **Webhook Verification**: Stripe webhooks are verified using the webhook signing secret.

4. **Blurred Thumbnails**: Store pre-blurred thumbnails for premium content instead of relying on CSS blur (which can be bypassed).

## Production Deployment

For production, consider:

1. **Video Hosting**: Use Mux, Cloudflare Stream, or AWS MediaConvert for proper video delivery with DRM
2. **CDN**: Put your video assets behind a CDN
3. **Signed URLs**: Generate expiring signed URLs for video access
4. **Rate Limiting**: Add rate limiting to API routes
5. **Monitoring**: Set up error tracking and analytics

## License

MIT
