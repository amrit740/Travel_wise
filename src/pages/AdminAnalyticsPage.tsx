import React, { useState, useEffect } from 'react';
import {
  TrendingUp,
  Users,
  Luggage,
  Sparkles,
  DollarSign,
  MapPin,
  Calendar,
  Activity as ActivityIcon,
  ShieldCheck,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { apiAnalytics } from '../services/api';
import { formatCurrency } from '../lib/utils';

const COLORS = ['#ea580c', '#3b82f6', '#10b981', '#8b5cf6', '#ec4899', '#f59e0b'];

export const AdminAnalyticsPage: React.FC = () => {
  const [stats, setStats] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      setIsLoading(true);
      try {
        const data = await apiAnalytics.getStats();
        setStats(data);
      } catch (err) {
        console.warn('Analytics error:', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center text-slate-500 font-semibold">
        Loading analytics dashboard...
      </div>
    );
  }

  const destinationData =
    stats?.popularDestinations?.map((d: any) => ({
      name: d.name,
      trips: d.count,
    })) || [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-3xl font-extrabold text-slate-900 font-display">
              Platform & AI Analytics
            </h1>
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" /> Live
            </span>
          </div>
          <p className="text-sm text-slate-500 mt-1">
            Real-time telemetry on AI trip generations, destination popularity, and traveler budgets.
          </p>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold uppercase tracking-wider">Total Trips</span>
            <div className="p-2.5 rounded-xl bg-orange-50 text-orange-600">
              <Luggage className="w-5 h-5" />
            </div>
          </div>
          <p className="text-3xl font-extrabold text-slate-900 font-display">
            {stats?.totalTrips || 0}
          </p>
          <span className="text-[11px] font-semibold text-emerald-600">Active itineraries created</span>
        </div>

        <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold uppercase tracking-wider">Registered Users</span>
            <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <p className="text-3xl font-extrabold text-slate-900 font-display">
            {stats?.totalUsers || 0}
          </p>
          <span className="text-[11px] font-semibold text-blue-600">Active traveler accounts</span>
        </div>

        <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold uppercase tracking-wider">Activities Scheduled</span>
            <div className="p-2.5 rounded-xl bg-purple-50 text-purple-600">
              <ActivityIcon className="w-5 h-5" />
            </div>
          </div>
          <p className="text-3xl font-extrabold text-slate-900 font-display">
            {stats?.totalActivities || 0}
          </p>
          <span className="text-[11px] font-semibold text-purple-600">Geo-tagged waypoints</span>
        </div>

        <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold uppercase tracking-wider">Average Budget</span>
            <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600">
              <DollarSign className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-display truncate">
            {formatCurrency(stats?.averageBudget || 0, 'INR')}
          </p>
          <span className="text-[11px] font-semibold text-emerald-600">Average plan budget</span>
        </div>
      </div>

      {/* Visual Analytics Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Popular Destinations Bar Chart */}
        <div className="lg:col-span-8 bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-sm space-y-6">
          <div>
            <h3 className="text-lg font-bold text-slate-900 font-display flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-orange-600" />
              Most Popular Travel Destinations
            </h3>
            <p className="text-xs text-slate-500">Number of itineraries planned per destination</p>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={destinationData} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#64748b' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderRadius: '12px',
                    color: '#fff',
                    border: 'none',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="trips" fill="#ea580c" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* System Capabilities Pill */}
        <div className="lg:col-span-4 bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-sm space-y-5 flex flex-col justify-between">
          <div className="space-y-3">
            <h3 className="text-lg font-bold text-slate-900 font-display flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-500" />
              Gemini AI Architecture
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Powered by the official <strong>@google/genai</strong> SDK using <strong>gemini-2.5-flash</strong> model with server-side structured JSON schemas.
            </p>
          </div>

          <div className="space-y-2 text-xs">
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between">
              <span className="text-slate-600 font-medium">Model Alias</span>
              <span className="font-bold text-slate-900">gemini-2.5-flash</span>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between">
              <span className="text-slate-600 font-medium">Map Engine</span>
              <span className="font-bold text-slate-900">Leaflet + OpenStreetMap</span>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between">
              <span className="text-slate-600 font-medium">Weather Engine</span>
              <span className="font-bold text-slate-900">Open-Meteo & Climate Data</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
