'use client';

import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as ChartTooltip } from 'recharts';
import { LayoutList } from 'lucide-react';

interface StrategyAnalyticsProps {
    stats: {
        completed: number;
        inProgress: number;
        overdue: number;
        total: number;
    };
}

export function StrategyAnalytics({ stats }: StrategyAnalyticsProps) {
    const chartData = [
        { name: 'Completed', value: stats.completed, color: '#10b981' },
        { name: 'In Progress', value: stats.inProgress, color: '#eab308' },
        { name: 'Overdue', value: stats.overdue, color: '#ef4444' },
    ].filter(d => d.value > 0);

    return (
        <div className="h-48 w-48 shrink-0">
            {chartData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie data={chartData} innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                            {chartData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                        </Pie>
                        <ChartTooltip />
                    </PieChart>
                </ResponsiveContainer>
            ) : (
                <div className="h-full w-full rounded-full border-8 border-muted flex items-center justify-center">
                    <LayoutList className="opacity-10 h-12 w-12" />
                </div>
            )}
        </div>
    );
}