-- =============================================
-- NIPSLIP SEED DATA
-- Run this after schema.sql to populate sample videos
-- =============================================

-- Clear existing videos (optional)
-- TRUNCATE public.videos CASCADE;

-- Insert sample videos
INSERT INTO public.videos (title, description, url, thumbnail_url, blurred_thumbnail_url, is_premium, duration, views) VALUES
-- Free Videos
(
    'Getting Started with React',
    'Learn the basics of React in this beginner-friendly tutorial. We cover components, props, state, and hooks.',
    'https://example.com/videos/react-basics.mp4',
    'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800&q=80',
    NULL,
    FALSE,
    1200,
    15420
),
(
    'Advanced TypeScript Patterns',
    'Deep dive into advanced TypeScript patterns including generics, utility types, and type guards.',
    'https://example.com/videos/typescript-advanced.mp4',
    'https://images.unsplash.com/photo-1516116216624-53e697fedbea?w=800&q=80',
    NULL,
    FALSE,
    2400,
    8930
),
(
    'Introduction to Docker',
    'Get started with containerization using Docker. Learn images, containers, and docker-compose.',
    'https://example.com/videos/docker-intro.mp4',
    'https://images.unsplash.com/photo-1605745341112-85968b19335b?w=800&q=80',
    NULL,
    FALSE,
    1800,
    22100
),
(
    'CSS Grid Layout Tutorial',
    'Master CSS Grid with practical examples. Build responsive layouts without frameworks.',
    'https://example.com/videos/css-grid.mp4',
    'https://images.unsplash.com/photo-1507721999472-8ed4421c4af2?w=800&q=80',
    NULL,
    FALSE,
    1500,
    18750
),

-- Premium Videos
(
    'Building a SaaS from Scratch',
    'Complete guide to building a production-ready SaaS application with authentication, payments, and deployment.',
    'https://example.com/videos/saas-tutorial.mp4',
    'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&q=80',
    'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=100&q=20',
    TRUE,
    7200,
    3250
),
(
    'Mastering Next.js 15',
    'Everything you need to know about Next.js 15 - App Router, Server Components, Actions, and more.',
    'https://example.com/videos/nextjs-mastery.mp4',
    'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&q=80',
    'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=100&q=20',
    TRUE,
    5400,
    6780
),
(
    'System Design Masterclass',
    'Learn how to design scalable systems used by top tech companies. Covers databases, caching, and microservices.',
    'https://example.com/videos/system-design.mp4',
    'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=800&q=80',
    'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=100&q=20',
    TRUE,
    9000,
    12340
),
(
    'Full-Stack AI Applications',
    'Build production AI applications with OpenAI, LangChain, and vector databases.',
    'https://example.com/videos/ai-fullstack.mp4',
    'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=800&q=80',
    'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=100&q=20',
    TRUE,
    6300,
    9450
),
(
    'Advanced React Patterns',
    'Level up your React skills with compound components, render props, custom hooks, and state machines.',
    'https://example.com/videos/react-patterns.mp4',
    'https://images.unsplash.com/photo-1581276879432-15e50529f34b?w=800&q=80',
    'https://images.unsplash.com/photo-1581276879432-15e50529f34b?w=100&q=20',
    TRUE,
    4500,
    5670
),
(
    'DevOps Pipeline Automation',
    'Set up complete CI/CD pipelines with GitHub Actions, Docker, Kubernetes, and cloud providers.',
    'https://example.com/videos/devops-automation.mp4',
    'https://images.unsplash.com/photo-1618401471353-b98afee0b2eb?w=800&q=80',
    'https://images.unsplash.com/photo-1618401471353-b98afee0b2eb?w=100&q=20',
    TRUE,
    5100,
    4320
);
