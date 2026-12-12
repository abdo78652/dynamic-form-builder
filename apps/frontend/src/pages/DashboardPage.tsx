import { useEffect, useState } from 'react';
import {
    Bar,
    BarChart,
    CartesianGrid,
    Line,
    LineChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';
import { dashboardApi, type DashboardStats } from '../api/dashboard';
import { useTheme } from '../theme/ThemeContext';

const CHART_COLORS = {
    light: { primary: '#1f5c5b', grid: '#ebe2d3', muted: '#5b6670', hover: 'rgba(31, 92, 91, 0.08)' },
    dark: { primary: '#4fb3a9', grid: '#2c3a37', muted: '#9fb0ab', hover: 'rgba(79, 179, 169, 0.12)' },
};

function shortDate(date: string): string {
    return new Date(date).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
}

export function DashboardPage() {
    const [stats, setStats] = useState<DashboardStats | null>(null);
    const [error, setError] = useState('');

    const { theme } = useTheme();
    const colors = CHART_COLORS[theme];
    const axisTick = { fill: colors.muted, fontSize: 12 };

    useEffect(() => {
        dashboardApi
            .stats()
            .then(setStats)
            .catch((err) => setError(err instanceof Error ? err.message : 'Could not load the dashboard'));
    }, []);

    if (error) return <p className="error-text" role="alert">{error}</p>;
    if (!stats) return <p className="muted">Loading…</p>;

    const tiles = [
        { label: 'Forms', value: stats.totalForms },
        { label: 'Published', value: stats.publishedForms },
        { label: 'Drafts', value: stats.draftForms },
        { label: 'Responses', value: stats.totalResponses },
    ];

    return (
        <section>
            <div className="page-header">
                <h1>Dashboard</h1>
                <p>An overview of your forms and responses.</p>
            </div>

            <div className="stat-grid">
                {tiles.map((tile) => (
                    <div key={tile.label} className="card stat-tile">
                        <span className="stat-tile__value">{tile.value}</span>
                        <span className="stat-tile__label">{tile.label}</span>
                    </div>
                ))}
            </div>

            <div className="chart-grid">
                <figure className="card chart-card">
                    <figcaption>
                        <h2>Responses over the last 30 days</h2>
                    </figcaption>
                    <ResponsiveContainer width="100%" height={260}>
                        <LineChart data={stats.responsesByDay} margin={{ top: 8, right: 16, bottom: 0, left: -20 }}>
                            <CartesianGrid stroke={colors.grid} vertical={false} />
                            <XAxis
                                dataKey="date"
                                tickFormatter={shortDate}
                                tick={axisTick}
                                axisLine={false}
                                tickLine={false}
                                minTickGap={24}
                            />
                            <YAxis allowDecimals={false} tick={axisTick} axisLine={false} tickLine={false} />
                            <Tooltip
                                labelFormatter={(label) => shortDate(String(label))}
                                formatter={(value) => [value, 'Responses']}
                            />
                            <Line
                                type="monotone"
                                dataKey="count"
                                stroke={colors.primary}
                                strokeWidth={2}
                                dot={false}
                                activeDot={{ r: 5 }}
                            />
                        </LineChart>
                    </ResponsiveContainer>
                </figure>

                <figure className="card chart-card">
                    <figcaption>
                        <h2>Responses per form</h2>
                    </figcaption>
                    {stats.responsesByForm.length === 0 ? (
                        <p className="notice">No published forms yet.</p>
                    ) : (
                        <ResponsiveContainer width="100%" height={Math.max(160, stats.responsesByForm.length * 52)}>
                            <BarChart
                                data={stats.responsesByForm}
                                layout="vertical"
                                margin={{ top: 0, right: 24, bottom: 0, left: 0 }}
                            >
                                <CartesianGrid stroke={colors.grid} horizontal={false} />
                                <XAxis type="number" allowDecimals={false} tick={axisTick} axisLine={false} tickLine={false} />
                                <YAxis
                                    type="category"
                                    dataKey="title"
                                    width={170}
                                    tick={axisTick}
                                    axisLine={false}
                                    tickLine={false}
                                />
                                <Tooltip cursor={{ fill: 'rgba(31, 92, 91, 0.08)' }} formatter={(value) => [value, 'Responses']} />
                                <Bar dataKey="count" fill={colors.primary} radius={[0, 4, 4, 0]} barSize={18} />
                            </BarChart>
                        </ResponsiveContainer>
                    )}
                </figure>
            </div>
        </section>
    );
}