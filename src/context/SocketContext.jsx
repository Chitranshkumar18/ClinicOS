import React, { createContext, useContext, useState, useEffect } from 'react';

const SocketContext = createContext(null);

export const SocketProvider = ({ children }) => {
  const [isConnected, setIsConnected] = useState(true);
  const [liveQueueUpdate, setLiveQueueUpdate] = useState(null);

  useEffect(() => {
    // Simulated periodic queue heartbeat ping
    const interval = setInterval(() => {
      setLiveQueueUpdate({
        timestamp: new Date().toISOString(),
        servingToken: '02',
        patientsWaiting: 3,
      });
    }, 45000);

    return () => clearInterval(interval);
  }, []);

  const emit = (event, data) => {
    // Mock emit for frontend demonstration
    console.info(`[ClinicOS MockSocket] Emitting '${event}':`, data);
  };

  return (
    <SocketContext.Provider value={{ isConnected, liveQueueUpdate, emit }}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
};

export default SocketContext;
