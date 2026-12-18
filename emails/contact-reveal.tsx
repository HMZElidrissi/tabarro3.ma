import {
    Body,
    Container,
    Head,
    Html,
    Preview,
    Section,
    Text,
    Img,
    Hr,
    Tailwind,
} from '@react-email/components';

export interface ContactRevealT {
    subject: string;
    preview: string;
    title: string;
    intro: string;
    bloodGroup: string;
    city: string;
    location: string;
    name: string;
    phone: string;
    privacyNote: string;
    footer: string;
}

interface ContactRevealEmailProps {
    bloodGroup: string;
    city: string;
    location: string;
    name: string | null;
    phone: string;
    locale: string;
    t: ContactRevealT;
}

export const ContactRevealEmail = ({
    bloodGroup,
    city,
    location,
    name,
    phone,
    locale,
    t,
}: ContactRevealEmailProps) => {
    const dir = locale === 'ar' ? 'rtl' : 'ltr';
    const bodyStyle =
        dir === 'rtl'
            ? { direction: 'rtl' as const, textAlign: 'right' as const }
            : undefined;
    const year = new Date().getFullYear();

    return (
        <Html lang={locale} dir={dir}>
            <Head />
            <Preview>{t.preview}</Preview>
            <Tailwind>
                <Body className="bg-gray-50 py-10" style={bodyStyle}>
                    <Container className="bg-white rounded-lg shadow-lg mx-auto p-8 max-w-[580px]">
                        <Section className="text-center mb-8">
                            <Img
                                src="https://tabarro3.ma/logo.png"
                                width="140"
                                height="auto"
                                alt="tabarro3"
                                className="mx-auto"
                            />
                        </Section>
                        <Text className="text-2xl font-bold text-gray-900 mb-4">
                            {t.title}
                        </Text>
                        <Text className="text-gray-700 mb-6">{t.intro}</Text>
                        <Section className="bg-gray-50 rounded-lg p-4 mb-6">
                            <Text className="m-0 text-gray-800">
                                <strong>{t.bloodGroup}</strong> {bloodGroup}
                            </Text>
                            <Text className="m-0 text-gray-800">
                                <strong>{t.city}</strong> {city}
                            </Text>
                            <Text className="m-0 text-gray-800">
                                <strong>{t.location}</strong> {location}
                            </Text>
                            {name && (
                                <Text className="m-0 text-gray-800">
                                    <strong>{t.name}</strong> {name}
                                </Text>
                            )}
                            <Text className="m-0 text-gray-800 text-lg">
                                <strong>{t.phone}</strong>{' '}
                                <span dir="ltr">{phone}</span>
                            </Text>
                        </Section>
                        <Text className="text-sm text-gray-500">
                            {t.privacyNote}
                        </Text>
                        <Hr className="my-6 border-gray-200" />
                        <Text className="text-xs text-gray-400 text-center">
                            {t.footer.replace('{year}', String(year))}
                        </Text>
                    </Container>
                </Body>
            </Tailwind>
        </Html>
    );
};
