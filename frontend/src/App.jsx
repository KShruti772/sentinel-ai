import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BrowserRouter, Routes, Route, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';

import Home from './pages/Home';
import AdminDashboard from './components/AdminDashboard';
import AuthGate from './components/AuthGate';
import PopupAlert from './components/PopupAlert';
import StaffDashboard from './components/StaffDashboard';
import { alertsAPI, authAPI } from './services/api';
import websocketService from './services/websocket';

const STORAGE_KEYS = {
  zones: 'sentinelai.zones',
  staff: 'sentinelai.staffAssignments',
  currentStaff: 'sentinelai.currentStaffId',
  session: 'sentinelai.session',
};

const DEFAULT_ZONES = ['Camera-1', 'North Gate', 'Server Room', 'Warehouse Floor'];
const DEFAULT_STAFF = [
  { id: 'staff-1', name: 'Maya Singh', zone: 'Camera-1' },
  { id: 'staff-2', name: 'Ravi Kumar', zone: 'North Gate' },
  { id: 'staff-3', name: 'Aisha Patel', zone: 'Server Room' },
];

const readStorage = (key, fallback) => {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

const writeStorage = (key, value) => {
  window.localStorage.setItem(key, JSON.stringify(value));
};

const formatAlert = (alert) => ({
  ...alert,
  threat: alert.threat || alert.description || 'Unclassified activity',
  description: alert.description || alert.threat || 'No additional details available.',
  zone: alert.zone || 'Unassigned',
  status: alert.status || 'NEW',
  threat_level: alert.threat_level || 'LOW',
  timestamp: alert.timestamp || new Date().toISOString(),
});

const sortAlerts = (alerts) =>
  [...alerts].sort((left, right) => new Date(right.timestamp) - new Date(left.timestamp));

const buildTimeline = (alerts) => {
  const buckets = alerts.reduce((accumulator, alert) => {
    const bucket = new Date(alert.timestamp).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });
    if (!accumulator[bucket]) {
      accumulator[bucket] = { bucket, total: 0, high: 0 };
    }
    accumulator[bucket].total += 1;
    if (alert.threat_level === 'HIGH') {
      accumulator[bucket].high += 1;
    }
    return accumulator;
  }, {});

  return Object.values(buckets).slice(-8);
};

function PageWrapper({ children }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -16 }}
      transition={{ duration: 0.28, ease: 'easeOut' }}
      className="min-h-screen"
    >
      {children}
    </motion.div>
  );
}

