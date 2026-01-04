'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Scanner from '@/components/Scanner';
import styles from './page.module.css';

export default function Home() {
    const [isScanning, setIsScanning] = useState(false);
    const [theme, setTheme] = useState('dark');
    const router = useRouter();

    // Initialize theme
    useEffect(() => {
        const savedTheme = 'dark';
        // theme is already 'dark' by default state, just update DOM
        document.documentElement.setAttribute('data-theme', savedTheme);
    }, []);

    const toggleTheme = () => {
        const newTheme = theme === 'dark' ? 'light' : 'dark';
        setTheme(newTheme);
        document.documentElement.setAttribute('data-theme', newTheme);
    };

    const handleScan = (barcode) => {
        if (!barcode) return;

        // Handle if the scanned content is a full URL with ?code=...
        try {
            if (barcode.startsWith('http')) {
                const urlObj = new URL(barcode);
                const codeParam = urlObj.searchParams.get('code');
                if (codeParam) {
                    router.push(`/result?code=${encodeURIComponent(codeParam)}`);
                    return;
                }
            }
        } catch (e) {
            // Not a valid URL, proceed as raw text
        }

        // Redirect to Result page with raw barcode
        router.push(`/result?code=${encodeURIComponent(barcode)}`);
    };

    return (
        <main className={styles.main}>
            <button onClick={toggleTheme} className={styles.themeToggle} title="Toggle Theme">
                {theme === 'dark' ? '☀️' : '🌙'}
            </button>

            <div className={styles.card}>
                <h1 className={styles.title}>
                    Product <span className={styles.highlight}>Verifier</span>
                </h1>
                <p className={styles.description}>Scan a product barcode to verify authenticity</p>

                <div className={styles.scannerWrapper}>
                    {!isScanning && (
                        <button onClick={() => setIsScanning(true)} className={styles.startButton}>
                            Start Scanner
                        </button>
                    )}

                    {isScanning && <Scanner onScan={handleScan} onError={(e) => console.warn(e)} />}
                </div>
            </div>
        </main>
    );
}
