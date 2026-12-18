import { getDictionary, getLocale } from '@/i18n/get-dictionary';
import { getBlogPost, getRelatedPosts } from '@/lib/blog';
import { Metadata } from 'next';
import { ProgressLink as Link } from '@/components/custom/progress-link';
import Image from 'next/image';
import { formatDate, formatTag } from '@/lib/utils';
import { notFound } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import MdxComponents from '@/components/custom/mdx-components';
import { MDXRemote } from 'next-mdx-remote/rsc';
import ReadingProgressBar from '@/components/blog/reading-progress-bar';
import ShareButtons from '@/components/blog/share-buttons';

const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://tabarro3.ma';

export async function generateMetadata({
    params,
}: {
    params: Promise<{ slug: string }>;
}): Promise<Metadata> {
    const { slug } = await params;
    try {
        const locale = await getLocale();
        const post = await getBlogPost(slug, locale);

        if (!post) {
            return {
                title: 'Blog Post Not Found | tabarro3',
            };
        }

        // Use the post's cover image directly as the OG image when available;
        // fall back to the dynamically-generated text card only when there is none.
        const hasCover =
            post.coverImage && post.coverImage !== '/blog-placeholder.jpg';
        const ogImageUrl = hasCover
            ? post.coverImage.startsWith('http')
                ? post.coverImage
                : `${baseUrl}${post.coverImage}`
            : `${baseUrl}/api/og?title=${encodeURIComponent(post.title)}&description=${encodeURIComponent(post.excerpt)}`;

        return {
            title: post.title,
            description: post.excerpt,
            openGraph: {
                title: post.title,
                description: post.excerpt,
                type: 'article',
                images: [
                    {
                        url: ogImageUrl,
                        width: 1200,
                        height: 630,
                        alt: post.title,
                    },
                ],
            },
            twitter: {
                card: 'summary_large_image',
                title: post.title,
                description: post.excerpt,
                images: [
                    {
                        url: ogImageUrl,
                        width: 1200,
                        height: 630,
                        alt: post.title,
                    },
                ],
            },
        };
    } catch (error) {
        console.error('Error generating metadata:', error);
        return {
            title: 'Blog Post | tabarro3',
        };
    }
}

export default async function BlogPostPage({
    params,
}: {
    params: Promise<{ slug: string }>;
}) {
    const { slug } = await params;
    const dict = await getDictionary();
    const locale = await getLocale();

    const post = await getBlogPost(slug, locale);

    if (!post) {
        notFound();
    }

    const relatedPosts = await getRelatedPosts(slug, post.tags, locale);

    return (
        <>
            <ReadingProgressBar />

            <div className="container mx-auto max-w-6xl px-4 py-10">
                <Link
                    href="/blog"
                    className="mb-8 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
                >
                    <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
                    {dict.blog?.backToBlog || 'Back to Blog'}
                </Link>

                <header className="mb-8 max-w-3xl">
                    <p className="mb-3 flex flex-wrap items-center gap-x-2 text-sm text-muted-foreground">
                        {post.tags[0] && (
                            <span className="font-medium text-brand-600 dark:text-brand-400">
                                {formatTag(post.tags[0])}
                            </span>
                        )}
                        <time dateTime={post.publishDate}>
                            {formatDate(post.publishDate, locale)}
                        </time>
                        <span>{post.author}</span>
                    </p>
                    <h1 className="font-display text-3xl font-semibold leading-tight text-foreground md:text-5xl">
                        {post.title}
                    </h1>
                </header>

                <div className="relative mb-12 aspect-[21/9] overflow-hidden rounded-xl border bg-muted">
                    <Image
                        src={post.coverImage}
                        alt=""
                        fill
                        priority
                        sizes="(min-width: 1152px) 1100px, 100vw"
                        className="object-cover"
                    />
                </div>

                <div className="grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,1fr)_18rem]">
                    <article className="min-w-0 max-w-3xl">
                        <div className="prose prose-lg max-w-none prose-headings:font-display prose-headings:font-semibold prose-headings:text-foreground prose-p:text-foreground/80 prose-a:text-brand-600 dark:prose-a:text-brand-400 prose-strong:text-foreground prose-img:rounded-lg">
                            {typeof post.content === 'string' && (
                                <MDXRemote
                                    source={post.content}
                                    components={MdxComponents}
                                    options={{
                                        mdxOptions: {
                                            remarkPlugins: [],
                                            rehypePlugins: [],
                                        },
                                    }}
                                />
                            )}
                        </div>

                        <footer className="mt-12 space-y-6 border-t pt-6">
                            {post.tags.length > 0 && (
                                <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
                                    {post.tags.map(tag => (
                                        <li key={tag}>{formatTag(tag)}</li>
                                    ))}
                                </ul>
                            )}
                            <ShareButtons
                                url={`${baseUrl}/blog/${post.slug}`}
                                title={post.title}
                                description={post.excerpt}
                                dict={dict}
                            />
                        </footer>
                    </article>

                    <aside className="space-y-8 lg:sticky lg:top-24 lg:self-start">
                        <div className="rounded-xl border border-brand-200 bg-brand-50 p-5 dark:border-brand-900 dark:bg-brand-950/40">
                            <h2 className="font-display text-lg font-semibold text-foreground">
                                {dict.blog?.donateNow || 'Donate Blood Today'}
                            </h2>
                            <p className="mb-4 mt-2 text-sm leading-relaxed text-muted-foreground">
                                {dict.blog?.donateMessage ||
                                    'Your donation can save up to three lives. Find donation centers near you.'}
                            </p>
                            <Button asChild size="sm">
                                <Link href="/campaigns">
                                    {dict.blog?.findCampaigns ||
                                        'Find Campaigns'}
                                </Link>
                            </Button>
                        </div>

                        {relatedPosts.length > 0 && (
                            <section>
                                <h2 className="mb-4 text-sm font-medium text-foreground">
                                    {dict.blog?.relatedPosts || 'Related Posts'}
                                </h2>
                                <ul className="divide-y">
                                    {relatedPosts.slice(0, 3).map(related => (
                                        <li key={related.id}>
                                            <Link
                                                href={`/blog/${related.slug}`}
                                                className="group flex gap-3 py-3 first:pt-0"
                                            >
                                                <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-md border bg-muted">
                                                    <Image
                                                        src={related.coverImage}
                                                        alt=""
                                                        fill
                                                        sizes="56px"
                                                        className="object-cover"
                                                    />
                                                </div>
                                                <div className="min-w-0">
                                                    <p className="text-sm font-medium leading-snug text-foreground line-clamp-2 group-hover:text-brand-600 dark:group-hover:text-brand-400">
                                                        {related.title}
                                                    </p>
                                                    <p className="mt-1 text-xs text-muted-foreground">
                                                        {formatDate(
                                                            related.publishDate,
                                                            locale,
                                                        )}
                                                    </p>
                                                </div>
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            </section>
                        )}
                    </aside>
                </div>
            </div>
        </>
    );
}
