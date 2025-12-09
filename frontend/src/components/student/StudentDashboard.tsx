// frontend/src/components/student/StudentDashboard.tsx
import React, { useState, useEffect } from 'react';
import { LogOut, CalendarDays, Percent, BookOpenCheck } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import LoadingSpinner from '../common/LoadingSpinner';

const API_URL = 'http://localhost:5000';

interface OverallStats {
  overallPercentage: number;
  classesAttended: number;
  classesMissed: number;
  totalSubjects: number;
}

interface SubjectStats {
  subjectName: string;
  attended: number;
  total: number;
  percentage: number;
}

interface DashboardData {
  overallStats: OverallStats;
  subjectWise: SubjectStats[];
}

const StudentDashboard: React.FC = () => {
  const { user, logout } = useAuth();
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user?.registrationNumber) {
      setError('No registration number found for this user.');
      setLoading(false);
      return;
    }

    const fetchData = async () => {
      try {
        const response = await fetch(
          `${API_URL}/api/student-dashboard/${user.registrationNumber}`
        );
        if (!response.ok) {
          throw new Error('Could not fetch dashboard data.');
        }
        const data: DashboardData = await response.json();
        setDashboardData(data);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user]);

  if (loading) return <LoadingSpinner />;

  if (error || !dashboardData) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col">
        <header className="flex items-center justify-between p-4 bg-white border-b">
          <div className="flex items-center">
            <div className="p-2 mr-4 bg-blue-100 rounded-full">
              <span className="font-bold text-blue-600">
                {user?.firstName?.charAt(0)}
                {user?.lastName?.charAt(0)}
              </span>
            </div>
            <div>
              <h1 className="text-xl font-bold">Student Dashboard</h1>
              <p className="text-sm text-gray-500">
                Welcome back, {user?.firstName}!
              </p>
            </div>
          </div>
          <button
            onClick={logout}
            className="flex items-center px-4 py-2 text-sm font-medium text-white bg-red-500 rounded-md hover:bg-red-600"
          >
            <LogOut size={16} className="mr-2" />
            Logout
          </button>
        </header>
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center p-8 text-red-500 bg-white rounded-xl shadow-sm border border-red-100 max-w-md">
            {error || 'No data available.'}
          </div>
        </main>
      </div>
    );
  }

  const { overallStats, subjectWise } = dashboardData;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-indigo-50 flex flex-col">
      {/* Header */}
      <header className="flex items-center justify-between p-4 md:p-5 bg-white border-b border-slate-200">
        <div className="flex items-center">
          <div className="p-2 mr-4 bg-blue-100 rounded-full">
            <span className="font-bold text-blue-600">
              {user?.firstName?.charAt(0)}
              {user?.lastName?.charAt(0)}
            </span>
          </div>
          <div>
            <h1 className="text-xl md:text-2xl font-bold">Student Dashboard</h1>
            <p className="text-sm text-gray-500">
              Welcome back, {user?.firstName}! Track your attendance at a glance.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="hidden md:inline text-sm text-gray-700">
            {user?.firstName} {user?.lastName}
          </span>
          <button
            onClick={logout}
            className="flex items-center px-4 py-2 text-xs md:text-sm font-medium text-white bg-red-500 rounded-md hover:bg-red-600"
          >
            <LogOut size={16} className="mr-2" />
            Logout
          </button>
        </div>
      </header>

      {/* Main */}
      <main className="flex-1 px-4 md:px-8 py-6 md:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column */}
          <div className="lg:col-span-1 space-y-6">
            {/* Profile Card */}
            <div className="p-6 bg-white rounded-2xl shadow-sm border border-slate-100 text-center">
              <img
                src={
                  user?.profilePicture ||
                  `https://ui-avatars.com/api/?name=${user?.firstName}+${user?.lastName}`
                }
                alt="Profile"
                className="w-24 h-24 rounded-full mx-auto mb-4"
              />
              <h2 className="text-xl font-bold">
                {user?.firstName} {user?.lastName}
              </h2>
              <p className="text-sm text-gray-500 mt-1">
                {user?.registrationNumber}
              </p>
              <p className="text-sm text-gray-500">
                {user?.department} Department
              </p>
            </div>

            {/* Overall Attendance */}
            <div className="p-6 bg-white rounded-2xl shadow-sm border border-slate-100">
              <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                <Percent className="w-5 h-5 text-purple-600" />
                <span>Overall Attendance</span>
              </h3>
              <div className="text-center text-5xl font-extrabold text-green-600 mb-4">
                {overallStats.overallPercentage}%
              </div>
              <div className="grid grid-cols-2 gap-4 text-center">
                <div className="p-4 bg-green-50 rounded-xl">
                  <p className="text-2xl font-bold text-green-800">
                    {overallStats.classesAttended}
                  </p>
                  <p className="text-xs text-green-700 mt-1">
                    Classes Attended
                  </p>
                </div>
                <div className="p-4 bg-red-50 rounded-xl">
                  <p className="text-2xl font-bold text-red-800">
                    {overallStats.classesMissed}
                  </p>
                  <p className="text-xs text-red-700 mt-1">
                    Classes Missed
                  </p>
                </div>
              </div>
              <div className="mt-4 p-4 bg-blue-50 rounded-xl text-center">
                <p className="text-2xl font-bold text-blue-800">
                  {overallStats.totalSubjects}
                </p>
                <p className="text-xs text-blue-700 mt-1">Total Subjects</p>
              </div>
            </div>
          </div>

          {/* Right Column: Subject-wise stats */}
          <div className="lg:col-span-2">
            <div className="p-6 bg-white rounded-2xl shadow-sm border border-slate-100">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold flex items-center gap-2">
                  <BookOpenCheck className="w-5 h-5 text-emerald-600" />
                  <span>Subject-wise Attendance</span>
                </h3>
                <span className="text-xs text-gray-500 flex items-center gap-1">
                  <CalendarDays className="w-4 h-4" />
                  Updated recently
                </span>
              </div>
              <div className="space-y-4">
                {subjectWise.map(subject => (
                  <div key={subject.subjectName}>
                    <div className="flex justify-between mb-1">
                      <span className="font-medium text-gray-800">
                        {subject.subjectName}
                      </span>
                      <span className="text-xs text-gray-600">
                        {subject.attended}/{subject.total} ({subject.percentage}%)
                      </span>
                    </div>
                    <div className="w-full h-3 bg-gray-200 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          subject.percentage >= 75
                            ? 'bg-green-500'
                            : subject.percentage >= 60
                            ? 'bg-yellow-400'
                            : 'bg-red-500'
                        }`}
                        style={{ width: `${subject.percentage}%` }}
                      />
                    </div>
                  </div>
                ))}
                {subjectWise.length === 0 && (
                  <p className="text-sm text-gray-500">
                    No subject-wise data available yet.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default StudentDashboard;
