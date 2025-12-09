// frontend/src/components/faculty/ManageSessions.tsx
import React, { useState, useEffect } from 'react';
import AttendanceCameraModal from './AttendanceCameraModal';

const API_URL = 'http://localhost:5000';

interface Session {
  id?: number;
  sessionName: string;
  subject?: string;
  studentsCount?: number;
  attendanceRate?: number;
  createdAt?: string;
}

interface ManageSessionsProps {
  onBack: () => void;
}

const ManageSessions: React.FC<ManageSessionsProps> = ({ onBack }) => {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [modalState, setModalState] = useState<{
    isOpen: boolean;
    sessionName: string;
  }>({
    isOpen: false,
    sessionName: '',
  });

  const handleMarkAttendanceClick = (sessionName: string) => {
    setModalState({ isOpen: true, sessionName });
  };

  useEffect(() => {
    const fetchSessions = async () => {
      try {
        setLoading(true);
        setError(null);

        // 🔌 Try to load sessions from backend
        const res = await fetch(`${API_URL}/api/sessions`);
        if (!res.ok) {
          throw new Error('Failed to fetch sessions from server');
        }

        const data: Session[] = await res.json();
        setSessions(data);
      } catch (err: any) {
        console.error('Error fetching sessions:', err);
        setError(err.message || 'Could not load sessions.');

        // 🟡 Fallback demo data so UI still shows something
        setSessions([
          {
            sessionName: 'Data Structures - Morning Batch',
            studentsCount: 45,
            attendanceRate: 85.3,
          },
          {
            sessionName: 'Algorithms - Evening Batch',
            studentsCount: 42,
            attendanceRate: 82.3,
          },
        ]);
      } finally {
        setLoading(false);
      }
    };

    fetchSessions();
  }, []);

  return (
    <div>
      {/* Header */}
      <div className="flex items-center mb-6">
        <button
          onClick={onBack}
          className="p-2 rounded-full hover:bg-gray-100 text-sm"
        >
          &larr; Back to Dashboard
        </button>
        <h2 className="text-2xl font-bold ml-4">Manage Sessions</h2>
      </div>

      {/* Error / Loading states */}
      {loading && (
        <div className="text-gray-500 text-sm mb-4">
          Loading sessions...
        </div>
      )}

      {error && (
        <div className="text-red-500 text-sm mb-4">
          {error} (showing demo sessions)
        </div>
      )}

      {/* Sessions Grid */}
      <div className="grid md:grid-cols-2 gap-6">
        {sessions.length === 0 && !loading && (
          <div className="text-gray-500 text-sm">
            No sessions found. Create a session from the dashboard to see it here.
          </div>
        )}

        {sessions.map((session, index) => (
          <div
            key={session.id ?? session.sessionName ?? index}
            className="bg-white p-6 rounded-lg shadow-md border"
          >
            <h3 className="text-lg font-bold">
              {session.sessionName}
            </h3>

            <p className="text-sm text-gray-500 mt-1">
              {session.subject && <span>{session.subject} • </span>}
              {typeof session.studentsCount === 'number' && (
                <span>{session.studentsCount} students</span>
              )}
              {typeof session.attendanceRate === 'number' && (
                <span> • {session.attendanceRate}% attendance</span>
              )}
            </p>

            {session.createdAt && (
              <p className="text-xs text-gray-400 mt-1">
                Created on {new Date(session.createdAt).toLocaleString()}
              </p>
            )}

            <div className="mt-4">
              <button
                onClick={() => handleMarkAttendanceClick(session.sessionName)}
                className="w-full bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 font-semibold"
              >
                Mark Attendance
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Camera modal for attendance */}
      {modalState.isOpen && (
        <AttendanceCameraModal
          sessionName={modalState.sessionName}
          onClose={() =>
            setModalState(prev => ({ ...prev, isOpen: false }))
          }
        />
      )}
    </div>
  );
};

export default ManageSessions;
