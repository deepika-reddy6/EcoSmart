import React, { useState, useEffect } from 'react';
import api from '../services/api';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
} from 'recharts';
import { FiBarChart2, FiPieChart, FiTrendingUp, FiLayers, FiTruck, FiFileText } from 'react-icons/fi';

const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#64748b'];

const Analytics = () => {
  const [overview, setOverview] = useState(null);
  const [categories, setCategories] = useState(null);
  const [overflowing, setOverflowing] = useState([]);
  const [collectionStats, setCollectionStats] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const [overviewRes, catRes, overflowRes, routeRes] = await Promise.all([
          api.get('/admin/analytics/overview'),
          api.get('/admin/analytics/waste-categories'),
          api.get('/admin/analytics/frequently-overflowing'),
          api.get('/admin/analytics/collection-stats'),
        ]);

        if (overviewRes.success) setOverview(overviewRes.data);
        if (catRes.success) setCategories(catRes.data);
        if (overflowRes.success) setOverflowing(overflowRes.data);
        if (routeRes.success) setCollectionStats(routeRes.data);
      } catch (err) {
        console.error('Error fetching analytics charts data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, []);

  // Format Category Distribution for PieChart
  const binCategoryData =
    categories?.binsByCategory?.map((item) => ({
      name: item._id ? item._id.toUpperCase() : 'MIXED',
      value: item.count,
    })) || [];

  // Format Bin Status Breakdown for BarChart
  const binStatusData = overview?.bins
    ? [
        { name: 'Empty', count: overview.bins.empty, fill: '#10b981' },
        { name: 'Partial', count: overview.bins.partial, fill: '#3b82f6' },
        { name: 'Full', count: overview.bins.full, fill: '#f59e0b' },
        { name: 'Overflowing', count: overview.bins.overflowing, fill: '#ef4444' },
      ]
    : [];

  // Format Top Overflowing Bins for BarChart
  const topOverflowData = overflowing.map((item) => ({
    binCode: item.binDetails?.binId || 'Bin',
    reports: item.reportCount,
  }));

  // Format Route Status for PieChart
  const routeStatusData = collectionStats.map((item) => ({
    name: item._id ? item._id.toUpperCase() : 'ASSIGNED',
    value: item.count,
  }));

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">AI Analytics & Insights</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Aggregated visual analytics, bin fill trends, material distributions, and route statistics
        </p>
      </div>

      {loading ? (
        <div className="p-12 text-center text-slate-400">Aggregating visual analytics...</div>
      ) : (
        <div className="space-y-6">
          {/* Top Row: Bin Status Breakdown & Waste Categories */}
          <div className="grid lg:grid-cols-2 gap-6">
            {/* Chart 1: Bin Fill Status Breakdown */}
            <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm space-y-4">
              <div className="flex items-center gap-2">
                <FiBarChart2 className="w-5 h-5 text-emerald-500" />
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">Smart Bin Status Breakdown</h2>
              </div>

              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={binStatusData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                    <XAxis dataKey="name" stroke="#888888" fontSize={12} />
                    <YAxis allowDecimals={false} stroke="#888888" fontSize={12} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#1e293b',
                        border: 'none',
                        borderRadius: '12px',
                        color: '#fff',
                      }}
                    />
                    <Bar dataKey="count" radius={[8, 8, 0, 0]}>
                      {binStatusData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Chart 2: Waste Material Category Distribution */}
            <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm space-y-4">
              <div className="flex items-center gap-2">
                <FiPieChart className="w-5 h-5 text-blue-500" />
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">Waste Category Distribution</h2>
              </div>

              <div className="h-64 w-full">
                {binCategoryData.length === 0 ? (
                  <div className="h-full flex items-center justify-center text-slate-400 text-xs">No category data available</div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={binCategoryData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {binCategoryData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#1e293b',
                          border: 'none',
                          borderRadius: '12px',
                          color: '#fff',
                        }}
                      />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>
          </div>

          {/* Bottom Row: Frequently Overflowing Bins & Collection Route Status */}
          <div className="grid lg:grid-cols-2 gap-6">
            {/* Chart 3: Top Frequently Overflowing Bins */}
            <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm space-y-4">
              <div className="flex items-center gap-2">
                <FiTrendingUp className="w-5 h-5 text-red-500" />
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">Frequently Overflowing Hot-Spot Bins</h2>
              </div>

              <div className="h-64 w-full">
                {topOverflowData.length === 0 ? (
                  <div className="h-full flex items-center justify-center text-slate-400 text-xs">No overflow reports recorded</div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={topOverflowData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                      <XAxis dataKey="binCode" stroke="#888888" fontSize={12} />
                      <YAxis allowDecimals={false} stroke="#888888" fontSize={12} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#1e293b',
                          border: 'none',
                          borderRadius: '12px',
                          color: '#fff',
                        }}
                      />
                      <Bar dataKey="reports" fill="#ef4444" radius={[8, 8, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>

            {/* Chart 4: Collection Route Status */}
            <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm space-y-4">
              <div className="flex items-center gap-2">
                <FiTruck className="w-5 h-5 text-purple-500" />
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">Collection Route Status Breakdown</h2>
              </div>

              <div className="h-64 w-full">
                {routeStatusData.length === 0 ? (
                  <div className="h-full flex items-center justify-center text-slate-400 text-xs">No collection routes dispatched yet</div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={routeStatusData}
                        cx="50%"
                        cy="50%"
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {routeStatusData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#1e293b',
                          border: 'none',
                          borderRadius: '12px',
                          color: '#fff',
                        }}
                      />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Analytics;
