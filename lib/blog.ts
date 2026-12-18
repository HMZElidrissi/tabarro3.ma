import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import { cache } from 'react';
import { BlogPost } from '@/types/post';

const contentDirectory = path.join(process.cwd(), 'blog');

/** A bad or missing date sorts as oldest instead of breaking the page. */
function timeOf(date: unknown): number {
    const t = new Date(String(date)).getTime();
    return Number.isNaN(t) ? 0 : t;
}

/** Excerpts are written by hand and sometimes carry raw links or markdown. */
function cleanExcerpt(text: unknown): string {
    if (typeof text !== 'string') return '';
    return text
        .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
        .replace(/https?:\/\/\S+/g, '')
        .replace(/[*_`#>]+/g, '')
        .replace(/\s+/g, ' ')
        .replace(/\s*[:–-]\s*$/, '')
        .trim();
}

// Get all blog posts for a specific locale
export const getBlogPosts = cache(
    async (locale: string = 'fr'): Promise<BlogPost[]> => {
        try {
            const localeDir = path.join(contentDirectory, locale);

            if (!fs.existsSync(localeDir)) {
                console.warn(
                    `Blog directory for locale ${locale} does not exist`,
                );
                return [];
            }

            const files = fs.readdirSync(localeDir);
            const mdxFiles = files.filter(file => file.endsWith('.mdx'));

            const posts = mdxFiles
                .map(fileName => {
                    const slug = fileName.replace('.mdx', '');
                    const filePath = path.join(localeDir, fileName);
                    const fileContents = fs.readFileSync(filePath, 'utf8');
                    const { data, content } = matter(fileContents);

                    return {
                        id: slug,
                        title: data.title || 'Untitled',
                        slug,
                        excerpt: cleanExcerpt(data.excerpt),
                        publishDate:
                            data.publishDate || new Date().toISOString(),
                        author: data.author || 'tabarro3 Team',
                        coverImage: data.coverImage || '/blog-placeholder.jpg',
                        tags: data.tags || [],
                        content: content,
                    } as BlogPost;
                })
                .filter(post => post.title !== 'Untitled') // Filter out drafts
                // Scheduled posts stay hidden from lists until their day.
                .filter(post => timeOf(post.publishDate) <= Date.now())
                // Newest first; posts on the same day keep a stable order.
                .sort(
                    (a, b) =>
                        timeOf(b.publishDate) - timeOf(a.publishDate) ||
                        b.slug.localeCompare(a.slug),
                );

            return posts;
        } catch (error) {
            console.error('Error fetching blog posts:', error);
            return [];
        }
    },
);

// Get a single blog post by slug
export const getBlogPost = cache(
    async (slug: string, locale: string = 'fr'): Promise<BlogPost | null> => {
        try {
            const localeDir = path.join(contentDirectory, locale);
            const filePath = path.join(localeDir, `${slug}.mdx`);

            if (!fs.existsSync(filePath)) {
                return null;
            }

            const fileContents = fs.readFileSync(filePath, 'utf8');
            const { data, content } = matter(fileContents);

            return {
                id: slug,
                title: data.title || 'Untitled',
                slug,
                excerpt: cleanExcerpt(data.excerpt),
                publishDate: data.publishDate || new Date().toISOString(),
                author: data.author || 'tabarro3 Team',
                coverImage: data.coverImage || '/blog-placeholder.jpg',
                tags: data.tags || [],
                content: content,
            } as BlogPost;
        } catch (error) {
            console.error('Error fetching blog post:', error);
            return null;
        }
    },
);

// Get related posts based on tags
export async function getRelatedPosts(
    currentSlug: string,
    tags: string[],
    locale: string,
    limit: number = 3,
): Promise<BlogPost[]> {
    try {
        const allPosts = await getBlogPosts(locale);

        const relatedPosts = allPosts
            .filter(post => post.slug !== currentSlug)
            .filter(post => post.tags.some(tag => tags.includes(tag)))
            .slice(0, limit);

        return relatedPosts;
    } catch (error) {
        console.error('Error fetching related posts:', error);
        return [];
    }
}

// Get all blog slugs for static generation
export async function getAllBlogSlugs(
    locale: string = 'fr',
): Promise<string[]> {
    try {
        const localeDir = path.join(contentDirectory, locale);

        if (!fs.existsSync(localeDir)) {
            return [];
        }

        const files = fs.readdirSync(localeDir);
        return files
            .filter(file => file.endsWith('.mdx'))
            .map(file => file.replace('.mdx', ''));
    } catch (error) {
        console.error('Error fetching blog slugs:', error);
        return [];
    }
}
