import type { ReactNode } from 'react';

/**
 * The right-hand preview: a quiet header with the message meta, then the
 * rendered email in an iframe. Sticky on wide screens so it stays in view
 * while the form scrolls.
 */
export function PreviewFrame({
    meta,
    html,
    title,
    empty,
}: {
    meta: ReactNode;
    html: string | null;
    title: string;
    empty: string;
}) {
    return (
        <div className="overflow-hidden rounded-xl border bg-card">
            <div className="space-y-1 border-b px-4 py-3 text-sm">{meta}</div>
            {html ? (
                <iframe
                    title={title}
                    srcDoc={html}
                    sandbox=""
                    className="h-[70vh] min-h-[28rem] w-full border-0 bg-white lg:h-[calc(100vh-15rem)]"
                />
            ) : (
                <div className="flex h-[28rem] items-center justify-center px-6 text-center text-sm text-muted-foreground">
                    {empty}
                </div>
            )}
        </div>
    );
}

export function MetaRow({
    label,
    children,
}: {
    label: string;
    children: ReactNode;
}) {
    return (
        <div className="flex gap-3">
            <span className="w-14 shrink-0 text-muted-foreground">{label}</span>
            <span className="min-w-0 truncate">{children}</span>
        </div>
    );
}

/** Form on the left, preview on the right; stacked on small screens. */
export function ComposerLayout({
    form,
    preview,
}: {
    form: ReactNode;
    preview: ReactNode;
}) {
    return (
        <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,24rem)_minmax(0,1fr)]">
            <div className="space-y-6">{form}</div>
            <div className="lg:sticky lg:top-4">{preview}</div>
        </div>
    );
}
