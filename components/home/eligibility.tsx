'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';

interface EligibilityProps {
    dict: any;
    isRTL?: boolean;
}

const TEMPORARY_KEYS = [
    'vaccination',
    'covid',
    'animalSerum',
    'humanSerum',
    'dental',
    'cupping',
    'surgery',
    'usedSyringe',
    'endoscopy',
    'diarrhea',
    'inflammation',
    'piercing',
    'tattoo',
    'tuberculosis',
] as const;

const PERMANENT_KEYS = [
    'bloodTransfusion',
    'leprosy',
    'aids',
    'hepatitis',
] as const;

const MEDICAL_KEYS = [
    'hypertension',
    'diabetes',
    'asthma',
    'heartDisease',
    'neurologicalDisorders',
    'psychiatricDisorders',
    'cancer',
    'malaria',
    'england',
    'ivDrugs',
    'unprotectedSex',
    'maleRelations',
    'cornealTransplant',
    'duraMaterTransplant',
    'growthHormone',
] as const;

function Section({
    index,
    title,
    subtitle,
    children,
}: {
    index: number;
    title?: string;
    subtitle?: string;
    children: ReactNode;
}) {
    return (
        <section className="mt-14">
            <div className="flex items-baseline gap-3">
                <span className="font-display text-sm font-semibold tabular-nums text-brand-600 dark:text-brand-400">
                    {String(index).padStart(2, '0')}
                </span>
                <h2 className="text-xl font-semibold text-foreground">
                    {title}
                </h2>
            </div>
            {subtitle && (
                <p className="mt-1 text-sm text-muted-foreground ps-8">
                    {subtitle}
                </p>
            )}
            <div className="mt-5">{children}</div>
        </section>
    );
}

const listClass =
    'divide-y divide-border/60 rounded-xl border border-border/60 bg-card';

export function EligibilityComponent({ dict }: EligibilityProps) {
    const e = dict.eligibility ?? {};

    const basic = [e.basicRequirements?.age, e.basicRequirements?.weight];
    const temporary = TEMPORARY_KEYS.map(k => e.temporaryDeferrals?.[k]);
    const permanent = PERMANENT_KEYS.map(k => e.permanentDeferrals?.[k]);
    const medical = MEDICAL_KEYS.map(k => e.medicalDecision?.[k]);

    // Pull the figures out of the sentence so they can lead the card.
    const nums = (t?: string) => t?.match(/\d+/g) ?? [];
    const ageNums = nums(basic[0]?.description);
    const weightNums = nums(basic[1]?.description);
    const figures = [
        ageNums.length > 1 ? `${ageNums[0]}–${ageNums[1]}` : ageNums[0],
        weightNums[0] ? `${weightNums[0]} kg` : undefined,
    ];

    return (
        <>
            <header className="bg-gradient-to-br from-brand-600 to-brand-800 dark:bg-card dark:bg-none">
                <div className="mx-auto max-w-3xl px-4 py-14 text-center sm:px-6">
                    <h1 className="text-3xl font-semibold text-white md:text-4xl dark:text-foreground">
                        {e.title}
                    </h1>
                    <p className="mx-auto mt-3 max-w-2xl text-base leading-relaxed text-white/85 dark:text-muted-foreground">
                        {e.description}
                    </p>
                </div>
            </header>

            <div className="mx-auto max-w-3xl px-4 pb-16 pt-4 sm:px-6">
                <Section
                    index={1}
                    title={e.basicRequirementsTitle}
                    subtitle={e.basicRequirementsSubtitle}
                >
                    <div className="grid gap-4 sm:grid-cols-2">
                        {basic.map((req, i) => (
                            <div
                                key={i}
                                className="rounded-xl border border-border/60 bg-card p-6"
                            >
                                {figures[i] && (
                                    <p
                                        dir="ltr"
                                        className="text-start font-display text-5xl font-semibold leading-none tracking-tight text-brand-600 dark:text-brand-400"
                                    >
                                        {figures[i]}
                                    </p>
                                )}
                                <h3 className="mt-4 text-base font-medium text-foreground">
                                    {req?.title}
                                </h3>
                                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                                    {req?.description}
                                </p>
                            </div>
                        ))}
                    </div>
                </Section>

                <Section
                    index={2}
                    title={e.temporaryDeferralsTitle}
                    subtitle={e.temporaryDeferralsSubtitle}
                >
                    <ul className={listClass}>
                        {temporary.map((item, i) => (
                            <li
                                key={i}
                                className="grid grid-cols-[9rem_1fr] items-baseline gap-4 px-4 py-3"
                            >
                                <span className="text-sm font-medium tabular-nums text-brand-700 dark:text-brand-400">
                                    {item?.period}
                                </span>
                                <span className="text-sm text-foreground">
                                    {item?.condition}
                                </span>
                            </li>
                        ))}
                    </ul>
                </Section>

                <Section
                    index={3}
                    title={e.permanentDeferralsTitle}
                    subtitle={e.permanentDeferralsSubtitle}
                >
                    <ul className="divide-y divide-brand-200/70 rounded-xl border border-brand-200/70 bg-brand-50/70 dark:divide-brand-900 dark:border-brand-900 dark:bg-brand-950/30">
                        {permanent.map((text, i) => (
                            <li
                                key={i}
                                className="flex items-center gap-3 px-4 py-3 text-sm text-foreground"
                            >
                                <span
                                    aria-hidden="true"
                                    className="h-1.5 w-1.5 shrink-0 rounded-full bg-brand-600 dark:bg-brand-400"
                                />
                                {text}
                            </li>
                        ))}
                    </ul>
                </Section>

                <Section
                    index={4}
                    title={e.medicalDecisionTitle}
                    subtitle={e.medicalDecisionSubtitle}
                >
                    <ul className="grid gap-px overflow-hidden rounded-xl border border-border/60 bg-border/60 sm:grid-cols-2 sm:[&>li:last-child:nth-child(odd)]:col-span-2">
                        {medical.map((text, i) => (
                            <li
                                key={i}
                                className="bg-card px-4 py-3 text-sm text-foreground"
                            >
                                {text}
                            </li>
                        ))}
                    </ul>
                </Section>

                <section className="mt-14 rounded-2xl border border-brand-200/70 bg-brand-50/70 p-8 text-center dark:border-brand-900 dark:bg-brand-950/30">
                    <h3 className="text-xl font-semibold text-foreground">
                        {e.callToAction?.title}
                    </h3>
                    <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">
                        {e.callToAction?.description}
                    </p>
                    <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
                        <Link
                            href="/campaigns"
                            className="rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-brand-700"
                        >
                            {e.callToAction?.findCampaigns}
                        </Link>
                        <Link
                            href="/requests"
                            className="rounded-lg border border-brand-300 px-5 py-2.5 text-sm font-medium text-brand-700 transition-colors hover:bg-brand-100 dark:border-brand-800 dark:text-brand-300 dark:hover:bg-brand-950"
                        >
                            {e.callToAction?.urgentRequests}
                        </Link>
                    </div>
                </section>
            </div>
        </>
    );
}