function AppContent() {
  const location = useLocation();
  const navigate = useNavigate();
  const [alerts, setAlerts] = useState([]);
  const [stats, setStats] = useState(null);
  const [frameData, setFrameData] = useState(null);
  const [connectionStatus, setConnectionStatus] = useState(false);
  const [popupAlerts, setPopupAlerts] = useState([]);
  const [session, setSession] = useState(() => readStorage(STORAGE_KEYS.session, null));
  const [zones, setZones] = useState(() => readStorage(STORAGE_KEYS.zones, DEFAULT_ZONES));
  const [staffAssignments, setStaffAssignments] = useState(() =>
    readStorage(STORAGE_KEYS.staff, DEFAULT_STAFF),
  );
  const [currentStaffId, setCurrentStaffId] = useState(() =>
    readStorage(STORAGE_KEYS.currentStaff, DEFAULT_STAFF[0]?.id),
  );
  const audioRef = useRef(null);

  useEffect(() => {
    audioRef.current = new Audio('/alert-sound.mp3');
    audioRef.current.volume = 0.65;
  }, []);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.zones, zones);
  }, [zones]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.staff, staffAssignments);
  }, [staffAssignments]);

  useEffect(() => {
    if (!staffAssignments.find((member) => member.id === currentStaffId)) {
      const fallbackId = staffAssignments[0]?.id || null;
      setCurrentStaffId(fallbackId);
      writeStorage(STORAGE_KEYS.currentStaff, fallbackId);
    }
  }, [currentStaffId, staffAssignments]);

  const fetchAlerts = useCallback(async () => {
    try {
      const response = await alertsAPI.getAlerts(
        200,
        undefined,
        undefined,
        undefined,
        undefined,
        session?.role === 'staff' ? session.id : undefined,
      );
      setAlerts(sortAlerts((response.data || []).map(formatAlert)));
    } catch (error) {
      console.error('Error fetching alerts:', error);
    }
  }, [session]);

  const fetchStats = useCallback(async () => {
    try {
      const response = await alertsAPI.getStats();
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  }, []);

  const mergeSystemStatus = useCallback((systemStatus) => {
    if (!systemStatus) {
      return;
    }

    setStats((current) => ({
      ...(current || {}),
      system_status: {
        ...(current?.system_status || {}),
        ...systemStatus,
      },
    }));
  }, []);

  const fetchLatestFrameAnalysis = useCallback(async () => {
    try {
      const response = await alertsAPI.getLatestFrameAnalysis();
      if (response.data) {
        setFrameData(response.data);
      }
    } catch (error) {
      console.error('Error fetching latest frame analysis:', error);
    }
  }, []);

  const dismissPopup = useCallback((alertId) => {
    setPopupAlerts((current) => current.filter((alert) => alert.id !== alertId));
  }, []);

  const playAlertSound = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) {
      return;
    }
    audio.currentTime = 0;
    audio.play().catch(() => { });
  }, []);

  const upsertAlert = useCallback((incomingAlert) => {
    const nextAlert = formatAlert(incomingAlert);
    setAlerts((current) => {
      const remaining = current.filter((alert) => alert.id !== nextAlert.id);
      return sortAlerts([nextAlert, ...remaining]);
    });
  }, []);

  const handleAlertUpdate = useCallback(
    (incomingAlert) => {
      upsertAlert(incomingAlert);
      setPopupAlerts((current) =>
        current.map((alert) => (alert.id === incomingAlert.id ? formatAlert(incomingAlert) : alert)),
      );
      fetchStats();
    },
    [fetchStats, upsertAlert],
  );

  const handleNewAlert = useCallback(
    (incomingAlert) => {
      const nextAlert = formatAlert(incomingAlert);
      upsertAlert(nextAlert);
      fetchStats();

      if (nextAlert.threat_level === 'HIGH' || nextAlert.threat_level === 'MEDIUM') {
        setPopupAlerts((current) => {
          const withoutDuplicate = current.filter((alert) => alert.id !== nextAlert.id);
          return [...withoutDuplicate.slice(-2), nextAlert];
        });
      }

      if (nextAlert.threat_level === 'HIGH') {
        playAlertSound();
      }
    },
    [fetchStats, playAlertSound, upsertAlert],
  );

  const runAlertAction = useCallback(
    async (action, alertId) => {
      const response = await action(alertId);
      if (response.data?.alert) {
        handleAlertUpdate(response.data.alert);
      }
    },
    [handleAlertUpdate],
  );

  useEffect(() => {
    if (!session) {
      return undefined;
    }

    const onAlert = (data) => handleNewAlert(data);
    const onAlertUpdate = (data) => handleAlertUpdate(data);
    const onFrameUpdate = (data) => setFrameData(data);
    const onConnected = (systemStatus) => {
      console.log('✅ App.jsx: WebSocket connected');
      setConnectionStatus(true);
      mergeSystemStatus(systemStatus);
    };
    const onDisconnected = () => {
      console.log('❌ App.jsx: WebSocket disconnected');
      setConnectionStatus(false);
    };

    console.log('🔧 App.jsx: Initializing WebSocket connection');
    websocketService.connect(session).catch((error) => {
      console.error('❌ App.jsx: Failed to connect WebSocket:', error);
      setConnectionStatus(false);
    });

    websocketService.on('alert', onAlert);
    websocketService.on('alert_update', onAlertUpdate);
    websocketService.on('frame_update', onFrameUpdate);
    websocketService.on('connected', onConnected);
    websocketService.on('system_status', mergeSystemStatus);
    websocketService.on('disconnected', onDisconnected);
    websocketService.on('error', onDisconnected);

    fetchAlerts();
    fetchStats();
    fetchLatestFrameAnalysis();

    const poller = window.setInterval(() => {
      fetchStats();
    }, 15000);

    return () => {
      window.clearInterval(poller);
      websocketService.off('alert', onAlert);
      websocketService.off('alert_update', onAlertUpdate);
      websocketService.off('frame_update', onFrameUpdate);
      websocketService.off('connected', onConnected);
      websocketService.off('system_status', mergeSystemStatus);
      websocketService.off('disconnected', onDisconnected);
      websocketService.off('error', onDisconnected);
      websocketService.disconnect();
    };
  }, [fetchAlerts, fetchLatestFrameAnalysis, fetchStats, handleAlertUpdate, handleNewAlert, mergeSystemStatus, session]);

  const liveStats = useMemo(() => {
    const alertsByLevel = alerts.reduce(
      (accumulator, alert) => ({
        ...accumulator,
        [alert.threat_level]: (accumulator[alert.threat_level] || 0) + 1,
      }),
      { SAFE: 0, LOW: 0, MEDIUM: 0, HIGH: 0 },
    );

    const alertsByStatus = alerts.reduce(
      (accumulator, alert) => ({
        ...accumulator,
        [alert.status]: (accumulator[alert.status] || 0) + 1,
      }),
      { NEW: 0, ACCEPTED: 0, IGNORED: 0, RESOLVED: 0 },
    );

    const alertsPerZone = alerts.reduce((accumulator, alert) => {
      accumulator[alert.zone] = (accumulator[alert.zone] || 0) + 1;
      return accumulator;
    }, {});

    return {
      total_alerts: alerts.length,
      high_severity_alerts: alertsByLevel.HIGH || 0,
      active_alerts: (alertsByStatus.NEW || 0) + (alertsByStatus.ACCEPTED || 0),
      alerts_by_level: alertsByLevel,
      alerts_by_status: alertsByStatus,
      alerts_per_zone: alertsPerZone,
      alerts_timeline: stats?.alerts_timeline?.length ? stats.alerts_timeline : buildTimeline(alerts),
      system_status: stats?.system_status || {},
    };
  }, [alerts, stats]);

  const addZone = useCallback((zoneName) => {
    const cleanName = zoneName.trim();
    if (!cleanName) {
      return;
    }
    setZones((current) => (current.includes(cleanName) ? current : [...current, cleanName]));
  }, []);

  const renameZone = useCallback((currentName, nextName) => {
    const cleanName = nextName.trim();
    if (!cleanName || cleanName === currentName) {
      return;
    }

    setZones((current) => current.map((zone) => (zone === currentName ? cleanName : zone)));
    setStaffAssignments((current) =>
      current.map((assignment) =>
        assignment.zone === currentName ? { ...assignment, zone: cleanName } : assignment,
      ),
    );
  }, []);

  const addStaffAssignment = useCallback((name, zone) => {
    const cleanName = name.trim();
    if (!cleanName || !zone) {
      return;
    }
    setStaffAssignments((current) => [
      ...current,
      { id: `staff-${Date.now()}`, name: cleanName, zone },
    ]);
  }, []);

  const updateStaffAssignment = useCallback((id, zone) => {
    setStaffAssignments((current) =>
      current.map((assignment) => (assignment.id === id ? { ...assignment, zone } : assignment)),
    );
  }, []);

  const removeStaffAssignment = useCallback((id) => {
    setStaffAssignments((current) => current.filter((assignment) => assignment.id !== id));
  }, []);

  const selectStaff = useCallback((staffId) => {
    setCurrentStaffId(staffId);
    writeStorage(STORAGE_KEYS.currentStaff, staffId);
  }, []);

  const handleAuthenticated = useCallback(
    (user) => {
      setSession(user);
      writeStorage(STORAGE_KEYS.session, user);
      navigate(user.role === 'admin' ? '/admin' : '/staff');
    },
    [navigate],
  );

  useEffect(() => {
    if (!session?.id || !navigator.geolocation) {
      return undefined;
    }

    const sendLocation = () => {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          authAPI
            .updateLocation(session.id, position.coords.latitude, position.coords.longitude)
            .catch((error) => console.error('Location update failed:', error));
        },
        () => {},
        { enableHighAccuracy: true, timeout: 8000, maximumAge: 5000 },
      );
    };

    sendLocation();
    const timer = window.setInterval(sendLocation, 12000);
    return () => window.clearInterval(timer);
  }, [session]);

  if (!session) {
    return <AuthGate onAuthenticated={handleAuthenticated} />;
  }

  return (
    <div className="min-h-screen bg-[#06111a] text-slate-100">
      <div className="fixed right-5 top-24 z-50 flex w-[min(380px,calc(100vw-2.5rem))] flex-col gap-3">
        {popupAlerts.map((alert) => (
          <PopupAlert key={alert.id} alert={alert} onDismiss={() => dismissPopup(alert.id)} />
        ))}
      </div>

      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          <Route path="/" element={<PageWrapper><Home /></PageWrapper>} />
          <Route
            path="/admin"
            element={
              <PageWrapper>
                <AdminDashboard
                  alerts={alerts}
                  stats={liveStats}
                  frameData={frameData}
                  connectionStatus={connectionStatus}
                  zones={zones}
                  staffAssignments={staffAssignments}
                  onAddZone={addZone}
                  onRenameZone={renameZone}
                  onAddStaffAssignment={addStaffAssignment}
                  onUpdateStaffAssignment={updateStaffAssignment}
                  onRemoveStaffAssignment={removeStaffAssignment}
                  onSwitchRole={() => navigate('/staff')}
                />
              </PageWrapper>
            }
          />
          <Route
            path="/staff"
            element={
              <PageWrapper>
                <StaffDashboard
                  alerts={alerts}
                  stats={liveStats}
                  frameData={frameData}
                  connectionStatus={connectionStatus}
                  staffAssignments={
                    session.role === 'staff'
                      ? [{ id: session.id, name: session.name, zone: session.assigned_zone }]
                      : staffAssignments
                  }
                  currentStaffId={session.role === 'staff' ? session.id : currentStaffId}
                  onSelectStaff={selectStaff}
                  onAcceptAlert={(alertId) => runAlertAction((id) => alertsAPI.updateStatus(id, 'ACCEPTED'), alertId)}
                  onIgnoreAlert={(alertId) => runAlertAction((id) => alertsAPI.updateStatus(id, 'IGNORED'), alertId)}
                  onResolveAlert={(alertId) => runAlertAction((id) => alertsAPI.updateStatus(id, 'RESOLVED'), alertId)}
                  onSwitchRole={() => navigate('/admin')}
                />
              </PageWrapper>
            }
          />
        </Routes>
      </AnimatePresence>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}

export default App;
