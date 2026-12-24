import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { EmailData } from '@/types/email';
import { Field, ToggleRow } from './fields';

interface SectionProps {
    emailData: EmailData;
    onInputChange: (field: string, value: any) => void;
}

export default function HighlightBoxEditor({
    emailData,
    onInputChange,
}: SectionProps) {
    return (
        <div className="space-y-4">
            <ToggleRow
                label="Show the highlight box"
                checked={emailData.showHighlight}
                onCheckedChange={checked =>
                    onInputChange('showHighlight', checked)
                }
            />
            {emailData.showHighlight && (
                <>
                    <div className="grid grid-cols-[5rem_1fr] gap-3">
                        <Field label="Icon">
                            <Input
                                value={emailData.highlightIcon}
                                onChange={e =>
                                    onInputChange(
                                        'highlightIcon',
                                        e.target.value,
                                    )
                                }
                                className="text-center"
                            />
                        </Field>
                        <Field label="Title">
                            <Input
                                value={emailData.highlightTitle}
                                onChange={e =>
                                    onInputChange(
                                        'highlightTitle',
                                        e.target.value,
                                    )
                                }
                            />
                        </Field>
                    </div>
                    <Field label="Content">
                        <Textarea
                            value={emailData.highlightContent}
                            onChange={e =>
                                onInputChange(
                                    'highlightContent',
                                    e.target.value,
                                )
                            }
                            rows={4}
                        />
                    </Field>
                </>
            )}
        </div>
    );
}
