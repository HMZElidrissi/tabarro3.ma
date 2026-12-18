'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
    Facebook,
    Linkedin,
    Whatsapp,
    XTwitter,
} from '@/components/social-icons/icons';
import { Check, Link2 } from 'lucide-react';

interface ShareButtonsProps {
    url: string;
    title: string;
    description?: string;
    dict: any;
}

/** One quiet row of icon buttons. No per-network brand colors. */
export default function ShareButtons({ url, title, dict }: ShareButtonsProps) {
    const [copied, setCopied] = useState(false);

    const copy = () => {
        navigator.clipboard.writeText(url);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const targets = [
        {
            label: 'X',
            Icon: XTwitter,
            href: `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`,
        },
        {
            label: 'Facebook',
            Icon: Facebook,
            href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
        },
        {
            label: 'LinkedIn',
            Icon: Linkedin,
            href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
        },
        {
            label: 'WhatsApp',
            Icon: Whatsapp,
            href: `https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}`,
        },
    ];

    return (
        <div className="flex flex-wrap items-center gap-2">
            <span className="me-1 text-sm text-muted-foreground">
                {dict.blog?.share || 'Share'}
            </span>
            {targets.map(({ label, Icon, href }) => (
                <Button
                    key={label}
                    asChild
                    variant="outline"
                    size="icon"
                    className="h-9 w-9 text-muted-foreground hover:text-foreground"
                >
                    <a
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Share on ${label}`}
                    >
                        <Icon className="h-4 w-4" />
                    </a>
                </Button>
            ))}
            <Button
                variant="outline"
                size="icon"
                className="h-9 w-9 text-muted-foreground hover:text-foreground"
                onClick={copy}
                aria-label="Copy link"
            >
                {copied ? (
                    <Check className="h-4 w-4" />
                ) : (
                    <Link2 className="h-4 w-4" />
                )}
            </Button>
        </div>
    );
}
