import { BlogPost } from '@/types/post';
import { PostCard } from '@/components/blog/post-card';

interface BlogPostGridProps {
    posts: BlogPost[];
    locale: string;
    dictionary: any;
}

export default function BlogPostGrid({
    posts,
    locale,
    dictionary,
}: BlogPostGridProps) {
    return (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {posts.map(post => (
                <PostCard
                    key={post.id}
                    post={post}
                    locale={locale}
                    readMore={dictionary.blog?.readMore || 'Read more'}
                />
            ))}
        </div>
    );
}
