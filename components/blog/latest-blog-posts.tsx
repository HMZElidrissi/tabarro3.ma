import { getBlogPosts } from '@/lib/blog';
import { PostCard } from '@/components/blog/post-card';

interface LatestBlogPostsProps {
    locale: string;
    dictionary: any;
}

export default async function LatestBlogPosts({
    locale,
    dictionary,
}: LatestBlogPostsProps) {
    const posts = await getBlogPosts(locale);

    return (
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 md:py-20 lg:px-8">
            <div className="mb-12 text-center">
                <h2 className="mb-4 font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
                    {dictionary.blog?.title || 'Blood Donation Blog'}
                </h2>
                <p className="mx-auto max-w-2xl text-lg leading-relaxed text-muted-foreground">
                    {dictionary.blog?.description ||
                        'Stories and insights on blood donation, donor experiences, and saving lives.'}
                </p>
            </div>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {posts.slice(0, 3).map(post => (
                    <PostCard
                        key={post.id}
                        post={post}
                        locale={locale}
                        readMore={dictionary.blog?.readMore || 'Read more'}
                    />
                ))}
            </div>
        </div>
    );
}
