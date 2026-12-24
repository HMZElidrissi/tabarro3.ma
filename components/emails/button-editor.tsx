import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { EmailData } from '@/types/email';
import { Field, ToggleRow } from './fields';

interface SectionProps {
    emailData: EmailData;
    onInputChange: (field: string, value: any) => void;
}

function ButtonFields({
    name,
    label,
    emailData,
    onInputChange,
}: SectionProps & {
    name: 'primaryButton' | 'secondaryButton';
    label: string;
}) {
    const button = emailData[name];
    return (
        <div className="space-y-4">
            <ToggleRow
                label={label}
                checked={button.enabled}
                onCheckedChange={checked =>
                    onInputChange(`${name}.enabled`, checked)
                }
            />
            {button.enabled && (
                <>
                    <div className="grid grid-cols-[1fr_8rem] gap-3">
                        <Field label="Text">
                            <Input
                                value={button.text}
                                onChange={e =>
                                    onInputChange(
                                        `${name}.text`,
                                        e.target.value,
                                    )
                                }
                            />
                        </Field>
                        <Field label="Style">
                            <Select
                                value={button.style}
                                onValueChange={value =>
                                    onInputChange(`${name}.style`, value)
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="primary">
                                        Primary
                                    </SelectItem>
                                    <SelectItem value="secondary">
                                        Secondary
                                    </SelectItem>
                                    <SelectItem value="outline">
                                        Outline
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                        </Field>
                    </div>
                    <Field label="Link">
                        <Input
                            value={button.url}
                            onChange={e =>
                                onInputChange(`${name}.url`, e.target.value)
                            }
                            placeholder="https://"
                        />
                    </Field>
                </>
            )}
        </div>
    );
}

export default function ButtonEditor(props: SectionProps) {
    return (
        <div className="space-y-5">
            <ButtonFields
                {...props}
                name="primaryButton"
                label="Primary button"
            />
            <Separator />
            <ButtonFields
                {...props}
                name="secondaryButton"
                label="Secondary button"
            />
        </div>
    );
}
