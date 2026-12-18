'use client';

import { Bar } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
    ChartData,
    ChartOptions,
} from 'chart.js';

import { CHART_ACCENT, CHART_GRID, CHART_TICK } from '@/lib/chart-colors';

// Register ChartJS components
ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
);

interface OverviewProps {
    data: {
        labels: string[];
        data: number[];
    };
}

export function Overview({ data }: OverviewProps) {
    const chartData: ChartData<'bar'> = {
        labels: data.labels,
        datasets: [
            {
                label: 'Participants',
                data: data.data,
                backgroundColor: CHART_ACCENT,
                borderWidth: 0,
                borderRadius: 4,
                borderSkipped: false,
            },
        ],
    };

    const options: ChartOptions<'bar'> = {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
            mode: 'index',
            intersect: false,
        },
        plugins: {
            legend: {
                display: false,
            },
            title: {
                display: false,
            },
        },
        scales: {
            x: {
                grid: {
                    display: false,
                },
                border: {
                    display: false,
                },
                ticks: {
                    color: CHART_TICK,
                    font: {
                        size: 12,
                    },
                    maxRotation: 45,
                    minRotation: 0,
                },
            },
            y: {
                border: {
                    display: false,
                },
                grid: {
                    color: CHART_GRID,
                },
                ticks: {
                    color: CHART_TICK,
                    font: {
                        size: 12,
                    },
                    stepSize: 1,
                },
                beginAtZero: true,
            },
        },
    };

    return (
        <div className="h-[350px] w-full">
            <Bar options={options} data={chartData} />
        </div>
    );
}
