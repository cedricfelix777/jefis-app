
'use client';

import React, { useEffect, useRef } from 'react';
import { driver } from "driver.js";
import "driver.js/dist/driver.css";
import { usePathname } from 'next/navigation';
import { useFirebase } from '@/firebase';

/**
 * @fileOverview Interactive App Tour Node for Jefis.
 * Features driver.js for lightweight interactive coaching.
 */

export function AppTour() {
    const { user } = useFirebase() || {};
    const pathname = usePathname();
    const hasStarted = useRef(false);

    useEffect(() => {
        // Only run on the root marketplace hub
        if (pathname !== '/' && pathname !== '/en/' && pathname !== '/sw/' && pathname !== '/fr/') return;
        if (hasStarted.current || !user) return;

        const tourStatus = localStorage.getItem('hasCompletedAppTour');
        if (tourStatus === 'true') return;

        hasStarted.current = true;

        const driverObj = driver({
            showProgress: true,
            animate: true,
            allowClose: true,
            stagePadding: 4,
            popoverClass: 'jefis-tour-popover',
            onDestroyed: () => {
                localStorage.setItem('hasCompletedAppTour', 'true');
            },
            steps: [
                { 
                    element: '#bottom-nav-bar', 
                    popover: { 
                        title: 'Ecosystem Zones 🌍', 
                        description: 'Home is your marketplace. Reels are for short business videos. Socialize is your community hub. Messages is your encrypted inbox.', 
                        side: "top", 
                        align: 'start' 
                    } 
                },
                { 
                    element: '#global-search-input', 
                    popover: { 
                        title: 'Find Anything 🔍', 
                        description: 'Search for specific products, services, members, or even specific lifestyle tools instantly.', 
                        side: "bottom", 
                        align: 'start' 
                    } 
                },
                { 
                    element: '#publish-button', 
                    popover: { 
                        title: 'Sell or Share 🚀', 
                        description: 'Tap here to list a product, upload a reel, or post to the socialize feed. Your content goes live instantly.', 
                        side: "top", 
                        align: 'center' 
                    } 
                },
                { 
                    element: '#ai-chatbot-button', 
                    popover: { 
                        title: 'Estel AI Assistant 🧠', 
                        description: 'Need help writing a description or finding a deal? Estel is your intelligent ecosystem guide. Tap her anytime.', 
                        side: "top", 
                        align: 'end' 
                    } 
                },
                {
                    popover: {
                        title: 'Mobile Gestures 📱',
                        description: '<strong>Vertical Swipe:</strong> Navigate between video reels.<br/><strong>Double-Tap:</strong> Instant like on any post or reel.<br/><strong>Horizontal Swipe:</strong> Switch between discovery and community in Socialize.',
                    }
                }
            ]
        });

        // Trigger tour with a slight delay to ensure full hydration
        const timer = setTimeout(() => {
            driverObj.drive();
        }, 2000);

        return () => clearTimeout(timer);
    }, [pathname, user]);

    return (
        <style jsx global>{`
            .jefis-tour-popover {
                background: hsl(var(--card)) !important;
                border-radius: 1.5rem !important;
                border: 2px solid hsl(var(--primary) / 0.1) !important;
                padding: 20px !important;
                box-shadow: 0 20px 50px rgba(0,0,0,0.2) !important;
            }
            .driver-popover-title {
                font-family: var(--font-sans) !important;
                font-weight: 900 !important;
                font-style: italic !important;
                text-transform: uppercase !important;
                letter-spacing: -0.02em !important;
                color: hsl(var(--primary)) !important;
                font-size: 1.25rem !important;
            }
            .driver-popover-description {
                font-family: var(--font-sans) !important;
                font-weight: 500 !important;
                font-style: italic !important;
                color: hsl(var(--muted-foreground)) !important;
                line-height: 1.6 !important;
            }
            .driver-popover-btn {
                background: hsl(var(--primary)) !important;
                color: white !important;
                border-radius: 0.75rem !important;
                text-shadow: none !important;
                font-weight: bold !important;
                border: none !important;
            }
            .driver-popover-prev-btn {
                background: transparent !important;
                color: hsl(var(--primary)) !important;
                border: 1px solid hsl(var(--primary) / 0.2) !important;
            }
        `}</style>
    );
}

/**
 * Global function to manually restart the tour.
 */
export function restartAppTour() {
    localStorage.removeItem('hasCompletedAppTour');
    window.location.reload();
}
