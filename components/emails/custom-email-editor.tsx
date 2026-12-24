'use client';

import { useDeferredValue, useState } from 'react';
import { Loader2, Send } from 'lucide-react';
import { sendCustomEmail } from '@/actions/email';
import { toast } from '@/hooks/use-toast';
import { generatePreviewHTML } from '@/lib/email-composer';
import { EmailData, PRESET_CONTENT } from '@/types/email';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from '@/components/ui/accordion';
import ContentEditor from './content-editor';
import HighlightBoxEditor from './highlight-box-editor';
import LogoOptions from './logo-options';
import ButtonEditor from './button-editor';
import FooterEditor from './footer-editor';
import {
    Field,
    FormIntro,
    LanguageSelect,
    RecipientField,
    isEmail,
} from './fields';
import { ComposerLayout, MetaRow, PreviewFrame } from './preview-frame';

const PRESETS: { key: keyof typeof PRESET_CONTENT; label: string }[] = [
    { key: 'welcome', label: 'Welcome' },
    { key: 'invitation', label: 'Invitation' },
    { key: 'urgent', label: 'Urgent' },
    { key: 'campaign', label: 'Campaign' },
];

const INITIAL: EmailData = {
    showLogo: true,
    logoUrl: 'https://tabarro3.ma/logo.png',
    logoWidth: 140,
    title: 'Bienvenue sur tabarro3!',
    greeting: 'Cher nouveau membre,',
    message:
        'Nous sommes ravis de vous accueillir dans notre communauté de donneurs de sang. Ensemble, nous pouvons sauver des vies et faire la différence.',
    showHighlight: false,
    highlightTitle: 'Informations importantes',
    highlightContent:
        '🩸 Groupe sanguin recherché: O+\n📍 Lieu: Hôpital Ibn Sina, Rabat\n📞 Contact: +212 5XX-XXXXXX',
    highlightIcon: '🩸',
    primaryButton: {
        enabled: true,
        text: 'Commencer',
        url: 'https://tabarro3.ma/dashboard',
        style: 'primary',
    },
    secondaryButton: {
        enabled: false,
        text: 'En savoir plus',
        url: 'https://tabarro3.ma/about',
        style: 'outline',
    },
    additionalContent: '',
    showSignature: true,
    signature: "Cordialement,\nL'équipe tabarro3",
    showFooter: true,
    footerText: '',
    showCopyright: true,
    customFooterLinks: [],
    recipientEmail: '',
    subject: 'Bienvenue sur tabarro3',
    notificationLanguage: 'fr',
};

