import { getDictionary, getLocale } from '@/i18n/get-dictionary';
import { Metadata } from 'next';
import Image from 'next/image';
import { ArrowUpRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ProgressLink as Link } from '@/components/custom/progress-link';

const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://tabarro3.ma';

export async function generateMetadata(): Promise<Metadata> {
    const dict = await getDictionary();
    const lang = await getLocale();

    return {
        title: dict.about?.title || 'About Us | tabarro3',
        description:
            dict.about?.mission?.description ||
            'Learn about tabarro3, our mission to provide accurate information about blood donation in Morocco.',
        openGraph: {
            title: dict.about?.title || 'About Us | tabarro3',
            description:
                dict.about?.mission?.description ||
                'Learn about tabarro3, our mission to provide accurate information about blood donation in Morocco.',
            images: [
                {
                    url: `${baseUrl}/api/og?title=${encodeURIComponent('À propos de tabarro3')}&description=${encodeURIComponent('Découvrez notre mission pour fournir des informations précises sur le don de sang au Maroc')}`,
                    width: 1200,
                    height: 630,
                    alt: dict.about?.title || 'About Us | tabarro3',
                },
            ],
            locale: lang === 'ar' ? 'ar_MA' : lang === 'fr' ? 'fr_FR' : 'en_US',
            type: 'website',
        },
        twitter: {
            title: dict.about?.title || 'About Us | tabarro3',
            description:
                dict.about?.mission?.description ||
                'Learn about tabarro3, our mission to provide accurate information about blood donation in Morocco.',
            images: [
                {
                    url: `${baseUrl}/api/og?title=${encodeURIComponent('À propos de tabarro3')}&description=${encodeURIComponent('Découvrez notre mission pour fournir des informations précises sur le don de sang au Maroc')}`,
                    width: 1200,
                    height: 630,
                    alt: dict.about?.title || 'About Us | tabarro3',
                },
            ],
        },
    };
}

export default async function AboutPage() {
    const dict = await getDictionary();
    const about = dict.about ?? {};

    const whatWeDo = [
        about.whatWeDo?.smartConnection,
        about.whatWeDo?.instantNotification,
        about.whatWeDo?.localEvents,
        about.whatWeDo?.simplified,
        about.whatWeDo?.locations,
        about.whatWeDo?.news,
    ];

    return (
        <div className="bg-background">
            <header className="bg-gradient-to-br from-brand-600 to-brand-800 dark:bg-card dark:bg-none">
                <div className="container mx-auto px-4 py-14 text-center">
                    <h1 className="text-3xl font-semibold text-white md:text-5xl dark:text-foreground">
                        {about.title}
                    </h1>
                    <p className="mx-auto mt-4 max-w-3xl text-lg leading-relaxed text-white/85 md:text-xl dark:text-muted-foreground">
                        {about.welcome}
                    </p>
                </div>
            </header>

            {/* Mission */}
            <section className="container mx-auto px-4 py-16 lg:py-20">
                <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
                    <div>
                        <h2 className="text-2xl font-semibold text-foreground md:text-3xl">
                            {about.mission?.title}
                        </h2>
                        <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
                            {about.mission?.description}
                        </p>
                    </div>
                    <div className="relative h-64 overflow-hidden rounded-2xl lg:h-96">
                        <Image
                            src="/slider-images/slider-5.jpg"
                            alt="Rotaract Les Mérinides"
                            fill
                            className="object-cover"
                            sizes="(max-width: 1024px) 100vw, 50vw"
                        />
                    </div>
                </div>
            </section>

            {/* What we do */}
            <section className="border-t border-border/60 py-16 lg:py-20">
                <div className="container mx-auto px-4">
                    <h2 className="text-2xl font-semibold text-foreground md:text-3xl">
                        {about.whatWeDo?.title}
                    </h2>
                    <ol className="mt-10 grid gap-x-10 gap-y-10 md:grid-cols-2 lg:grid-cols-3">
                        {whatWeDo.map((item, i) => (
                            <li key={i} className="border-t border-border pt-5">
                                <span className="font-display text-sm font-semibold tabular-nums text-brand-600 dark:text-brand-400">
                                    {String(i + 1).padStart(2, '0')}
                                </span>
                                <h3 className="mt-2 text-lg font-medium text-foreground">
                                    {item?.title}
                                </h3>
                                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                                    {item?.description}
                                </p>
                            </li>
                        ))}
                    </ol>
                </div>
            </section>

            {/* Why & how to help */}
            <section className="border-t border-border/60 py-16 lg:py-20">
                <div className="container mx-auto grid gap-12 px-4 lg:grid-cols-2 lg:gap-16">
                    <div>
                        <h2 className="text-2xl font-semibold text-foreground md:text-3xl">
                            {about.why?.title}
                        </h2>
                        <p className="mt-4 leading-relaxed text-muted-foreground">
                            {about.why?.description}
                        </p>
                    </div>
                    <div>
                        <h2 className="text-2xl font-semibold text-foreground md:text-3xl">
                            {about.howToHelp?.title}
                        </h2>
                        <p className="mt-4 leading-relaxed text-muted-foreground">
                            {about.howToHelp?.description}
                        </p>
                        <Button asChild className="mt-6">
                            <Link href="/sign-up">{dict.common?.signUp}</Link>
                        </Button>
                    </div>
                </div>
            </section>

            {/* Team & contact */}
            <section className="border-t border-border/60 bg-muted/30 py-16 lg:py-20">
                <div className="container mx-auto grid gap-12 px-4 lg:grid-cols-2 lg:gap-16">
                    <div>
                        <h2 className="text-2xl font-semibold text-foreground md:text-3xl">
                            {about.team?.title}
                        </h2>
                        <ul className="mt-6 divide-y divide-border/60 border-y border-border/60">
                            {about.team?.members?.map(
                                (member: any, index: number) => (
                                    <li key={index}>
                                        <a
                                            href={member.url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="group flex items-center justify-between py-3 text-foreground transition-colors hover:text-brand-600 dark:hover:text-brand-400"
                                        >
                                            <span className="text-base font-medium">
                                                {member.name}
                                            </span>
                                            <ArrowUpRight
                                                aria-hidden="true"
                                                className="h-4 w-4 text-muted-foreground rtl:-scale-x-100"
                                            />
                                        </a>
                                    </li>
                                ),
                            )}
                        </ul>
                    </div>

                    <div>
                        <h2 className="text-2xl font-semibold text-foreground md:text-3xl">
                            {about.contact?.title}
                        </h2>
                        <p className="mt-4 leading-relaxed text-muted-foreground">
                            {about.contact?.description}
                        </p>
                        <a
                            href={`mailto:${about.contact?.email}`}
                            dir="ltr"
                            className="mt-3 inline-block text-lg font-medium text-brand-700 underline-offset-4 hover:underline dark:text-brand-400"
                        >
                            {about.contact?.email}
                        </a>
                        <p className="mt-8 border-t border-border/60 pt-6 text-sm text-muted-foreground">
                            {about.thanks}
                        </p>
                    </div>
                </div>
            </section>
        </div>
    );
}
