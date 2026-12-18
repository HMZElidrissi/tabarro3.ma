'use client';

import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
    Chart as ChartJS,
    ArcElement,
    Tooltip,
    Legend,
    CategoryScale,
    LinearScale,
    BarElement,
} from 'chart.js';
import { Doughnut, Bar } from 'react-chartjs-2';
import { getBloodGroupLabel } from '@/config/blood-group';
import { BloodGroup } from '@/types/enums';

import {
    CHART_ACCENT,
    CHART_GRID,
    CHART_RAMP,
    CHART_TICK,
} from '@/lib/chart-colors';

ChartJS.register(
    ArcElement,
    Tooltip,
    Legend,
    CategoryScale,
    LinearScale,
    BarElement,
);

interface AnalyticsData {
    bloodGroups: {
        labels: string[];
        counts: number[];
    };
    cities: {
        labels: string[];
        counts: number[];
    };
    participationTrend: {
        labels: string[];
        counts: number[];
    };
}

interface ParticipantAnalyticsProps {
    data: AnalyticsData;
}

export function ParticipantAnalytics({ data }: ParticipantAnalyticsProps) {
    if (!data || !data.bloodGroups || data.bloodGroups.labels.length === 0) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle>Participant Analytics</CardTitle>
                    <CardDescription>
                        Analyze characteristics of your campaign participants
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <p className="text-sm text-muted-foreground text-center py-8">
                        No data available yet. Start collecting participant
                        data.
                    </p>
                </CardContent>
            </Card>
        );
    }

    const chartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: 'bottom' as const,
                labels: { color: CHART_TICK, usePointStyle: true },
            },
        },
    };

    const barOptions = {
        ...chartOptions,
        plugins: { ...chartOptions.plugins, legend: { display: false } },
        scales: {
            x: {
                grid: { display: false },
                border: { display: false },
                ticks: { color: CHART_TICK },
            },
            y: {
                beginAtZero: true,
                border: { display: false },
                grid: { color: CHART_GRID },
                ticks: { color: CHART_TICK, stepSize: 1 },
            },
        },
    };

    const bloodGroupData = {
        labels: data.bloodGroups.labels.map(label =>
            getBloodGroupLabel(label as BloodGroup),
        ),
        datasets: [
            {
                label: 'Blood Groups',
                data: data.bloodGroups.counts,
                backgroundColor: CHART_RAMP.slice(
                    0,
                    data.bloodGroups.labels.length,
                ),
                borderWidth: 0,
                spacing: 2,
            },
        ],
    };

    const cityData = {
        labels: data.cities.labels,
        datasets: [
            {
                label: 'Participants',
                data: data.cities.counts,
                backgroundColor: CHART_ACCENT,
                borderWidth: 0,
            },
        ],
    };

    const trendData = {
        labels: data.participationTrend.labels,
        datasets: [
            {
                label: 'Participants',
                data: data.participationTrend.counts,
                backgroundColor: CHART_ACCENT,
                borderWidth: 0,
            },
        ],
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>Participant Analytics</CardTitle>
                <CardDescription>
                    Analyze characteristics of your campaign participants
                </CardDescription>
            </CardHeader>
            <CardContent>
                <Tabs defaultValue="blood-groups" className="w-full">
                    <TabsList className="grid w-full grid-cols-3">
                        <TabsTrigger value="blood-groups">
                            Blood Groups
                        </TabsTrigger>
                        <TabsTrigger value="cities">Cities</TabsTrigger>
                        <TabsTrigger value="trend">Trend</TabsTrigger>
                    </TabsList>
                    <TabsContent value="blood-groups" className="mt-4">
                        <div className="h-[300px]">
                            <Doughnut
                                data={bloodGroupData}
                                options={chartOptions}
                            />
                        </div>
                    </TabsContent>
                    <TabsContent value="cities" className="mt-4">
                        <div className="h-[300px]">
                            <Bar data={cityData} options={barOptions} />
                        </div>
                    </TabsContent>
                    <TabsContent value="trend" className="mt-4">
                        <div className="h-[300px]">
                            <Bar data={trendData} options={barOptions} />
                        </div>
                    </TabsContent>
                </Tabs>
            </CardContent>
        </Card>
    );
}
