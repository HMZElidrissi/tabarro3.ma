import { getDictionary, getLocale } from '@/i18n/get-dictionary';
import { getBlogPosts } from '@/lib/blog';
import { Metadata } from 'next';
import { ArrowRight } from 'lucide-react';
import { ProgressLink as Link } from '@/components/custom/progress-link';
import Image from 'next/image';
import { formatDate } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import BlogPostGrid from '@/components/blog/blog-post-grid';
import { PageHeader } from '@/components/custom/page-header';

const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://tabarro3.ma';

export async function generateMetadata(): Promise<Metadata> {
    const dict = await getDictionary();

    return {
        title: dict.blog?.title || 'Blog | tabarro3',
        description:
            dict.blog?.description ||
            'The latest blood donation news and articles',
        keywords: [
            'Blog - tabarro3',
            'Dernières actualités et articles sur le don de sang au Maroc',
            'Don de sang au Maroc',
            'Actualités du don de sang',
            'Articles sur le don de sang',
            'Blog du don de sang',
            'Don de sang au Maroc',
        ],
        openGraph: {
            title: dict.blog?.title || 'Blog | tabarro3',
            description:
                dict.blog?.description ||
                'The latest blood donation news and articles',
            images: [
                {
                    url: `${baseUrl}/api/og?title=${encodeURIComponent('Blog - tabarro3')}&description=${encodeURIComponent('Découvrez les dernières actualités et articles sur le don de sang au Maroc')}`,
                    width: 1200,
                    height: 630,
                    alt: 'Blog - tabarro3',
                },
            ],
        },
        twitter: {
            title: dict.blog?.title || 'Blog | tabarro3',
            description:
                dict.blog?.description ||
                'The latest blood donation news and articles',
            images: [
                {
                    url: `${baseUrl}/api/og?title=${encodeURIComponent('Blog - tabarro3')}&description=${encodeURIComponent('Découvrez les dernières actualités et articles sur le don de sang au Maroc')}`,
                    width: 1200,
                    height: 630,
                    alt: 'Blog - tabarro3',
                },
            ],
        },
        alternates: {
            canonical: `${baseUrl}/blog`,
        },
    };
}

export default async function BlogPage() {
    const dict = await getDictionary();
    const locale = await getLocale();
    const posts = await getBlogPosts(locale);

    const featuredPost = posts[0];
    const regularPosts = posts.slice(1);
    const readMore = dict.blog?.readMore || 'Read more';

    return (
        <div className="bg-background">
            <div className="container mx-auto px-4 py-16">
                <PageHeader
                    title={dict.blog?.title}
                    description={dict.blog?.description}
                />

                {featuredPost && (
                    <section className="mb-16 grid items-center gap-8 md:grid-cols-2 md:gap-12">
                        <div className="relative aspect-[4/3] overflow-hidden rounded-xl border bg-muted">
                            <Image
                                src={featuredPost.coverImage}
                                alt=""
                                fill
                                priority
                                sizes="(min-width: 768px) 50vw, 100vw"
                                className="object-cover"
                            />
                        </div>

                        <div>
                            <p className="mb-3 flex flex-wrap items-center gap-x-2 text-sm text-muted-foreground">
                                <span className="font-medium text-brand-600 dark:text-brand-400">
                                    {dict.blog?.featured || 'Featured'}
                                </span>
                                <time dateTime={featuredPost.publishDate}>
                                    {formatDate(
                                        featuredPost.publishDate,
                                        locale,
                                    )}
                                </time>
                                <span>{featuredPost.author}</span>
                            </p>
                            <h2 className="mb-4 font-display text-3xl font-semibold leading-tight text-foreground md:text-4xl">
                                <Link href={`/blog/${featuredPost.slug}`}>
                                    {featuredPost.title}
                                </Link>
                            </h2>
                            {featuredPost.excerpt && (
                                <p className="mb-6 text-base leading-relaxed text-muted-foreground line-clamp-4">
                                    {featuredPost.excerpt}
                                </p>
                            )}
                            <Button asChild>
                                <Link href={`/blog/${featuredPost.slug}`}>
                                    {readMore}
                                    <ArrowRight className="h-4 w-4 rtl:rotate-180" />
                                </Link>
                            </Button>
                        </div>
                    </section>
                )}

                <BlogPostGrid
                    posts={regularPosts}
                    locale={locale}
                    dictionary={dict}
                />
            </div>
        </div>
    );
}
