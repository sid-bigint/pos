import React, { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Camera, X, CheckCircle } from 'lucide-react';

const BarcodeScanner = ({ onScan, onClose }) => {
    const [isScanning, setIsScanning] = useState(false);
    const [lastScanned, setLastScanned] = useState(null);
    const scannerRef = useRef(null);
    const html5QrCodeRef = useRef(null);

    useEffect(() => {
        return () => {
            // Cleanup on unmount
            if (html5QrCodeRef.current && isScanning) {
                html5QrCodeRef.current.stop().catch(err => console.error('Error stopping scanner:', err));
            }
        };
    }, [isScanning]);

    const startScanning = async () => {
        try {
            const html5QrCode = new Html5Qrcode("qr-reader");
            html5QrCodeRef.current = html5QrCode;

            await html5QrCode.start(
                { facingMode: "environment" }, // Use back camera
                {
                    fps: 10,
                    qrbox: { width: 250, height: 250 },
                    aspectRatio: 1.0,
                },
                (decodedText, decodedResult) => {
                    // Success callback
                    setLastScanned(decodedText);
                    if (onScan) {
                        onScan(decodedText);
                    }
                    // Auto-stop after successful scan
                    stopScanning();
                },
                (errorMessage) => {
                    // Error callback (can be ignored for continuous scanning)
                }
            );

            setIsScanning(true);
        } catch (err) {
            console.error('Error starting scanner:', err);
            alert('Failed to start camera. Please ensure camera permissions are granted.');
        }
    };

    const stopScanning = async () => {
        if (html5QrCodeRef.current) {
            try {
                await html5QrCodeRef.current.stop();
                html5QrCodeRef.current = null;
                setIsScanning(false);
            } catch (err) {
                console.error('Error stopping scanner:', err);
            }
        }
    };

    const handleClose = () => {
        stopScanning();
        if (onClose) {
            onClose();
        }
    };

    return (
        <Card className="w-full max-w-md mx-auto">
            <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Scan Barcode/QR Code</CardTitle>
                <Button variant="ghost" size="icon" onClick={handleClose}>
                    <X className="h-4 w-4" />
                </Button>
            </CardHeader>
            <CardContent className="space-y-4">
                <div
                    id="qr-reader"
                    className="w-full rounded-lg overflow-hidden border-2 border-gray-300 dark:border-gray-600"
                    style={{ minHeight: '300px' }}
                />

                {lastScanned && (
                    <div className="flex items-center gap-2 p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
                        <CheckCircle className="h-5 w-5 text-green-600 dark:text-green-400" />
                        <div className="flex-1">
                            <p className="text-sm font-medium text-green-900 dark:text-green-100">Scanned Successfully</p>
                            <p className="text-xs text-green-700 dark:text-green-300 font-mono">{lastScanned}</p>
                        </div>
                    </div>
                )}

                <div className="flex gap-2">
                    {!isScanning ? (
                        <Button onClick={startScanning} className="flex-1">
                            <Camera className="mr-2 h-4 w-4" />
                            Start Scanning
                        </Button>
                    ) : (
                        <Button onClick={stopScanning} variant="destructive" className="flex-1">
                            <X className="mr-2 h-4 w-4" />
                            Stop Scanning
                        </Button>
                    )}
                </div>

                <p className="text-xs text-gray-500 dark:text-gray-400 text-center">
                    Position the barcode or QR code within the camera frame
                </p>
            </CardContent>
        </Card>
    );
};

export default BarcodeScanner;
