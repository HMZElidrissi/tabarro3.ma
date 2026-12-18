'use client';

import { startTransition, useActionState, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus } from 'lucide-react';
import { VisuallyHidden } from '@radix-ui/react-visually-hidden';
import { BloodRequest } from '@/types/blood-request';
import { User } from '@/types/user';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet';
import { AccountForm } from '@/components/profile/account-form';
import { RequestForm } from '@/components/profile/request-form';
import { ProfileRequestCard } from '@/components/profile/profile-request-card';
import { deleteBloodRequest, markAsFulfilled } from '@/actions/profile';
import { ActionState } from '@/auth/middleware';
import { useToast } from '@/hooks/use-toast';

interface ProfileRequestsProps {
    user: User;
    bloodRequests: BloodRequest[];
    dict: any;
    locale: string;
    isRTL?: boolean;
}

const TAB_TRIGGER =
    'rounded-none border-b-2 border-transparent bg-transparent px-0 pb-3 pt-0 text-sm font-medium text-muted-foreground shadow-none data-[state=active]:border-brand-600 data-[state=active]:bg-transparent data-[state=active]:text-foreground data-[state=active]:shadow-none';

export function ProfileRequests({
    user,
    bloodRequests,
    dict,
    locale,
    isRTL,
}: ProfileRequestsProps) {
    const router = useRouter();
    const { toast } = useToast();

    // The request a confirm dialog is about, and which dialog is open.
    const [target, setTarget] = useState<BloodRequest | null>(null);
    const [dialog, setDialog] = useState<'delete' | 'fulfill' | null>(null);

    // The request form: closed, creating, or editing one.
    const [sheet, setSheet] = useState<
        { mode: 'new' } | { mode: 'edit'; request: BloodRequest } | null
    >(null);

    const [deleteState, deleteAction, deletePending] = useActionState<
        ActionState,
        FormData
    >(deleteBloodRequest, { error: '', success: '' });
    const [fulfillState, fulfillAction, fulfillPending] = useActionState<
        ActionState,
        FormData
    >(markAsFulfilled, { error: '', success: '' });

    useEffect(() => {
        if (deleteState.success) {
            toast({
                title: dict.common.success,
                description: deleteState.success,
            });
            setDialog(null);
            router.refresh();
        } else if (deleteState.error) {
            toast({
                title: dict.common.error,
                description: deleteState.error,
                variant: 'destructive',
            });
        }
    }, [deleteState, toast, router, dict]);

    useEffect(() => {
        if (fulfillState.success) {
            toast({
                title: dict.common.success,
                description: fulfillState.success,
            });
            setDialog(null);
            router.refresh();
        } else if (fulfillState.error) {
            toast({
                title: dict.common.error,
                description: fulfillState.error,
                variant: 'destructive',
            });
        }
    }, [fulfillState, toast, router, dict]);

    const submit = (
        action: (data: FormData) => void,
        request: BloodRequest | null,
    ) => {
        if (!request) return;
        const data = new FormData();
        data.append('id', request.id.toString());
        startTransition(() => action(data));
    };

    const open = (request: BloodRequest, kind: 'delete' | 'fulfill') => {
        setTarget(request);
        setDialog(kind);
    };

    const active = bloodRequests.filter(r => r.status === 'active');
    const closed = bloodRequests.filter(r => r.status !== 'active');

    const card = (r: BloodRequest) => (
        <ProfileRequestCard
            key={r.id}
            request={r}
            dict={dict}
            locale={locale}
            isRTL={isRTL}
            onFulfill={req => open(req, 'fulfill')}
            onEdit={request => setSheet({ mode: 'edit', request })}
            onDelete={req => open(req, 'delete')}
            fulfillPending={fulfillPending}
            deletePending={deletePending}
        />
    );

    return (
        <section className="min-w-0">
            <Tabs defaultValue="requests">
                <TabsList className="mb-6 h-auto w-full justify-start gap-6 rounded-none border-b bg-transparent p-0">
                    <TabsTrigger value="requests" className={TAB_TRIGGER}>
                        {dict.profile.tabs.bloodRequests}
                        {active.length > 0 && (
                            <span className="latin ms-2 text-xs tabular-nums text-muted-foreground">
                                {active.length}
                            </span>
                        )}
                    </TabsTrigger>
                    <TabsTrigger value="account" className={TAB_TRIGGER}>
                        {dict.profile.tabs.accountInfo}
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="requests" className="mt-0 space-y-6">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <h2 className="font-display text-xl font-semibold">
                                {dict.bloodRequests.myRequests}
                            </h2>
                            <p className="text-sm text-muted-foreground">
                                {active.length > 0
                                    ? `${active.length} ${dict.bloodRequests.status.active} · ${closed.length} ${dict.bloodRequests.status.fulfilled}`
                                    : dict.profile.noActiveRequests}
                            </p>
                        </div>
                        <Button
                            size="sm"
                            className="gap-1.5"
                            onClick={() => setSheet({ mode: 'new' })}
                        >
                            <Plus className="h-4 w-4" />
                            {dict.bloodRequests.newRequest}
                        </Button>
                    </div>

                    {active.length > 0 && (
                        <div className="grid gap-4 sm:grid-cols-2">
                            {active.map(card)}
                        </div>
                    )}

                    {closed.length > 0 && (
                        <div className="space-y-3">
                            {active.length > 0 && (
                                <h3 className="text-sm font-medium text-muted-foreground">
                                    {dict.bloodRequests.status.fulfilled}
                                </h3>
                            )}
                            <div className="grid gap-4 sm:grid-cols-2">
                                {closed.map(card)}
                            </div>
                        </div>
                    )}

                    {bloodRequests.length === 0 && (
                        <div className="rounded-xl border border-dashed py-14 text-center">
                            <p className="mb-4 text-sm text-muted-foreground">
                                {dict.bloodRequests.noRequests}
                            </p>
                            <Button
                                size="sm"
                                variant="outline"
                                className="gap-1.5"
                                onClick={() => setSheet({ mode: 'new' })}
                            >
                                <Plus className="h-4 w-4" />
                                {dict.bloodRequests.newRequest}
                            </Button>
                        </div>
                    )}
                </TabsContent>

                <TabsContent value="account" className="mt-0">
                    <Card>
                        <AccountForm user={user} dict={dict} isRTL={isRTL} />
                    </Card>
                </TabsContent>
            </Tabs>

            <AlertDialog
                open={dialog === 'delete'}
                onOpenChange={o => !o && setDialog(null)}
            >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>
                            {dict.bloodRequests?.deleteDialog?.title ??
                                'Delete request?'}
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                            {dict.bloodRequests?.deleteDialog?.description ??
                                'This action cannot be undone.'}
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>
                            {dict.common?.cancel ?? 'Cancel'}
                        </AlertDialogCancel>
                        <AlertDialogAction
                            onClick={e => {
                                e.preventDefault();
                                submit(deleteAction, target);
                            }}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                            disabled={deletePending}
                        >
                            {deletePending
                                ? (dict.common?.deleting ?? 'Deleting…')
                                : (dict.common?.delete ?? 'Delete')}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            <AlertDialog
                open={dialog === 'fulfill'}
                onOpenChange={o => !o && setDialog(null)}
            >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>
                            {dict.bloodRequests?.fulfillDialog?.title ??
                                'Mark as fulfilled?'}
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                            {dict.bloodRequests?.fulfillDialog?.description ??
                                'This request will no longer appear as active.'}
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>
                            {dict.common?.cancel ?? 'Cancel'}
                        </AlertDialogCancel>
                        <AlertDialogAction
                            onClick={e => {
                                e.preventDefault();
                                submit(fulfillAction, target);
                            }}
                            disabled={fulfillPending}
                        >
                            {fulfillPending
                                ? (dict.common?.saving ?? 'Saving…')
                                : (dict.bloodRequests?.markAsFulfilled ??
                                  'Mark as Fulfilled')}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            <Sheet
                open={sheet !== null}
                onOpenChange={o => !o && setSheet(null)}
            >
                <SheetContent
                    side={isRTL ? 'left' : 'right'}
                    className="flex w-full flex-col overflow-y-auto p-0 sm:max-w-xl"
                >
                    <VisuallyHidden>
                        <SheetTitle>{dict.bloodRequests.newRequest}</SheetTitle>
                    </VisuallyHidden>
                    <div className="flex-1 overflow-y-auto p-6 pt-14">
                        {sheet && (
                            <RequestForm
                                key={
                                    sheet.mode === 'edit'
                                        ? `edit-${sheet.request.id}`
                                        : 'new'
                                }
                                request={
                                    sheet.mode === 'edit'
                                        ? sheet.request
                                        : undefined
                                }
                                userId={user.id}
                                mode={sheet.mode === 'new' ? 'add' : 'edit'}
                                dict={dict}
                                isRTL={isRTL}
                                embedInSheet
                                onSuccess={() => {
                                    setSheet(null);
                                    router.refresh();
                                }}
                            />
                        )}
                    </div>
                </SheetContent>
            </Sheet>
        </section>
    );
}
