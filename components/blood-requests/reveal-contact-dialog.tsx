'use client';

import { useState, useTransition } from 'react';
import { Phone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { revealRequestContact } from '@/actions/contact-reveal';

interface RevealContactDialogProps {
    requestId: number;
    signedIn: boolean;
    dict: any;
}

type View =
    | { kind: 'form' }
    | { kind: 'emailed' }
    | { kind: 'revealed'; name: string | null; phone: string };

export function RevealContactDialog({
    requestId,
    signedIn,
    dict,
}: RevealContactDialogProps) {
    const t = dict.bloodRequests.reveal;
    const [open, setOpen] = useState(false);
    const [view, setView] = useState<View>({ kind: 'form' });
    const [error, setError] = useState<string | null>(null);
    const [email, setEmail] = useState('');
    const [website, setWebsite] = useState(''); // honeypot
    const [pending, startTransition] = useTransition();

    const submit = () => {
        setError(null);
        startTransition(async () => {
            const res = await revealRequestContact({
                requestId,
                email: signedIn ? undefined : email,
                website,
            });
            if (res.status === 'revealed') {
                setView({
                    kind: 'revealed',
                    name: res.name,
                    phone: res.phone,
                });
            } else if (res.status === 'emailed') {
                setView({ kind: 'emailed' });
            } else {
                setError(t.errors[res.reason] ?? t.errors.failed);
            }
        });
    };

    const onOpenChange = (next: boolean) => {
        setOpen(next);
        if (!next) {
            // Never keep a revealed number in memory once the dialog is closed.
            setView({ kind: 'form' });
            setError(null);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogTrigger asChild>
                <Button
                    variant="default"
                    size="sm"
                    className="w-full bg-green-600 hover:bg-green-700 text-white dark:bg-green-700 dark:hover:bg-green-800"
                >
                    <Phone className="h-4 w-4 me-2" />
                    {t.button}
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>
                        {view.kind === 'emailed' ? t.sentTitle : t.title}
                    </DialogTitle>
                    <DialogDescription>
                        {view.kind === 'emailed'
                            ? t.sentDescription
                            : signedIn
                              ? t.signedInHint
                              : t.description}
                    </DialogDescription>
                </DialogHeader>

                {view.kind === 'revealed' && (
                    <div className="space-y-3">
                        {view.name && (
                            <p className="text-sm text-muted-foreground">
                                {t.contactName}:{' '}
                                <span className="font-medium text-foreground">
                                    {view.name}
                                </span>
                            </p>
                        )}
                        <Button
                            asChild
                            className="w-full bg-green-600 hover:bg-green-700 text-white"
                        >
                            <a href={`tel:${view.phone}`} dir="ltr">
                                <Phone className="h-4 w-4 me-2" />
                                {t.call} {view.phone}
                            </a>
                        </Button>
                    </div>
                )}

                {view.kind === 'form' && (
                    <form
                        className="space-y-3"
                        onSubmit={e => {
                            e.preventDefault();
                            submit();
                        }}
                    >
                        {!signedIn && (
                            <div className="space-y-1.5">
                                <Label htmlFor={`reveal-email-${requestId}`}>
                                    {t.emailLabel}
                                </Label>
                                <Input
                                    id={`reveal-email-${requestId}`}
                                    type="email"
                                    required
                                    autoComplete="email"
                                    dir="ltr"
                                    placeholder={t.emailPlaceholder}
                                    value={email}
                                    onChange={e => setEmail(e.target.value)}
                                />
                            </div>
                        )}
                        {/* Honeypot: hidden from people and assistive tech. */}
                        <input
                            type="text"
                            name="website"
                            tabIndex={-1}
                            autoComplete="off"
                            aria-hidden="true"
                            className="hidden"
                            value={website}
                            onChange={e => setWebsite(e.target.value)}
                        />
                        {error && (
                            <p
                                className="text-sm text-destructive"
                                role="alert"
                            >
                                {error}
                            </p>
                        )}
                        <Button
                            type="submit"
                            className="w-full"
                            disabled={pending || (!signedIn && !email)}
                        >
                            {pending ? t.sending : signedIn ? t.button : t.send}
                        </Button>
                    </form>
                )}

                {view.kind === 'emailed' && (
                    <Button
                        variant="outline"
                        className="w-full"
                        onClick={() => onOpenChange(false)}
                    >
                        {t.close}
                    </Button>
                )}
            </DialogContent>
        </Dialog>
    );
}
