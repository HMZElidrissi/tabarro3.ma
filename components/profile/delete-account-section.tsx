'use client';

import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Loader2, Trash2 } from 'lucide-react';
import { startTransition, useActionState, useState } from 'react';
import { ActionState } from '@/auth/middleware';
import { deleteAccount } from '@/actions/account';

interface DeleteAccountSectionProps {
    dict: any;
}

export function DeleteAccountSection({ dict }: DeleteAccountSectionProps) {
    const t = dict.profile.deleteAccount;
    // The word the user must type to unlock deletion — comes from dict.common.delete
    const confirmWord: string = dict.common.delete.toLowerCase();

    const [open, setOpen] = useState(false);
    const [typed, setTyped] = useState('');

    const [, deleteAction, deletePending] = useActionState<
        ActionState,
        FormData
    >(deleteAccount, { error: '', success: '' });

    const isConfirmed = typed.trim().toLowerCase() === confirmWord;

    const handleOpenChange = (next: boolean) => {
        if (!next) setTyped(''); // reset input when dialog closes
        setOpen(next);
    };

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!isConfirmed) return;
        const formData = new FormData(e.currentTarget);
        startTransition(async () => {
            await deleteAction(formData);
        });
    };

    return (
        <div className="space-y-3 border-t pt-6">
            <h2 className="text-sm font-medium text-foreground">
                {t.dangerZone}
            </h2>

            <Dialog open={open} onOpenChange={handleOpenChange}>
                <DialogTrigger asChild>
                    <Button
                        variant="outline"
                        size="sm"
                        className="w-full gap-2 border-destructive/40 text-destructive hover:bg-destructive/10 hover:text-destructive"
                    >
                        <Trash2 className="h-4 w-4" />
                        {t.trigger}
                    </Button>
                </DialogTrigger>

                <DialogContent className="sm:max-w-md">
                    <form onSubmit={handleSubmit}>
                        <DialogHeader>
                            <DialogTitle>{t.title}</DialogTitle>
                            <DialogDescription className="text-sm leading-relaxed pt-1">
                                {t.description}
                            </DialogDescription>
                        </DialogHeader>

                        <div className="my-5 space-y-2">
                            <Label
                                htmlFor="delete-account-confirm"
                                className="text-sm font-medium"
                            >
                                {t.confirmLabel}
                            </Label>
                            {/* Hint showing exactly what to type */}
                            <p className="text-xs text-muted-foreground">
                                {t.confirmHint}
                            </p>
                            <Input
                                id="delete-account-confirm"
                                name="confirm"
                                type="text"
                                autoComplete="off"
                                spellCheck={false}
                                value={typed}
                                onChange={e => setTyped(e.target.value)}
                                placeholder={t.confirmPlaceholder}
                            />
                        </div>

                        <DialogFooter className="gap-2 sm:gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => handleOpenChange(false)}
                                disabled={deletePending}
                            >
                                {t.cancel}
                            </Button>
                            <Button
                                type="submit"
                                variant="destructive"
                                disabled={!isConfirmed || deletePending}
                                className="gap-2"
                            >
                                {deletePending ? (
                                    <>
                                        <Loader2 className="h-4 w-4 animate-spin" />
                                        {t.deleting}
                                    </>
                                ) : (
                                    <>
                                        <Trash2 className="h-4 w-4" />
                                        {t.confirm}
                                    </>
                                )}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
    );
}
