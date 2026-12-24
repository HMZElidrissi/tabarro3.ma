import { Input } from '@/components/ui/input';
import { EmailData } from '@/types/email';
import { Field, ToggleRow } from './fields';

interface SectionProps {
    emailData: EmailData;
    onInputChange: (field: string, value: any) => void;
}

export default function LogoOptions({
    emailData,
    onInputChange,
}: SectionProps) {
    return (
        <div className="space-y-4">
            <ToggleRow
                label="Show the logo"
                checked={emailData.showLogo}
                onCheckedChange={checked => onInputChange('showLogo', checked)}
            />
            {emailData.showLogo && (
                <div className="grid grid-cols-[1fr_6rem] gap-3">
                    <Field label="Logo URL">
                        <Input
                            value={emailData.logoUrl}
                            onChange={e =>
                                onInputChange('logoUrl', e.target.value)
                            }
                        />
                    </Field>
                    <Field label="Width (px)">
                        <Input
                            type="number"
                            min={50}
                            max={300}
                            value={emailData.logoWidth}
                            onChange={e =>
                                onInputChange(
                                    'logoWidth',
                                    Number.parseInt(e.target.value, 10) || 140,
                                )
                            }
                            className="tabular-nums"
                        />
                    </Field>
                </div>
            )}
        </div>
    );
}
