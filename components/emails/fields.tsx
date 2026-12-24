'use client';

import type { ReactNode } from 'react';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';

/** A label above one control. The one field layout used across the composer. */
export function Field({
    label,
    htmlFor,
    children,
}: {
    label: string;
    htmlFor?: string;
    children: ReactNode;
}) {
    return (
        <div className="space-y-1.5">
            <Label htmlFor={htmlFor} className="text-sm font-normal">
                {label}
            </Label>
            {children}
        </div>
    );
}

/** A label with a switch on the right. */
export function ToggleRow({
    label,
    checked,
    onCheckedChange,
}: {
    label: string;
    checked: boolean;
    onCheckedChange: (checked: boolean) => void;
}) {
    return (
        <div className="flex items-center justify-between gap-4">
            <Label className="text-sm font-normal">{label}</Label>
            <Switch checked={checked} onCheckedChange={onCheckedChange} />
        </div>
    );
}

export function LanguageSelect({
    value,
    onChange,
}: {
    value: string;
    onChange: (value: string) => void;
}) {
    return (
        <Field label="Email language">
            <Select value={value} onValueChange={onChange}>
                <SelectTrigger>
                    <SelectValue />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="fr">Français</SelectItem>
                    <SelectItem value="en">English</SelectItem>
                    <SelectItem value="ar">العربية</SelectItem>
                </SelectContent>
            </Select>
        </Field>
    );
}

export function RecipientField({
    label = 'Send to',
    value,
    onChange,
}: {
    label?: string;
    value: string;
    onChange: (value: string) => void;
}) {
    return (
        <Field label={label} htmlFor="recipient">
            <Input
                id="recipient"
                type="email"
                inputMode="email"
                autoComplete="off"
                value={value}
                onChange={e => onChange(e.target.value)}
                placeholder="name@example.com"
            />
        </Field>
    );
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isEmail(value: string) {
    return EMAIL_RE.test(value.trim());
}

/** Title and one line of context at the top of a form. */
export function FormIntro({
    title,
    children,
}: {
    title: string;
    children: ReactNode;
}) {
    return (
        <div className="space-y-1">
            <h2 className="font-display text-xl font-semibold">{title}</h2>
            <p className="text-sm text-muted-foreground">{children}</p>
        </div>
    );
}
