'use client';

import { useEffect, useState } from 'react';
import { Loader2, RefreshCw, Send } from 'lucide-react';
import {
    getDigestPreviewHtml,
    getRegionsForDigest,
    sendTestDigestEmail,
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
import {
    Field,
    FormIntro,
    LanguageSelect,
    RecipientField,
    ToggleRow,
    isEmail,
} from './fields';
import { ComposerLayout, MetaRow, PreviewFrame } from './preview-frame';

export default function DigestTestForm() {
    const { toast } = useToast();
    const [regions, setRegions] = useState<{ id: number; name: string }[]>([]);
    const [regionId, setRegionId] = useState(0);
    const [useRealCampaigns, setUseRealCampaigns] = useState(false);
    const [locale, setLocale] = useState('fr');
    const [recipient, setRecipient] = useState('');
    const [html, setHtml] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [sending, setSending] = useState(false);
    const [refreshKey, setRefreshKey] = useState(0);

    useEffect(() => {
        getRegionsForDigest().then(result => {
            if (result.regions?.length) {
                setRegions(result.regions);
                setRegionId(result.regions[0].id);
            }
        });
    }, []);

    // Reload the preview whenever an input changes, or on demand.
    useEffect(() => {
        if (!regionId) return;
        let cancelled = false;
        setLoading(true);
        getDigestPreviewHtml(regionId, useRealCampaigns, locale)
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
    }, [regionId, useRealCampaigns, locale, refreshKey]);

    const handleSend = async () => {
        setSending(true);
        try {
            const result = await sendTestDigestEmail(
                recipient.trim(),
                regionId,
                useRealCampaigns,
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

    const regionName = regions.find(r => r.id === regionId)?.name;

    return (
        <ComposerLayout
            form={
                <>
                    <FormIntro title="Campaign digest">
                        The daily email participants get for their region. Send
                        yourself a test with today&apos;s campaigns or sample
                        data.
                    </FormIntro>
                    <div className="space-y-4">
                        <Field label="Region">
                            <Select
                                value={regionId ? String(regionId) : ''}
                                onValueChange={v => setRegionId(Number(v))}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Choose a region" />
                                </SelectTrigger>
                                <SelectContent>
                                    {regions.map(r => (
                                        <SelectItem
                                            key={r.id}
                                            value={String(r.id)}
                                        >
                                            {r.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </Field>
                        <ToggleRow
                            label="Use today's campaigns"
                            checked={useRealCampaigns}
                            onCheckedChange={setUseRealCampaigns}
                        />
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
                            disabled={
                                sending || !regionId || !isEmail(recipient)
                            }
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
                            disabled={loading || !regionId}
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
                    title="Digest preview"
                    html={html}
                    empty="Choose a region to see the preview."
                    meta={
                        <>
                            <MetaRow label="From">notify@tabarro3.ma</MetaRow>
                            <MetaRow label="To">
                                {recipient || 'name@example.com'}
                            </MetaRow>
                            <MetaRow label="Region">
                                {regionName ?? '—'}
                            </MetaRow>
                        </>
                    }
                />
            }
        />
    );
}
