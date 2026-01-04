'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import styles from './page.module.css';

function ResultContent() {
    const searchParams = useSearchParams();
    const barcode = searchParams.get('code');
    const router = useRouter();

    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!barcode) {
            setLoading(false);
            return;
        }

        const verifyProduct = async () => {
            try {
                const response = await fetch('/api/verify', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ barcode }),
                });
                const data = await response.json();
                setResult(data);
            } catch (error) {
                setResult({ success: false, message: 'Network error occurred' });
            } finally {
                setLoading(false);
            }
        };

        verifyProduct();
    }, [barcode]);

    const handleScanAnother = () => {
        router.push('/');
    };

    if (loading) {
        return (
            <div className={styles.loading}>
                <div className={styles.spinner}></div>
                <p>Verifying Product...</p>
            </div>
        );
    }

    if (!barcode) {
        return (
            <div className={`${styles.result} ${styles.error}`}>
                <div className={styles.resultIcon}>?</div>
                <p className={styles.errorMessage}>No barcode provided.</p>
                <button onClick={handleScanAnother} className={styles.backButton}>
                    Go to Scanner
                </button>
            </div>
        );
    }

    return (
        <div className={`${styles.result} ${result?.success ? styles.success : styles.error}`}>
            <div className={styles.resultIcon}>{result?.success ? '✓' : '✕'}</div>
            <h2>{result?.success ? 'Verified Product' : 'Verification Failed'}</h2>

            {result?.success && (
                <div className={styles.productDetails}>
                    {result.product.image && (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                            src={result.product.image}
                            alt="Product"
                            className={styles.productImage}
                        />
                    )}
                    <p>
                        <strong>Product:</strong> {result.product.name}
                    </p>
                    <p>
                        <strong>Status:</strong> {result.product.status}
                    </p>
                    {result.product.distributedBy && (
                        <p>
                            <strong>Distributor:</strong> {result.product.distributedBy}
                        </p>
                    )}
                </div>
            )}

            {!result?.success && (
                <p className={styles.errorMessage}>{result?.message || 'Unknown error'}</p>
            )}

            <button onClick={handleScanAnother} className={styles.backButton}>
                {result?.success ? 'Scan Another' : 'Try Again'}
            </button>
        </div>
    );
}

export default function ResultPage() {
    return (
        <main className={styles.main}>
            <div className={styles.card}>
                <Suspense fallback={<div>Loading...</div>}>
                    <ResultContent />
                </Suspense>
            </div>
        </main>
    );
}
