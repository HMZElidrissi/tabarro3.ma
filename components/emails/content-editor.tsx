import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { EmailData } from '@/types/email';
import { Field } from './fields';

interface SectionProps {
    emailData: EmailData;
    onInputChange: (field: string, value: any) => void;
}

export default function ContentEditor({
    emailData,
    onInputChange,
}: SectionProps) {
    return (
        <div className="space-y-4">
            <Field label="Title">
                <Input
                    value={emailData.title}
                    onChange={e => onInputChange('title', e.target.value)}
                />
            </Field>
            <Field label="Greeting">
                <Input
                    value={emailData.greeting}
                    onChange={e => onInputChange('greeting', e.target.value)}
                />
            </Field>
            <Field label="Message">
                <Textarea
                    value={emailData.message}
                    onChange={e => onInputChange('message', e.target.value)}
                    rows={5}
                />
            </Field>
            <Field label="Additional content">
                <Textarea
                    value={emailData.additionalContent}
                    onChange={e =>
                        onInputChange('additionalContent', e.target.value)
                    }
                    rows={3}
                />
            </Field>
        </div>
    );
}
