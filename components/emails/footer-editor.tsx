import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { Textarea } from '@/components/ui/textarea';
import { Plus, Trash2 } from 'lucide-react';
import { EmailData } from '@/types/email';
import { Field, ToggleRow } from './fields';

interface FooterEditorProps {
    emailData: EmailData;
    onInputChange: (field: string, value: any) => void;
    onAddFooterLink: () => void;
    onRemoveFooterLink: (index: number) => void;
    onUpdateFooterLink: (
        index: number,
        field: 'text' | 'url',
        value: string,
    ) => void;
}

export default function FooterEditor({
    emailData,
    onInputChange,
    onAddFooterLink,
    onRemoveFooterLink,
    onUpdateFooterLink,
}: FooterEditorProps) {
    return (
        <div className="space-y-5">
            <div className="space-y-4">
                <ToggleRow
                    label="Show the signature"
                    checked={emailData.showSignature}
                    onCheckedChange={checked =>
                        onInputChange('showSignature', checked)
                    }
                />
                {emailData.showSignature && (
                    <Field label="Signature">
                        <Textarea
                            value={emailData.signature}
                            onChange={e =>
                                onInputChange('signature', e.target.value)
                            }
                            rows={3}
                        />
                    </Field>
                )}
            </div>

            <Separator />

            <div className="space-y-4">
                <ToggleRow
                    label="Show the footer"
                    checked={emailData.showFooter}
                    onCheckedChange={checked =>
                        onInputChange('showFooter', checked)
                    }
                />
                {emailData.showFooter && (
                    <>
                        <Field label="Footer text">
                            <Input
                                value={emailData.footerText}
                                onChange={e =>
                                    onInputChange('footerText', e.target.value)
                                }
                            />
                        </Field>
                        <ToggleRow
                            label="Show the copyright line"
                            checked={emailData.showCopyright}
                            onCheckedChange={checked =>
                                onInputChange('showCopyright', checked)
                            }
                        />
                        <div className="space-y-3">
                            <div className="flex items-center justify-between">
                                <span className="text-sm">Footer links</span>
                                <Button
                                    type="button"
                                    size="sm"
                                    variant="outline"
                                    onClick={onAddFooterLink}
                                >
                                    <Plus className="me-1.5 h-4 w-4" />
                                    Add link
                                </Button>
                            </div>
                            {emailData.customFooterLinks.map((link, index) => (
                                <div
                                    key={index}
                                    className="grid grid-cols-[1fr_1fr_auto] items-center gap-2"
                                >
                                    <Input
                                        value={link.text}
                                        onChange={e =>
                                            onUpdateFooterLink(
                                                index,
                                                'text',
                                                e.target.value,
                                            )
                                        }
                                        placeholder="Text"
                                        aria-label="Link text"
                                    />
                                    <Input
                                        value={link.url}
                                        onChange={e =>
                                            onUpdateFooterLink(
                                                index,
                                                'url',
                                                e.target.value,
                                            )
                                        }
                                        placeholder="https://"
                                        aria-label="Link URL"
                                    />
                                    <Button
                                        type="button"
                                        size="icon"
                                        variant="ghost"
                                        onClick={() =>
                                            onRemoveFooterLink(index)
                                        }
                                        aria-label="Remove link"
                                    >
                                        <Trash2 className="h-4 w-4" />
                                    </Button>
                                </div>
                            ))}
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}
