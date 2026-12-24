import { MagicTweet } from '@/components/custom/tweet-card';
import Marquee from '@/components/custom/marquee';
import { savedTweets } from '@/config/tweets';

interface TweetMarqueeProps {
    dict: any;
}

export default function TweetMarquee({ dict }: TweetMarqueeProps) {
    return (
        <div
            className="section-band relative flex max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-20 flex-col items-center justify-center overflow-hidden"
            dir="ltr"
        >
            <h2 className="font-display text-3xl font-semibold text-foreground sm:text-4xl  tracking-tight text-center">
                {dict.testimonials?.title || 'What they say about us'}
            </h2>

            <div className="mt-10">
                <Marquee reverse pauseOnHover className="[--duration:60s]">
                    {savedTweets
                        .slice()
                        .reverse()
                        .map(tweet => (
                            <div
                                key={`reverse-${tweet.id_str}`}
                                className="mx-2"
                            >
                                <MagicTweet
                                    tweet={tweet}
                                    className="shadow-lg w-80"
                                />
                            </div>
                        ))}
                </Marquee>
            </div>
        </div>
    );
}
