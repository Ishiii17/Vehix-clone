'use client';

import { useState, useMemo } from 'react';
import { FaCar, FaCheckCircle, FaCalendarAlt, FaWrench, FaTimesCircle, FaSearch, FaExclamationTriangle } from 'react-icons/fa';
import { MetricCard, SectionCard, HorizontalBar } from './ChartComponents';
import { getDateRangeLabel, FleetVehicleItem, TopVehicleItem, DamageReportItem } from '../types';
import { DateRangeValue } from '../../../components/dashboard/DateRangePicker';

export default function FleetAnalyticsTab({ dateRange, fleetVehicles, topVehicles, damageReports }: {
  dateRange: DateRangeValue;
  fleetVehicles: FleetVehicleItem[];
  topVehicles: TopVehicleItem[];
  damageReports: DamageReportItem[];
}) {
  const [fleetSort, setFleetSort] = useState<'utilization' | 'name' | 'mileage'>('utilization');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredVehicles = useMemo(() => {
    let vehicles = [...fleetVehicles];
    if (statusFilter !== 'all') vehicles = vehicles.filter(v => v.status === statusFilter);
    if (searchQuery) vehicles = vehicles.filter(v => v.name.toLowerCase().includes(searchQuery.toLowerCase()) || v.plate.toLowerCase().includes(searchQuery.toLowerCase()));
    vehicles.sort((a, b) => {
      if (fleetSort === 'utilization') return b.utilization - a.utilization;
      if (fleetSort === 'mileage') return b.mileage - a.mileage;
      return a.name.localeCompare(b.name);
    });
    return vehicles;
  }, [fleetSort, statusFilter, searchQuery, fleetVehicles]);

  const { statusCounts, avgUtilization } = useMemo(() => {
    const counts = { all: 0, available: 0, rented: 0, maintenance: 0, out_of_service: 0 };
    let totalUtil = 0;
    for (const v of fleetVehicles) {
      counts.all++;
      if (v.status === 'available') counts.available++;
      else if (v.status === 'rented') counts.rented++;
      else if (v.status === 'maintenance') counts.maintenance++;
      else if (v.status === 'out_of_service') counts.out_of_service++;
      totalUtil += v.utilization;
    }
    return { statusCounts: counts, avgUtilization: fleetVehicles.length ? Math.round(totalUtil / fleetVehicles.length) : 0 };
  }, [fleetVehicles]);

  const topSix = topVehicles.slice(0, 6);
  const maxVehicleBookings = Math.max(...topSix.map(v => v.bookings), 1);
  const label = getDateRangeLabel(dateRange);

  return (
    <div className="space-y-5">
      {/* Fleet Status Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <MetricCard label="Total Fleet" value={fleetVehicles.length} subtitle={`Avg util: ${avgUtilization}%`} icon={FaCar} />
        <MetricCard label="Available" value={statusCounts.available} icon={FaCheckCircle} iconColor="text-green-600 bg-green-50" />
        <MetricCard label="On Rental" value={statusCounts.rented} icon={FaCalendarAlt} iconColor="text-blue-600 bg-blue-50" />
        <MetricCard label="Maintenance" value={statusCounts.maintenance} icon={FaWrench} iconColor="text-amber-600 bg-amber-50" />
        <MetricCard label="Out of Service" value={statusCounts.out_of_service} icon={FaTimesCircle} iconColor="text-red-600 bg-red-50" />
      </div>

      {/* Vehicle Utilization Table */}
      <SectionCard title="How Busy Is Each Vehicle?" action={
        <div className="flex items-center gap-2 flex-wrap">
          {/* Search */}
          <div className="relative">
            <FaSearch className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3 h-3 text-gray-400" />
            <input
              type="text"
              placeholder="Search vehicle..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-7 pr-3 py-1.5 text-xs border border-gray-200 rounded-lg bg-white text-gray-700 outline-none focus:ring-1 focus:ring-primary/30 w-36"
            />
          </div>
          {/* Status Filter */}
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
            className="text-xs border border-gray-200 rounded-lg px-2 py-1.5 bg-white text-gray-700 outline-none focus:ring-1 focus:ring-primary/30">
            <option value="all">All ({statusCounts.all})</option>
            <option value="available">Available ({statusCounts.available})</option>
            <option value="rented">Rented ({statusCounts.rented})</option>
            <option value="maintenance">Maintenance ({statusCounts.maintenance})</option>
            <option value="out_of_service">Out ({statusCounts.out_of_service})</option>
          </select>
          {/* Sort */}
          <select value={fleetSort} onChange={(e) => setFleetSort(e.target.value as typeof fleetSort)}
            className="text-xs border border-gray-200 rounded-lg px-2 py-1.5 bg-white text-gray-700 outline-none focus:ring-1 focus:ring-primary/30">
            <option value="utilization">Sort: Utilization</option>
            <option value="name">Sort: Name</option>
          </select>
        </div>
      }>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="text-left py-2.5 text-xs font-semibold text-gray-500 uppercase">Vehicle</th>
                <th className="text-center py-2.5 text-xs font-semibold text-gray-500 uppercase">Status</th>
                <th className="text-center py-2.5 text-xs font-semibold text-gray-500 uppercase">Rented</th>
                <th className="text-center py-2.5 text-xs font-semibold text-gray-500 uppercase">Free</th>
                <th className="text-center py-2.5 text-xs font-semibold text-gray-500 uppercase w-40">Utilization</th>
              </tr>
            </thead>
            <tbody>
              {filteredVehicles.length === 0 ? (
                <tr><td colSpan={5} className="py-8 text-center text-sm text-gray-400">No vehicles match your filters</td></tr>
              ) : (
                filteredVehicles.map((v, i) => (
                  <tr key={i} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                    <td className="py-3">
                      <div className="font-medium text-gray-800">{v.name}</div>
                      <div className="text-xs text-gray-400">{v.plate}</div>
                    </td>
                    <td className="py-3 text-center">
                      <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${
                        v.status === 'available' ? 'bg-green-100 text-green-700' :
                        v.status === 'rented' ? 'bg-blue-100 text-blue-700' :
                        v.status === 'maintenance' ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'
                      }`}>
                        {v.status === 'out_of_service' ? 'Out' : v.status.charAt(0).toUpperCase() + v.status.slice(1)}
                      </span>
                    </td>
                    <td className="py-3 text-center font-medium text-gray-700">{v.daysRented}d</td>
                    <td className="py-3 text-center text-gray-500">{v.daysAvailable}d</td>
                    <td className="py-3">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 bg-gray-100 rounded-full h-2">
                          <div className={`h-2 rounded-full ${v.utilization >= 70 ? 'bg-green-500' : v.utilization >= 40 ? 'bg-amber-500' : 'bg-red-500'}`}
                            style={{ width: `${v.utilization}%` }} />
                        </div>
                        <span className={`text-xs font-bold w-8 text-right ${v.utilization >= 70 ? 'text-green-600' : v.utilization >= 40 ? 'text-amber-600' : 'text-red-600'}`}>
                          {v.utilization}%
                        </span>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        {/* Summary row */}
        <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
          <span>Showing {filteredVehicles.length} of {fleetVehicles.length} vehicles</span>
          <span>Average utilization: <strong className={`${avgUtilization >= 60 ? 'text-green-600' : 'text-amber-600'}`}>{avgUtilization}%</strong></span>
        </div>
      </SectionCard>

      {/* Most Popular + Damage */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <SectionCard title={`Most Popular Vehicles — ${label}`}>
          <div className="space-y-2.5">
            {topSix.map((v, i) => (
              <HorizontalBar key={i} label={`${v.name} (${v.plate})`} value={v.bookings} maxVal={maxVehicleBookings} rank={i + 1} />
            ))}
          </div>
        </SectionCard>

        <SectionCard title="Damage Reports" action={<span className="text-xs font-medium text-red-600 bg-red-50 px-2 py-1 rounded-full">{damageReports.filter(d => d.status === 'pending').length} pending</span>}>
          <div className="space-y-3">
            {damageReports.map((d, i) => (
              <div key={i} className="flex items-start gap-3 p-3 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${d.severity === 'high' ? 'bg-red-100 text-red-600' : d.severity === 'medium' ? 'bg-amber-100 text-amber-600' : 'bg-yellow-100 text-yellow-600'}`}>
                  <FaExclamationTriangle className="w-3.5 h-3.5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-medium text-gray-800 truncate">{d.vehicle}</p>
                    <span className={`shrink-0 text-xs font-medium px-2 py-0.5 rounded-full ${d.status === 'fixed' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>{d.status}</span>
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5">{d.description} · {d.date}</p>
                </div>
              </div>
            ))}
          </div>
        </SectionCard>
      </div>
    </div>
  );
}
