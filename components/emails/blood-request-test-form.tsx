'use client';

import { useEffect, useState } from 'react';
import { Loader2, RefreshCw, Send } from 'lucide-react';
import {
    getBloodRequestPreviewHtml,
    getBloodRequestsForTest,
    sendTestBloodRequestEmail,
} from '@/actions/email';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { getBloodGroupLabel } from '@/config/blood-group';
import { BloodGroup } from '@/types/enums';
import {
    Field,
    FormIntro,
    LanguageSelect,
    RecipientField,
    isEmail,
} from './fields';
import { ComposerLayout, MetaRow, PreviewFrame } from './preview-frame';

interface TestableRequest {
    id: number;
    bloodGroup: BloodGroup;
    location: string;
    city: string;
}

export default function BloodRequestTestForm() {
    const { toast } = useToast();
    const [requests, setRequests] = useState<TestableRequest[]>([]);
    const [requestId, setRequestId] = useState<number | null>(null);
    const [locale, setLocale] = useState('fr');
    const [recipient, setRecipient] = useState('');
    const [html, setHtml] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [sending, setSending] = useState(false);
    const [refreshKey, setRefreshKey] = useState(0);

    useEffect(() => {
        getBloodRequestsForTest().then(result => {
            if (result.requests?.length) setRequests(result.requests);
        });
    }, []);

    useEffect(() => {
        let cancelled = false;
        setLoading(true);
        getBloodRequestPreviewHtml(requestId, locale)
            .then(result => {
                if (cancelled) return;
                if (result.html) setHtml(result.html);
                else if (result.error)
                    toast({
                        title: 'Preview failed',
                        description: result.error,
                        variant: 'destructive',
                    });
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });
        return () => {
            cancelled = true;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [requestId, locale, refreshKey]);

    const handleSend = async () => {
        setSending(true);
        try {
            const result = await sendTestBloodRequestEmail(
                recipient.trim(),
                requestId,
                locale,
            );
            if (result.success)
                toast({ title: 'Test sent', description: result.message });
            else
                toast({
                    title: 'Could not send',
                    description: result.error,
                    variant: 'destructive',
                });
        } finally {
            setSending(false);
        }
    };

    const selected = requests.find(r => r.id === requestId);

    return (
        <ComposerLayout
            form={
                <>
                    <FormIntro title="Urgent blood request">
                        The alert sent to compatible donors. Send yourself a
                        test with a real request or sample data.
                    </FormIntro>
                    <div className="space-y-4">
                        <Field label="Request">
                            <Select
                                value={
                                    requestId === null
                                        ? 'sample'
                                        : String(requestId)
                                }
                                onValueChange={v =>
                                    setRequestId(
                                        v === 'sample' ? null : Number(v),
                                    )
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="sample">
                                        Sample data
                                    </SelectItem>
                                    {requests.map(r => (
                                        <SelectItem
                                            key={r.id}
                                            value={String(r.id)}
                                        >
                                            {getBloodGroupLabel(
                                                r.bloodGroup,
                                                null,
                                                'request',
                                            )}{' '}
                                            · {r.city}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </Field>
                        <LanguageSelect value={locale} onChange={setLocale} />
                        <RecipientField
                            value={recipient}
                            onChange={setRecipient}
                        />
                    </div>
                    <div className="flex gap-2">
                        <Button
                            className="flex-1"
                            onClick={handleSend}
                            disabled={sending || !isEmail(recipient)}
                        >
                            {sending ? (
                                <Loader2 className="me-2 h-4 w-4 animate-spin" />
                            ) : (
                                <Send className="me-2 h-4 w-4 rtl:-scale-x-100" />
                            )}
                            Send test
                        </Button>
                        <Button
                            variant="outline"
                            onClick={() => setRefreshKey(k => k + 1)}
                            disabled={loading}
                            aria-label="Refresh preview"
                        >
                            <RefreshCw
                                className={
                                    loading ? 'h-4 w-4 animate-spin' : 'h-4 w-4'
                                }
                            />
                        </Button>
                    </div>
                </>
            }
            preview={
                <PreviewFrame
                    title="Blood request preview"
                    html={html}
                    empty="Loading the preview."
                    meta={
                        <>
                            <MetaRow label="From">notify@tabarro3.ma</MetaRow>
                            <MetaRow label="To">
                                {recipient || 'name@example.com'}
                            </MetaRow>
                            <MetaRow label="Request">
                                {selected
                                    ? `${selected.city}, ${selected.location}`
                                    : 'Sample data'}
                            </MetaRow>
                        </>
                    }
                />
            }
        />
    );
}
