'use client';

import { useState, useEffect } from 'react';
import Scanner from '@/components/Scanner';
import styles from './page.module.css';

export default function Home() {
    const [scanResult, setScanResult] = useState(null);
    const [isScanning, setIsScanning] = useState(false);
    const [loading, setLoading] = useState(false);
    const [theme, setTheme] = useState('dark');

    // Initialize theme
    useEffect(() => {
        // Check system preference or local storage if implemented later
        const savedTheme = 'dark'; // Default premium dark
        setTheme(savedTheme);
        document.documentElement.setAttribute('data-theme', savedTheme);
    }, []);

    const toggleTheme = () => {
        const newTheme = theme === 'dark' ? 'light' : 'dark';
        setTheme(newTheme);
        document.documentElement.setAttribute('data-theme', newTheme);
    };

    const handleScan = async (barcode) => {
        if (loading || scanResult) return;
        setLoading(true);
        setIsScanning(false); // Stop scanning immediately

        try {
            const response = await fetch('/api/verify', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ barcode }),
            });
            const data = await response.json();
            setScanResult(data);
        } catch (error) {
            setScanResult({ success: false, message: 'Network error occurred' });
        } finally {
            setLoading(false);
        }
    };

    const resetScan = () => {
        setScanResult(null);
        setIsScanning(true);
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
                    {!isScanning && !scanResult && !loading && (
                        <button onClick={() => setIsScanning(true)} className={styles.startButton}>
                            Start Scanner
                        </button>
                    )}

                    {isScanning && (
                        <Scanner onScan={handleScan} onError={(e) => console.warn(e)} />
                    )}

                    {loading && (
                        <div className={styles.loading}>
                            <div className={styles.spinner}></div>
                            <p>Verifying...</p>
                        </div>
                    )}

                    {scanResult && (
                        <div className={`${styles.result} ${scanResult.success ? styles.success : styles.error}`}>
                            <div className={styles.resultIcon}>
                                {scanResult.success ? '✓' : '✕'}
                            </div>
                            <h2>{scanResult.success ? 'Verified Product' : 'Verification Failed'}</h2>
                            {scanResult.success && (
                                <div className={styles.productDetails}>
                                    {scanResult.product.image && (
                                        <img
                                            src={scanResult.product.image}
                                            alt="Product"
                                            className={styles.productImage}
                                        />
                                    )}
                                    <p><strong>Product:</strong> {scanResult.product.name}</p>
                                    <p><strong>Status:</strong> {scanResult.product.status}</p>
                                    {scanResult.product.distributedBy && (
                                        <p><strong>Distributor:</strong> {scanResult.product.distributedBy}</p>
                                    )}
                                </div>
                            )}
                            {!scanResult.success && (
                                <p className={styles.errorMessage}>{scanResult.message}</p>
                            )}
                            <button onClick={resetScan} className={styles.resetButton}>
                                Scan Another
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </main>
    );
}
