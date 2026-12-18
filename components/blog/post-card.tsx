import Image from 'next/image';
import { ArrowRight } from 'lucide-react';
import { ProgressLink as Link } from '@/components/custom/progress-link';
import { formatDate, formatTag } from '@/lib/utils';
import { BlogPost } from '@/types/post';

interface PostCardProps {
    post: BlogPost;
    locale: string;
    readMore: string;
}

/** One article in a grid. The whole card is the link. */
export function PostCard({ post, locale, readMore }: PostCardProps) {
    return (
        <Link
            href={`/blog/${post.slug}`}
            className="group flex h-full flex-col overflow-hidden rounded-xl border bg-card card-lift focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
        >
            <div className="relative aspect-[16/9] overflow-hidden bg-muted">
                <Image
                    src={post.coverImage}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
                    className="object-cover"
                />
            </div>

            <div className="flex flex-1 flex-col p-5">
                <p className="mb-2 flex flex-wrap items-center gap-x-2 text-xs text-muted-foreground">
                    {post.tags[0] && (
                        <span className="font-medium text-brand-600 dark:text-brand-400">
                            {formatTag(post.tags[0])}
                        </span>
                    )}
                    <time dateTime={post.publishDate}>
                        {formatDate(post.publishDate, locale)}
                    </time>
                </p>

                <h3 className="font-display text-lg font-semibold leading-snug text-foreground line-clamp-2">
                    {post.title}
                </h3>

                {post.excerpt && (
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground line-clamp-3">
                        {post.excerpt}
                    </p>
                )}

                <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-brand-600 dark:text-brand-400">
                    {readMore}
                    <ArrowRight className="h-4 w-4 rtl:rotate-180" />
                </span>
            </div>
        </Link>
    );
}