export default function CustomEmailEditor() {
    const [emailData, setEmailData] = useState<EmailData>(INITIAL);
    const [isSending, setIsSending] = useState(false);

    // The preview re-renders the whole email, so let typing stay responsive
    // and the iframe catch up.
    const deferred = useDeferredValue(emailData);

    const set = (field: string, value: any) => {
        if (field.includes('.')) {
            const [parent, child] = field.split('.');
            setEmailData(prev => ({
                ...prev,
                [parent]: {
                    ...(prev[parent as keyof EmailData] as object),
                    [child]: value,
                },
            }));
        } else {
            setEmailData(prev => ({ ...prev, [field]: value }));
        }
    };

    const addFooterLink = () =>
        setEmailData(prev => ({
            ...prev,
            customFooterLinks: [
                ...prev.customFooterLinks,
                { text: '', url: '' },
            ],
        }));

    const removeFooterLink = (index: number) =>
        setEmailData(prev => ({
            ...prev,
            customFooterLinks: prev.customFooterLinks.filter(
                (_, i) => i !== index,
            ),
        }));

    const updateFooterLink = (
        index: number,
        field: 'text' | 'url',
        value: string,
    ) =>
        setEmailData(prev => ({
            ...prev,
            customFooterLinks: prev.customFooterLinks.map((link, i) =>
                i === index ? { ...link, [field]: value } : link,
            ),
        }));

    const canSend =
        isEmail(emailData.recipientEmail) && emailData.subject.trim() !== '';

    const handleSend = async () => {
        if (!canSend) return;
        setIsSending(true);
        try {
            const result = await sendCustomEmail(emailData);
            if (result.success) {
                toast({ title: 'Email sent', description: result.message });
                setEmailData(prev => ({ ...prev, recipientEmail: '' }));
            } else {
                toast({
                    title: 'Could not send',
                    description: result.error,
                    variant: 'destructive',
                });
            }
        } catch {
            toast({
                title: 'Could not send',
                description: 'Something went wrong. Try again.',
                variant: 'destructive',
            });
        } finally {
            setIsSending(false);
        }
    };

    return (
        <ComposerLayout
            form={
                <>
                    <FormIntro title="Custom email">
                        Write a message, check the preview, send it to one
                        address.
                    </FormIntro>

                    <div className="space-y-4">
                        <LanguageSelect
                            value={emailData.notificationLanguage ?? 'fr'}
                            onChange={value =>
                                set('notificationLanguage', value)
                            }
                        />
                        <Field label="Subject" htmlFor="subject">
                            <Input
                                id="subject"
                                value={emailData.subject}
                                onChange={e => set('subject', e.target.value)}
                            />
                        </Field>
                        <RecipientField
                            label="Send to"
                            value={emailData.recipientEmail}
                            onChange={value => set('recipientEmail', value)}
                        />
                        <Button
                            className="w-full"
                            onClick={handleSend}
                            disabled={isSending || !canSend}
                        >
                            {isSending ? (
                                <Loader2 className="me-2 h-4 w-4 animate-spin" />
                            ) : (
                                <Send className="me-2 h-4 w-4 rtl:-scale-x-100" />
                            )}
                            {isSending ? 'Sending' : 'Send email'}
                        </Button>
                    </div>

                    <div className="space-y-2">
                        <p className="text-sm text-muted-foreground">
                            Start from a preset. It replaces the title,
                            greeting, message and signature.
                        </p>
                        <div className="flex flex-wrap gap-2">
                            {PRESETS.map(preset => (
                                <Button
                                    key={preset.key}
                                    type="button"
                                    size="sm"
                                    variant="outline"
                                    onClick={() =>
                                        setEmailData(prev => ({
                                            ...prev,
                                            ...PRESET_CONTENT[preset.key],
                                        }))
                                    }
                                >
                                    {preset.label}
                                </Button>
                            ))}
                        </div>
                    </div>

                    <Accordion
                        type="multiple"
                        defaultValue={['content']}
                        className="border-t"
                    >
                        <Section value="content" title="Content">
                            <ContentEditor
                                emailData={emailData}
                                onInputChange={set}
                            />
                        </Section>
                        <Section
                            value="highlight"
                            title="Highlight box"
                            hint={emailData.showHighlight ? 'On' : 'Off'}
                        >
                            <HighlightBoxEditor
                                emailData={emailData}
                                onInputChange={set}
                            />
                        </Section>
                        <Section
                            value="logo"
                            title="Logo"
                            hint={emailData.showLogo ? 'On' : 'Off'}
                        >
                            <LogoOptions
                                emailData={emailData}
                                onInputChange={set}
                            />
                        </Section>
                        <Section
                            value="buttons"
                            title="Buttons"
                            hint={String(
                                [
                                    emailData.primaryButton.enabled,
                                    emailData.secondaryButton.enabled,
                                ].filter(Boolean).length,
                            )}
                        >
                            <ButtonEditor
                                emailData={emailData}
                                onInputChange={set}
                            />
                        </Section>
                        <Section value="footer" title="Signature and footer">
                            <FooterEditor
                                emailData={emailData}
                                onInputChange={set}
                                onAddFooterLink={addFooterLink}
                                onRemoveFooterLink={removeFooterLink}
                                onUpdateFooterLink={updateFooterLink}
                            />
                        </Section>
                    </Accordion>
                </>
            }
            preview={
                <PreviewFrame
                    title="Custom email preview"
                    html={generatePreviewHTML(deferred, false)}
                    empty=""
                    meta={
                        <>
                            <MetaRow label="From">notify@tabarro3.ma</MetaRow>
                            <MetaRow label="To">
                                {deferred.recipientEmail || 'name@example.com'}
                            </MetaRow>
                            <MetaRow label="Subject">
                                {deferred.subject}
                            </MetaRow>
                        </>
                    }
                />
            }
        />
    );
}

function Section({
    value,
    title,
    hint,
    children,
}: {
    value: string;
    title: string;
    hint?: string;
    children: React.ReactNode;
}) {
    return (
        <AccordionItem value={value}>
            <AccordionTrigger className="py-3 font-medium hover:no-underline">
                <span className="flex flex-1 items-baseline justify-between pe-3">
                    {title}
                    {hint && (
                        <span className="text-xs font-normal tabular-nums text-muted-foreground">
                            {hint}
                        </span>
                    )}
                </span>
            </AccordionTrigger>
            <AccordionContent className="px-0.5 pb-5 pt-1">
                {children}
            </AccordionContent>
        </AccordionItem>
    );
}
