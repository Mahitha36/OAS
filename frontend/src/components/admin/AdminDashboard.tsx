// frontend/src/components/admin/AdminDashboard.tsx

import React, { useState } from 'react';
import {
  Users,
  Building2,
  GraduationCap,
  UserCheck,
  UserX,
  TrendingUp,
  Calendar,
  FileText,
  LayoutGrid,
  Bell,
  BarChart3,
  Download,
  Layers,
  UserPlus,
} from 'lucide-react';
import Header from '../common/Header';
import StatCard from '../common/StatCard';
import ManageStudents from './ManageStudents';
import ManageFaculty from './ManageFaculty';
import ManageDepartments from './ManageDepartments';
import EnrollStudent from './EnrollStudent';
import AttendanceChart from '../common/AttendanceChart';

type ActiveView =
  | 'dashboard'
  | 'manage-students'
  | 'manage-faculty'
  | 'departments'
  | 'enroll-student';

const AdminDashboard: React.FC = () => {
  const [activeView, setActiveView] = useState<ActiveView>('dashboard');

  // Mock data – later replace with API data
  const stats = {
    totalFaculty: 45,
    departments: 11,
    totalStudents: 1250,
    presentToday: 1089,
    absentToday: 161,
    attendanceRate: 87.1,
  };

  const today = new Date().toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });

  const renderContent = () => {
    switch (activeView) {
      case 'manage-students':
        return <ManageStudents onBack={() => setActiveView('dashboard')} />;
      case 'manage-faculty':
        return <ManageFaculty onBack={() => setActiveView('dashboard')} />;
      case 'departments':
        return <ManageDepartments onBack={() => setActiveView('dashboard')} />;
      case 'enroll-student':
        return <EnrollStudent onBack={() => setActiveView('dashboard')} />;
      default:
        return renderDashboard();
    }
  };

  const renderDashboard = () => (
    <div className="space-y-8">
      {/* Welcome / Summary banner */}
      <div className="bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 rounded-2xl p-6 md:p-8 text-white flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold mb-1">Welcome back, Admin 👋</h2>
          <p className="text-purple-100 text-sm md:text-base">
            Here&apos;s a quick snapshot of your institution&apos;s attendance today.
          </p>
        </div>
        <div className="flex items-center gap-4 text-sm">
          <div className="hidden md:block border-l border-white/30 h-10" />
          <div className="flex flex-col items-start">
            <span className="text-xs uppercase tracking-wide text-purple-100">
              Today
            </span>
            <span className="font-semibold">{today}</span>
          </div>
          <div className="flex flex-col items-start">
            <span className="text-xs uppercase tracking-wide text-purple-100">
              Attendance Rate
            </span>
            <span className="font-semibold">{stats.attendanceRate}%</span>
          </div>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6">
        <StatCard
          title="Total Faculty"
          value={stats.totalFaculty}
          icon={Users}
          gradient="from-blue-500 to-blue-600"
          change="+3 this month"
          changeType="positive"
        />
        <StatCard
          title="Departments"
          value={stats.departments}
          icon={Layers}
          gradient="from-purple-500 to-purple-600"
          onClick={() => setActiveView('departments')}
        />
        <StatCard
          title="Total Students"
          value={stats.totalStudents}
          icon={GraduationCap}
          gradient="from-green-500 to-green-600"
          change="+25 this week"
          changeType="positive"
        />
        <StatCard
          title="Present Today"
          value={stats.presentToday}
          icon={UserCheck}
          gradient="from-emerald-500 to-emerald-600"
          change="+2.3%"
          changeType="positive"
        />
        <StatCard
          title="Absent Today"
          value={stats.absentToday}
          icon={UserX}
          gradient="from-red-500 to-red-600"
          change="-1.2%"
          changeType="positive"
        />
        <StatCard
          title="Attendance Rate"
          value={`${stats.attendanceRate}%`}
          icon={TrendingUp}
          gradient="from-indigo-500 to-indigo-600"
          change="+1.5%"
          changeType="positive"
        />
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Quick Actions Card (Replaces where Overview was) */}
        <div>
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 h-full">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
            <div className="space-y-3">
              <button
                onClick={() => setActiveView('enroll-student')}
                className="w-full flex items-center justify-center space-x-2 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-medium py-3 px-4 rounded-lg transition-all"
              >
                <UserPlus className="h-5 w-5" />
                <span>Enroll Student (Face)</span>
              </button>
              <button
                onClick={() => setActiveView('manage-students')}
                className="w-full flex items-center justify-center space-x-2 border-2 border-gray-300 hover:border-gray-400 text-gray-700 font-medium py-3 px-4 rounded-lg transition-all"
              >
                <Users className="h-5 w-5" />
                <span>Manage Students</span>
              </button>
              <button
                onClick={() => setActiveView('manage-faculty')}
                className="w-full flex items-center justify-center space-x-2 border-2 border-gray-300 hover:border-gray-400 text-gray-700 font-medium py-3 px-4 rounded-lg transition-all"
              >
                <Building2 className="h-5 w-5" />
                <span>Manage Faculty</span>
              </button>
            </div>

            {/* Reports & Analytics */}
            <div className="mt-8 pt-6 border-t border-gray-100">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Reports & Analytics</h3>
              <div className="space-y-3">
                <button className="w-full flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-lg bg-blue-100 flex items-center justify-center">
                      <BarChart3 className="h-4 w-4 text-blue-600" />
                    </div>
                    <span className="text-sm font-medium text-gray-900">Monthly Report</span>
                  </div>
                  <Download className="h-4 w-4 text-gray-500" />
                </button>
                <button className="w-full flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-lg bg-green-100 flex items-center justify-center">
                      <FileText className="h-4 w-4 text-green-600" />
                    </div>
                    <span className="text-sm font-medium text-gray-900">Attendance Logs</span>
                  </div>
                  <Download className="h-4 w-4 text-gray-500" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Attendance Overview */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg md:text-xl font-semibold text-gray-900">
                  Attendance Overview
                </h3>
                <p className="text-xs text-gray-500 mt-1">
                  Institution-wide attendance trend for recent days.
                </p>
              </div>
              <div className="flex space-x-2 text-xs">
                <button className="px-3 py-1 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors">
                  7 Days
                </button>
                <button className="px-3 py-1 text-gray-600 rounded-lg hover:bg-gray-100 transition-colors">
                  30 Days
                </button>
              </div>
            </div>
            <AttendanceChart />
          </div>

          {/* Recent Activity */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mt-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">
                Recent Activity
              </h3>
              <button className="flex items-center gap-1 text-xs text-gray-500 hover:text-gray-700">
                <FileText className="w-4 h-4" />
                <span>View logs</span>
              </button>
            </div>
            <div className="space-y-3">
              {[
                {
                  action: 'New student enrolled via face capture',
                  time: '2 mins ago',
                  type: 'success',
                },
                {
                  action: 'Low attendance alert triggered for CSE-3A',
                  time: '15 mins ago',
                  type: 'warning',
                },
                {
                  action: 'New faculty added to CSE department',
                  time: '1 hour ago',
                  type: 'info',
                },
                {
                  action: 'Attendance marked for AI & ML - 3A',
                  time: '2 hours ago',
                  type: 'success',
                },
              ].map((activity, index) => (
                <div
                  key={index}
                  className="flex items-start space-x-3 p-3 hover:bg-gray-50 rounded-lg transition-colors"
                >
                  <div
                    className={`mt-1 w-2 h-2 rounded-full ${
                      activity.type === 'success'
                        ? 'bg-green-500'
                        : activity.type === 'warning'
                        ? 'bg-yellow-500'
                        : 'bg-blue-500'
                    }`}
                  />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">
                      {activity.action}
                    </p>
                    <p className="text-xs text-gray-500 flex items-center gap-1 mt-0.5">
                      <Calendar className="w-3 h-3" />
                      {activity.time}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const navItems: { id: ActiveView; label: string; icon: React.ElementType }[] = [
    { id: 'dashboard', label: 'Overview', icon: LayoutGrid },
    { id: 'manage-students', label: 'Students', icon: Users },
    { id: 'manage-faculty', label: 'Faculty', icon: Building2 },
    { id: 'departments', label: 'Departments', icon: Layers },
    { id: 'enroll-student', label: 'Enroll', icon: UserPlus },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      <Header />
      <div className="flex">
        {/* Vertical Sidebar Navigation */}
        <div className="w-64 border-r border-gray-200 bg-white">
          <div className="p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-6">Admin Dashboard</h2>
            <div className="space-y-2">
              {navItems.map(item => {
                const Icon = item.icon;
                const active = activeView === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveView(item.id)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm transition-colors ${
                      active
                        ? 'bg-blue-600 text-white'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>

            {/* System Status */}
            <div className="mt-8 pt-6 border-t border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold text-gray-700">System Status</h3>
                <Bell className="w-4 h-4 text-gray-500" />
              </div>
              <div className="space-y-2">
                <div className="p-2 bg-green-50 rounded-lg">
                  <p className="text-xs text-green-700 font-medium">System Active</p>
                  <p className="text-xs text-green-600">All services running</p>
                </div>
                <div className="p-2 bg-blue-50 rounded-lg">
                  <p className="text-xs text-blue-700 font-medium">Storage</p>
                  <p className="text-xs text-blue-600">85% of 500GB used</p>
                </div>
                <div className="p-2 bg-purple-50 rounded-lg">
                  <p className="text-xs text-purple-700 font-medium">Database</p>
                  <p className="text-xs text-purple-600">Connected</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1">
          <div className="max-w-7xl mx-auto px-6 py-8">
            {renderContent()}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;