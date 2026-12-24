'use client';

import { useState } from 'react';
import { cn } from '@/lib/utils';
import DigestTestForm from './digest-test-form';
import BloodRequestTestForm from './blood-request-test-form';
import CustomEmailEditor from './custom-email-editor';

const TEMPLATES = [
    { id: 'custom', label: 'Custom email' },
    { id: 'digest', label: 'Campaign digest' },
    { id: 'blood_request', label: 'Urgent request' },
] as const;

type TemplateId = (typeof TEMPLATES)[number]['id'];

/** Pick a template, then edit or test it next to its live preview. */
export default function EmailWorkspace() {
    const [template, setTemplate] = useState<TemplateId>('custom');

    return (
        <div className="space-y-8">
            <div
                role="tablist"
                aria-label="Email template"
                className="flex gap-6 border-b"
            >
                {TEMPLATES.map(t => (
                    <button
                        key={t.id}
                        type="button"
                        role="tab"
                        aria-selected={template === t.id}
                        onClick={() => setTemplate(t.id)}
                        className={cn(
                            '-mb-px border-b-2 pb-3 text-sm transition-colors',
                            template === t.id
                                ? 'border-brand-600 font-medium text-foreground'
                                : 'border-transparent text-muted-foreground hover:text-foreground',
                        )}
                    >
                        {t.label}
                    </button>
                ))}
            </div>

            {template === 'custom' && <CustomEmailEditor />}
            {template === 'digest' && <DigestTestForm />}
            {template === 'blood_request' && <BloodRequestTestForm />}
        </div>
    );
}
