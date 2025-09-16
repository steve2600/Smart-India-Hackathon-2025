import React, { useEffect, useState } from 'react';
import { Box, Typography, Paper, Grid, CircularProgress, Alert, useTheme } from '@mui/material'; // Added useTheme
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { useTranslation } from 'react-i18next';
import {
  fetchTotalTourists,
  fetchActiveTourists,
  fetchTotalAlerts,
  fetchRecentAlerts,
  fetchZoneActivity,
} from '../services/api'; // Assuming these functions will be added to api.ts

interface AnalyticsData {
  totalTourists: number | null;
  activeTourists: number | null;
  totalAlerts: number | null;
  recentAlerts: any[] | null;
  zoneActivity: any[] | null;
  alertStatusDistribution: any[] | null; // New
  touristStatusDistribution: any[] | null; // New
  historicalAlerts: any[] | null; // New
}

const AnalyticsDashboard: React.FC = () => {
  const { t } = useTranslation();
  const [data, setData] = useState<AnalyticsData>({
    totalTourists: null,
    activeTourists: null,
    totalAlerts: null,
    recentAlerts: null,
    zoneActivity: null,
    alertStatusDistribution: null,
    touristStatusDistribution: null,
    historicalAlerts: null,
  });

  const theme = useTheme(); // Access theme for colors

  // Data transformation for charts
  const alertsByDay = React.useMemo(() => {
    if (!data.recentAlerts) return [];
    const dailyCounts: { [key: string]: number } = {};
    data.recentAlerts.forEach((alert: any) => {
      const date = new Date(alert.timestamp).toLocaleDateString();
      dailyCounts[date] = (dailyCounts[date] || 0) + 1;
    });
    return Object.keys(dailyCounts).map(date => ({ date, count: dailyCounts[date] })).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }, [data.recentAlerts]);

  const zoneTypeDistribution = React.useMemo(() => {
    if (!data.zoneActivity) return [];
    const typeCounts: { [key: string]: number } = {};
    data.zoneActivity.forEach((zone: any) => {
      typeCounts[zone.type] = (typeCounts[zone.type] || 0) + 1;
    });
    return Object.keys(typeCounts).map(type => ({ name: type, value: typeCounts[type] }));
  }, [data.zoneActivity]);

  const PIE_COLORS = [theme.palette.primary.main, theme.palette.secondary.main, '#FFBB28', '#FF8042', '#00C49F', '#8884d8'];

  // Data transformation for new charts
  const alertStatusData = React.useMemo(() => {
    if (!data.alertStatusDistribution) return [];
    return data.alertStatusDistribution.map((item: any) => ({
      name: item.status,
      value: item.count,
    }));
  }, [data.alertStatusDistribution]);

  const touristStatusData = React.useMemo(() => {
    if (!data.touristStatusDistribution) return [];
    return data.touristStatusDistribution.map((item: any) => ({
      name: item.status,
      value: item.count,
    }));
  }, [data.touristStatusDistribution]);

  const historicalAlertsData = React.useMemo(() => {
    if (!data.historicalAlerts) return [];
    return data.historicalAlerts.map((item: any) => ({
      month: item.month,
      count: item.count,
    }));
  }, [data.historicalAlerts]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [
          totalTouristsRes,
          activeTouristsRes,
          totalAlertsRes,
          recentAlertsRes,
          zoneActivityRes,
          alertStatusDistributionRes, // New
          touristStatusDistributionRes, // New
          historicalAlertsRes, // New
        ] = await Promise.all([
          fetchTotalTourists(),
          fetchActiveTourists(),
          fetchTotalAlerts(),
          fetchRecentAlerts(),
          fetchZoneActivity(),
          fetchAlertStatusDistribution(), // New
          fetchTouristStatusDistribution(), // New
          fetchHistoricalAlerts(), // New
        ]);

        setData({
          totalTourists: totalTouristsRes.total_tourists,
          activeTourists: activeTouristsRes.active_tourists,
          totalAlerts: totalAlertsRes.total_alerts,
          recentAlerts: recentAlertsRes,
          zoneActivity: zoneActivityRes,
          alertStatusDistribution: alertStatusDistributionRes, // New
          touristStatusDistribution: touristStatusDistributionRes, // New
          historicalAlerts: historicalAlertsRes, // New
        });
        setError(null);
      } catch (err: any) {
        console.error('Error fetching analytics data:', err);
        setError('Failed to fetch analytics data. Please check backend connection.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
    const interval = setInterval(fetchData, 30000); // Refresh every 30 seconds
    return () => clearInterval(interval);
  }, []);

  const theme = useTheme(); // Access theme for colors

  // Data transformation for charts
  const alertsByDay = React.useMemo(() => {
    if (!data.recentAlerts) return [];
    const dailyCounts: { [key: string]: number } = {};
    data.recentAlerts.forEach((alert: any) => {
      const date = new Date(alert.timestamp).toLocaleDateString();
      dailyCounts[date] = (dailyCounts[date] || 0) + 1;
    });
    return Object.keys(dailyCounts).map(date => ({ date, count: dailyCounts[date] })).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }, [data.recentAlerts]);

  const zoneTypeDistribution = React.useMemo(() => {
    if (!data.zoneActivity) return [];
    const typeCounts: { [key: string]: number } = {};
    data.zoneActivity.forEach((zone: any) => {
      typeCounts[zone.type] = (typeCounts[zone.type] || 0) + 1;
    });
    return Object.keys(typeCounts).map(type => ({ name: type, value: typeCounts[type] }));
  }, [data.zoneActivity]);

  const PIE_COLORS = [theme.palette.primary.main, theme.palette.secondary.main, '#FFBB28', '#FF8042', '#00C49F', '#8884d8'];

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return <Alert severity="error">{error}</Alert>;
  }

  // Data transformation for new charts
  const alertStatusData = React.useMemo(() => {
    if (!data.alertStatusDistribution) return [];
    return data.alertStatusDistribution.map((item: any) => ({
      name: item.status,
      value: item.count,
    }));
  }, [data.alertStatusDistribution]);

  const touristStatusData = React.useMemo(() => {
    if (!data.touristStatusDistribution) return [];
    return data.touristStatusDistribution.map((item: any) => ({
      name: item.status,
      value: item.count,
    }));
  }, [data.touristStatusDistribution]);

  const historicalAlertsData = React.useMemo(() => {
    if (!data.historicalAlerts) return [];
    return data.historicalAlerts.map((item: any) => ({
      month: item.month,
      count: item.count,
    }));
  }, [data.historicalAlerts]);

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom>{t('analytics_dashboard_title')}</Typography>
      <Grid container spacing={3}>
        {/* Stat Cards */}
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 2, display: 'flex', flexDirection: 'column', height: 140 }}>
            <Typography variant="h6" color="text.secondary">{t('total_tourists')}</Typography>
            <Typography variant="h3" color="primary">{data.totalTourists}</Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 2, display: 'flex', flexDirection: 'column', height: 140 }}>
            <Typography variant="h6" color="text.secondary">{t('active_tourists')}</Typography>
            <Typography variant="h3" color="primary">{data.activeTourists}</Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 2, display: 'flex', flexDirection: 'column', height: 140 }}>
            <Typography variant="h6" color="text.secondary">{t('total_panic_alerts')}</Typography>
            <Typography variant="h3" color="secondary">{data.totalAlerts}</Typography>
          </Paper>
        </Grid>

        {/* Recent Alerts Bar Chart */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2, height: 400 }}>
            <Typography variant="h6" gutterBottom>{t('recent_panic_alerts')}</Typography>
            {alertsByDay.length > 0 ? (
              <ResponsiveContainer width="100%" height="80%">
                <BarChart data={alertsByDay} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="count" fill={theme.palette.primary.main} name={t('alerts_count')} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <Typography>{t('no_recent_alerts')}</Typography>
            )}
          </Paper>
        </Grid>

        {/* Zone Activity Pie Chart */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2, height: 400 }}>
            <Typography variant="h6" gutterBottom>{t('geofencing_zone_activity')}</Typography>
            {zoneTypeDistribution.length > 0 ? (
              <ResponsiveContainer width="100%" height="80%">
                <PieChart>
                  <Pie
                    data={zoneTypeDistribution}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    outerRadius={120}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {zoneTypeDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <Typography>{t('no_zones_configured')}</Typography>
            )}
          </Paper>
        </Grid>

        {/* Alert Status Distribution Pie Chart */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2, height: 400 }}>
            <Typography variant="h6" gutterBottom>{t('alert_status_distribution')}</Typography>
            {alertStatusData.length > 0 ? (
              <ResponsiveContainer width="100%" height="80%">
                <PieChart>
                  <Pie
                    data={alertStatusData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    outerRadius={120}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {alertStatusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <Typography>{t('no_alerts_found')}</Typography>
            )}
          </Paper>
        </Grid>

        {/* Tourist Status Distribution Pie Chart */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2, height: 400 }}>
            <Typography variant="h6" gutterBottom>{t('tourist_status_distribution')}</Typography>
            {touristStatusData.length > 0 ? (
              <ResponsiveContainer width="100%" height="80%">
                <PieChart>
                  <Pie
                    data={touristStatusData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    outerRadius={120}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {touristStatusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <Typography>{t('no_tourists_found')}</Typography>
            )}
          </Paper>
        </Grid>

        {/* Historical Alerts Line Chart */}
        <Grid item xs={12}>
          <Paper sx={{ p: 2, height: 400 }}>
            <Typography variant="h6" gutterBottom>{t('historical_alerts')}</Typography>
            {historicalAlertsData.length > 0 ? (
              <ResponsiveContainer width="100%" height="80%">
                <BarChart data={historicalAlertsData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="count" fill={theme.palette.primary.main} name={t('alerts_count')} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <Typography>{t('no_historical_alerts')}</Typography>
            )}
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default AnalyticsDashboard;