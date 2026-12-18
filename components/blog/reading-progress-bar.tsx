'use client';

import { useEffect, useState } from 'react';

export default function ReadingProgressBar() {
    const [completion, setCompletion] = useState(0);

    useEffect(() => {
        function updateScrollCompletion() {
            // Get the scroll position and document height
            const currentProgress = window.scrollY;
            const scrollHeight =
                document.body.scrollHeight - window.innerHeight;

            if (scrollHeight) {
                setCompletion(
                    Number((currentProgress / scrollHeight).toFixed(2)) * 100,
                );
            }
        }

        // Add scroll event listener
        window.addEventListener('scroll', updateScrollCompletion);

        // Update initially
        updateScrollCompletion();

        // Remove event listener on cleanup
        return () => {
            window.removeEventListener('scroll', updateScrollCompletion);
        };
    }, []);

    return (
        <div
            className="fixed left-0 top-0 z-50 h-0.5 w-full"
            aria-hidden="true"
        >
            <div
                className="h-full bg-brand-600"
                style={{ width: `${completion}%` }}
            />
        </div>
    );
}
