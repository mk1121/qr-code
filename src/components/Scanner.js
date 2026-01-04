'use client';

import { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import styles from './Scanner.module.css';

export default function Scanner({ onScan, onError }) {
    const scannerRef = useRef(null);
    const regionRef = useRef(null);
    const fileInputRef = useRef(null);
    const isProcessingRef = useRef(false);
    const [isScanning, setIsScanning] = useState(false);
    const [errorMsg, setErrorMsg] = useState(null);
    const [cameras, setCameras] = useState([]);
    const [activeCameraId, setActiveCameraId] = useState(null);

    // Start scanner when activeCameraId changes
    useEffect(() => {
        if (!regionRef.current || !activeCameraId) return;

        let isMounted = true;
        const config = { fps: 10, qrbox: { width: 250, height: 250 } };

        // Function to safely restart scanner
        const startScanner = async () => {
            // If already scanning or starting, we must stop first
            if (scannerRef.current) {
                try {
                    if (scannerRef.current.isScanning) {
                        await scannerRef.current.stop();
                    }
                    // Try to clear, but don't block if it fails
                    try {
                        await scannerRef.current.clear();
                    } catch (e) {}
                } catch (e) {
                    console.error('Error stopping/clearing previous instance', e);
                }
            }

            if (!isMounted) return;

            const html5QrCode = new Html5Qrcode(regionRef.current.id);
            scannerRef.current = html5QrCode;

            try {
                await html5QrCode.start(
                    activeCameraId,
                    config,
                    (decodedText) => {
                        if (isMounted) onScan(decodedText);
                    },
                    () => {} // Ignore frame errors
                );
                if (isMounted) {
                    setIsScanning(true);
                    setErrorMsg(null);
                }
            } catch (err) {
                if (isMounted) {
                    console.error('Failed to start scanner', err);
                    // Only show error if we really can't scan
                    setErrorMsg('Could not start camera. Try legacy mode or upload.');
                    setIsScanning(false);
                }
            }
        };

        // Small delay to ensure DOM is ready and previous effects cleared
        const timer = setTimeout(() => {
            startScanner();
        }, 100);

        return () => {
            isMounted = false;
            clearTimeout(timer);
            // Cleanup: Attempt to stop, but don't wait/block
            if (scannerRef.current && scannerRef.current.isScanning) {
                scannerRef.current.stop().catch(() => {});
            }
        };
    }, [activeCameraId, onScan]);

    // Initialize and get cameras with preference for back camera
    useEffect(() => {
        let isMounted = true;

        Html5Qrcode.getCameras()
            .then((devices) => {
                if (isMounted) {
                    if (devices && devices.length) {
                        setCameras(devices);
                        // Try to find a back camera
                        const backCamera = devices.find(
                            (d) =>
                                d.label.toLowerCase().includes('back') ||
                                d.label.toLowerCase().includes('environment')
                        );
                        if (backCamera) {
                            setActiveCameraId(backCamera.id);
                        } else if (devices.length > 0) {
                            // Fallback to the last camera (often back on Android) if no label match
                            setActiveCameraId(devices[devices.length - 1].id);
                        }
                    } else {
                        setErrorMsg('No cameras found. Please upload a QR code image.');
                    }
                }
            })
            .catch((err) => {
                if (isMounted) {
                    console.error('Error enumerating cameras', err);
                    // Even if enumeration fails, we might try to start with default config
                    // But for now, just show the fallback
                    setErrorMsg('Camera access denied or unreadable.');
                }
            });

        return () => {
            isMounted = false;
        };
    }, []);

    // Handle Tab Visibility (Auto stop/start)
    useEffect(() => {
        const handleVisibilityChange = async () => {
            if (document.hidden) {
                if (scannerRef.current && scannerRef.current.isScanning) {
                    console.log('Tab hidden: Stopping scanner');
                    // We don't set isProcessingRef here to avoid deadlocks if it fails,
                    // just a fire-and-forget stop attempt
                    scannerRef.current
                        .stop()
                        .then(() => setIsScanning(false))
                        .catch(console.warn);
                }
            }
        };

        document.addEventListener('visibilitychange', handleVisibilityChange);
        return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
    }, [isScanning]);

    const toggleCamera = () => {
        if (!cameras || cameras.length < 2) return;

        const currentIndex = cameras.findIndex((c) => c.id === activeCameraId);
        const nextIndex = (currentIndex + 1) % cameras.length;
        setActiveCameraId(cameras[nextIndex].id);
    };

    const handleFileUpload = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const html5QrCode = new Html5Qrcode(regionRef.current.id);
        html5QrCode
            .scanFileV2(file, true)
            .then((decodedText) => {
                onScan(decodedText);
            })
            .catch((err) => {
                setErrorMsg('Could not scan QR code from image.');
                console.error(err);
            });
    };

    return (
        <div className={styles.scannerWrapper}>
            <div className={styles.scannerContainer}>
                <div id="reader" ref={regionRef} className={styles.videoElement}></div>

                {isScanning && (
                    <div className={styles.overlay}>
                        <div className={styles.scanRegion}>
                            <div className={styles.scanLine}></div>
                        </div>
                    </div>
                )}

                {/* Floating Camera Toggle Icon */}
                {cameras.length > 1 && (
                    <button
                        className={styles.cameraToggle}
                        onClick={toggleCamera}
                        title="Switch Camera"
                    >
                        🔄
                    </button>
                )}

                {/* Fallback View */}
                {!activeCameraId && !isScanning && (
                    <div className={styles.noCameraFallback}>
                        <div className={styles.fallbackIcon}>📷</div>
                        <p className={styles.fallbackText}>{errorMsg || 'No camera detected.'}</p>
                    </div>
                )}
            </div>

            {/* Upload Button Below Scanner - Always visible/accessible */}
            <div className={styles.bottomControls}>
                <button
                    className={styles.uploadButton}
                    onClick={() => fileInputRef.current.click()}
                >
                    📁 Upload QR Image
                </button>
            </div>

            <input
                type="file"
                accept="image/*"
                ref={fileInputRef}
                style={{ display: 'none' }}
                onChange={handleFileUpload}
            />
        </div>
    );
}
