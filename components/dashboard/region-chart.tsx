'use client';

import { Pie } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    ArcElement,
    Tooltip,
    Legend,
    ChartData,
    ChartOptions,
} from 'chart.js';

// Register ChartJS components
ChartJS.register(ArcElement, Tooltip, Legend);

interface RegionChartProps {
    data: {
        labels: string[];
        data: number[];
    };
}

import { CHART_RAMP, CHART_TICK } from '@/lib/chart-colors';

export function RegionChart({ data }: RegionChartProps) {
    const chartData: ChartData<'pie'> = {
        labels: data.labels,
        datasets: [
            {
                data: data.data,
                backgroundColor: CHART_RAMP.slice(0, data.labels.length),
                borderWidth: 0,
                spacing: 2,
            },
        ],
    };

    const options: ChartOptions<'pie'> = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: 'bottom',
                labels: {
                    padding: 20,
                    usePointStyle: true,
                    pointStyle: 'circle',
                    font: {
                        size: 12,
                    },
                    color: CHART_TICK,
                },
            },
            tooltip: {
                callbacks: {
                    label: function (context) {
                        const label = context.label || '';
                        const value = context.parsed;
                        const total = context.dataset.data.reduce(
                            (a: number, b: number) => a + b,
                            0,
                        );
                        const percentage = ((value / total) * 100).toFixed(1);
                        return `${label}: ${value} (${percentage}%)`;
                    },
                },
            },
        },
    };

    return (
        <div className="h-[350px] w-full">
            <Pie options={options} data={chartData} />
        </div>
    );
}
