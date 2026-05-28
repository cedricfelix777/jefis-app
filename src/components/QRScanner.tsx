'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { Button } from '@/components/ui/button';
import { X, Upload, Zap, Loader2, ShieldCheck, QrCode } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { audioManager } from '@/lib/audio-manager';

interface QRScannerProps {
    onResult: (text: string) => void;
    onClose: () => void;
}

/**
 * @fileOverview High-fidelity QR Scanner Node for Jefis.
 * Features live detection, gallery fallback, and hardware torch control.
 */
export function QRScanner({ onResult, onClose }: QRScannerProps) {
    const [isScanning, setIsScanning] = useState(false);
    const [hasFlash, setHasFlash] = useState(false);
    const [isFlashOn, setIsFlashOn] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const qrRef = useRef<Html5Qrcode | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const { toast } = useToast();

    useEffect(() => {
        // Initialize the low-level scanner API
        const qrScanner = new Html5Qrcode('qr-reader-viewport');
        qrRef.current = qrScanner;

        const startScanner = async () => {
            try {
                // Request environment camera with high-fidelity constraints
                await qrScanner.start(
                    { facingMode: 'environment' },
                    {
                        fps: 10,
                        qrbox: { width: 250, height: 250 },
                        aspectRatio: 1.0
                    },
                    (decodedText) => {
                        // Success node
                        audioManager.playSFX('pop');
                        audioManager.vibrate(50);
                        onResult(decodedText);
                    },
                    () => {
                        // Silent detection frames (no QR found yet)
                    }
                );
                
                setIsScanning(true);
                setIsLoading(false);

                // Analyze hardware for torch support
                const track = qrScanner.getRunningTrack();
                if (track) {
                    const caps = track.getCapabilities() as any;
                    if (caps && caps.torch) {
                        setHasFlash(true);
                    }
                }
            } catch (err) {
                console.error('QR Scanner Node Initialization Error:', err);
                setIsLoading(false);
                toast({ 
                    variant: 'destructive', 
                    title: 'Scanner Hub Offline', 
                    description: 'Camera access denied or secure context (HTTPS) required.' 
                });
            }
        };

        startScanner();

        // Safe cleanup protocol
        return () => {
            if (qrRef.current) {
                if (qrRef.current.isScanning) {
                    qrRef.current.stop().then(() => {
                        qrRef.current?.clear();
                    }).catch(err => console.warn("Scanner cleanup warning:", err));
                }
            }
        };
    }, [onResult, toast]);

    const toggleFlash = async () => {
        if (!qrRef.current || !hasFlash) return;
        try {
            const nextFlashState = !isFlashOn;
            await qrRef.current.applyVideoConstraints({
                advanced: [{ torch: nextFlashState } as any]
            });
            setIsFlashOn(nextFlashState);
            audioManager.playSFX('click');
        } catch (e) {
            toast({ title: 'Flash Node Error', description: 'Hardware rejected the torch constraint.' });
        }
    };

    const handleFileScan = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file || !qrRef.current) return;

        setIsLoading(true);
        try {
            // Scan static image disk
            const result = await qrRef.current.scanFile(file, false); 
            audioManager.playSFX('pop');
            onResult(result);
        } catch (err) {
            toast({ variant: 'destructive', title: 'Parse Failed', description: 'No valid ecosystem QR detected in the uploaded archive.' });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[6000] bg-black flex flex-col items-center justify-center animate-in fade-in duration-300 overflow-hidden">
            <div className="relative w-full max-w-lg h-full md:h-[90dvh] flex flex-col bg-zinc-950 md:rounded-[3rem] overflow-hidden shadow-2xl border-x border-white/5">
                
                {/* Tactical Header */}
                <header className="p-6 flex items-center justify-between z-50 bg-gradient-to-b from-black/80 to-transparent">
                    <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-xl bg-primary/20 flex items-center justify-center text-primary shadow-inner">
                            <QrCode className="h-5 w-5" />
                        </div>
                        <div className="text-left">
                            <h2 className="text-white font-black italic uppercase tracking-tighter text-lg leading-none">Optical Link</h2>
                            <p className="text-white/40 text-[8px] font-bold uppercase tracking-[0.2em] mt-1">Ecosystem Node Scanner</p>
                        </div>
                    </div>
                    <Button variant="ghost" size="icon" className="rounded-full text-white hover:bg-white/10" onClick={onClose}>
                        <X className="h-6 w-6" />
                    </Button>
                </header>

                {/* Main Scanning Viewport */}
                <div className="flex-1 relative flex items-center justify-center bg-black">
                    <div id="qr-reader-viewport" className="w-full h-full" />
                    
                    {isLoading && (
                        <div className="absolute inset-0 z-40 bg-black flex flex-col items-center justify-center gap-4">
                            <Loader2 className="h-10 w-10 animate-spin text-primary" />
                            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-white/40">Syncing Optical Link</p>
                        </div>
                    )}

                    {/* HUD Viewfinder */}
                    {!isLoading && isScanning && (
                        <div className="absolute inset-0 pointer-events-none z-30 flex flex-col items-center justify-center">
                            <div className="relative w-[260px] h-[260px]">
                                {/* Animated Corners */}
                                <div className="absolute top-0 left-0 w-10 h-10 border-t-4 border-l-4 border-primary rounded-tl-xl animate-pulse" />
                                <div className="absolute top-0 right-0 w-10 h-10 border-t-4 border-r-4 border-primary rounded-tr-xl animate-pulse" />
                                <div className="absolute bottom-0 left-0 w-10 h-10 border-b-4 border-l-4 border-primary rounded-bl-xl animate-pulse" />
                                <div className="absolute bottom-0 right-0 w-10 h-10 border-b-4 border-r-4 border-primary rounded-br-xl animate-pulse" />
                                
                                {/* Vertical Scan Beam */}
                                <div className="absolute top-0 left-0 right-0 h-0.5 bg-primary/60 shadow-[0_0_20px_rgba(217,72,15,0.8)] animate-scan-node" />
                                
                                {/* Center Crosshair */}
                                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 opacity-20">
                                    <div className="absolute top-1/2 left-0 right-0 h-px bg-white" />
                                    <div className="absolute left-1/2 top-0 bottom-0 w-px bg-white" />
                                </div>
                            </div>
                            <div className="mt-12 bg-black/40 backdrop-blur-md px-4 py-2 rounded-full border border-white/5">
                                <p className="text-[10px] font-black uppercase tracking-widest text-white/80 text-center italic">
                                    Align Node inside viewfinder
                                </p>
                            </div>
                        </div>
                    )}
                </div>

                {/* Bottom Control Deck */}
                <footer className="p-8 bg-zinc-900/90 backdrop-blur-2xl border-t border-white/10 flex items-center justify-around pb-12">
                    <div className="flex flex-col items-center gap-2">
                        <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-14 w-14 rounded-2xl bg-white/5 text-white border border-white/10 hover:bg-white/10 transition-transform active:scale-90"
                            onClick={() => fileInputRef.current?.click()}
                        >
                            <Upload className="h-6 w-6" />
                        </Button>
                        <span className="text-[8px] font-black uppercase tracking-widest text-white/40">Upload Disk</span>
                    </div>

                    <div className="h-12 w-px bg-white/10 mx-4" />

                    <div className="flex flex-col items-center gap-2">
                        <Button 
                            variant="ghost" 
                            size="icon" 
                            disabled={!hasFlash}
                            className={cn(
                                "h-14 w-14 rounded-2xl transition-all border",
                                isFlashOn 
                                    ? "bg-primary text-white border-primary shadow-[0_0_25px_rgba(217,72,15,0.4)]" 
                                    : "bg-white/5 text-white/40 border-white/10 disabled:opacity-20"
                            )}
                            onClick={toggleFlash}
                        >
                            <Zap className={cn("h-6 w-6", isFlashOn && "fill-current")} />
                        </Button>
                        <span className="text-[8px] font-black uppercase tracking-widest text-white/40">{isFlashOn ? 'Torch On' : 'Torch Off'}</span>
                    </div>
                </footer>

                <input 
                    ref={fileInputRef}
                    type="file" 
                    accept="image/*" 
                    className="hidden" 
                    onChange={handleFileScan}
                />

                {/* Compliance Tag */}
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2 opacity-20 pointer-events-none whitespace-nowrap">
                    <ShieldCheck className="h-3 w-3 text-white" />
                    <span className="text-[7px] font-black uppercase tracking-[0.4em] text-white">Verified Optical Transmission Node</span>
                </div>
            </div>

            <style jsx global>{`
                #qr-reader-viewport video {
                    object-fit: cover !important;
                    width: 100% !important;
                    height: 100% !important;
                }
                @keyframes scan-node {
                    0% { top: 0; }
                    100% { top: 100%; }
                }
                .animate-scan-node {
                    animation: scan-node 2s ease-in-out infinite alternate;
                }
            `}</style>
        </div>
    );
}