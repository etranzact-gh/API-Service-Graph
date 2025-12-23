
import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { GoogleGenAI } from "@google/genai";
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import HealthDiagram from './components/HealthDiagram';
import HistoricalGraphView from './components/HistoricalGraphView';
import DiagnosisModal from './components/DiagnosisModal';
import { Service, Status, Environment, ServiceType, ViewMode, HistoricalData, NewServiceData, Connection, Diagnosis } from './types';
import { INITIAL_SERVICES, CONNECTIONS } from './constants';
import { generateHistoricalData, generateServiceData } from './historicalData';

const App: React.FC = () => {
  const [services, setServices] = useState<Service[]>(() => {
    try {
      const savedServices = localStorage.getItem('apiHealthCheckerServices');
      return savedServices ? JSON.parse(savedServices) : INITIAL_SERVICES;
    } catch (error) {
      return INITIAL_SERVICES;
    }
  });

  const [connections, setConnections] = useState<Connection[]>(() => {
    try {
      const savedConnections = localStorage.getItem('apiHealthCheckerConnections');
      return savedConnections ? JSON.parse(savedConnections) : CONNECTIONS;
    } catch (error) {
      return CONNECTIONS;
    }
  });
  
  const [filters, setFilters] = useState<{ environment: Environment; serviceType: ServiceType | 'all' }>({
    environment: Environment.Production,
    serviceType: 'all',
  });
  const [lastChecked, setLastChecked] = useState<Date | null>(null);
  const [isChecking, setIsChecking] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>('network');
  const [historicalData, setHistoricalData] = useState<HistoricalData>({});
  
  const [diagnosis, setDiagnosis] = useState<Diagnosis | null>(null);
  const [isDiagnosing, setIsDiagnosing] = useState(false);

  useEffect(() => {
    localStorage.setItem('apiHealthCheckerServices', JSON.stringify(services));
  }, [services]);

  useEffect(() => {
    localStorage.setItem('apiHealthCheckerConnections', JSON.stringify(connections));
  }, [connections]);

  const runHealthCheck = useCallback(async (serviceListOverride?: Service[]) => {
    setIsChecking(true);
    const targetServices = serviceListOverride || services;
    
    const servicesToCheck = targetServices.filter(service => 
        service.environment === filters.environment &&
        (filters.serviceType === 'all' || service.type === filters.serviceType)
    );

    const checkPromises = servicesToCheck.map(async (service): Promise<[string, Partial<Service>]> => {
      if (!service.endpoint) {
        return [service.id, { status: Status.Healthy, responseTime: 5, lastError: undefined }];
      }

      const startTime = Date.now();
      try {
        const response = await fetch(service.endpoint, {
          method: 'GET',
          signal: AbortSignal.timeout(8000),
        });

        const endTime = Date.now();
        const responseTime = endTime - startTime;
        
        let status = Status.Healthy;
        let lastError = undefined;

        if (!response.ok) {
          status = Status.Error;
          lastError = `HTTP ${response.status}: ${response.statusText}`;
        } else if (responseTime > 500) {
          status = Status.Warning;
          lastError = `Latency Warning: ${responseTime}ms exceeds 500ms threshold`;
        }

        return [service.id, { status, responseTime, lastError }];
      } catch (error: any) {
        const endTime = Date.now();
        const responseTime = endTime - startTime;
        return [service.id, { 
          status: Status.Error, 
          responseTime, 
          lastError: error.name === 'TimeoutError' ? 'Connection Timeout (8s)' : (error.message || 'Network unreachable') 
        }];
      }
    });

    const results = await Promise.all(checkPromises);
    const updates = new Map<string, Partial<Service>>(results);

    setServices(prevServices => 
      prevServices.map(service => {
        const updateData = updates.get(service.id);
        if (updateData) {
          return { ...service, ...(updateData as object) };
        }
        return service;
      })
    );
    
    setLastChecked(new Date());
    setIsChecking(false);
  }, [services, filters.environment, filters.serviceType]);

  const updateServicePosition = useCallback((id: string, x: number, y: number) => {
    setServices(prev => prev.map(s => s.id === id ? { ...s, position: { x, y } } : s));
  }, []);

  const addConnection = useCallback((from: string, to: string) => {
    if (from === to) return;
    const exists = connections.some(c => c.from === from && c.to === to);
    if (exists) return;

    const newConn: Connection = {
      id: `conn-${Date.now()}`,
      from,
      to
    };
    setConnections(prev => [...prev, newConn]);
  }, [connections]);

  const addService = useCallback((serviceData: NewServiceData) => {
    const newId = `${serviceData.environment}-${serviceData.name.toLowerCase().replace(/\s+/g, '-')}-${Date.now()}`;
    
    const newService: Service = {
      id: newId,
      name: serviceData.name,
      type: serviceData.type,
      environment: serviceData.environment,
      endpoint: serviceData.endpoint,
      status: Status.Unknown,
      responseTime: null,
      position: { x: 400 + Math.random() * 50, y: 300 + Math.random() * 50 },
    };

    setServices(prev => [...prev, newService]);

    if (serviceData.parentId) {
      addConnection(serviceData.parentId, newId);
    }

    setFilters({ environment: serviceData.environment, serviceType: 'all' });
    setHistoricalData(prev => ({ ...prev, [newId]: generateServiceData(newService) }));
    setTimeout(() => runHealthCheck(), 100);
  }, [runHealthCheck, addConnection]);

  const removeService = useCallback((serviceId: string) => {
    setServices(prev => prev.filter(s => s.id !== serviceId));
    setConnections(prev => prev.filter(c => c.from !== serviceId && c.to !== serviceId));
    setHistoricalData(prev => {
        const next = { ...prev };
        delete next[serviceId];
        return next;
    });
  }, []);

  const diagnoseService = useCallback(async (service: Service) => {
    if (!process.env.API_KEY) return;
    setIsDiagnosing(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const prompt = `You are a Senior SRE. Diagnose the following API failure:
      Service: ${service.name}
      Type: ${service.type}
      Endpoint: ${service.endpoint || 'N/A'}
      Current Status: ${service.status}
      Response Time: ${service.responseTime}ms
      Error Detail: ${service.lastError || 'No specific error message recorded, likely a timeout or connection refusal.'}

      Explain in 3-4 bullet points:
      1. What likely happened?
      2. Possible architectural cause (e.g. database bottleneck, DNS, rate limiting).
      3. Immediate mitigation step.
      Keep it technical and concise. Format as Markdown.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
      });

      setDiagnosis({
        serviceId: service.id,
        insight: response.text || "Unable to generate diagnosis at this time.",
        timestamp: Date.now()
      });
    } catch (err) {
      console.error("Diagnosis failed", err);
    } finally {
      setIsDiagnosing(false);
    }
  }, []);

  useEffect(() => {
    setHistoricalData(generateHistoricalData(services));
    runHealthCheck();
  }, []);

  const filteredServices = useMemo(() => {
    return services.filter(service =>
      service.environment === filters.environment &&
      (filters.serviceType === 'all' || service.type === filters.serviceType)
    );
  }, [services, filters]);

  const filteredConnections = useMemo(() => {
    const visibleServiceIds = new Set(filteredServices.map(s => s.id));
    return connections.filter(conn =>
      visibleServiceIds.has(conn.from) && visibleServiceIds.has(conn.to)
    );
  }, [filteredServices, connections]);

  const uptime = useMemo(() => {
    const relevantServices = services.filter(s => s.environment === filters.environment);
    const healthyServices = relevantServices.filter(s => s.status === Status.Healthy).length;
    return relevantServices.length > 0 ? ((healthyServices / relevantServices.length) * 100).toFixed(1) : '100.0';
  }, [services, filters.environment]);

  return (
    <div className="min-h-screen bg-gray-900 text-gray-200 flex flex-col font-sans" style={{backgroundColor: '#0a0a1a'}}>
      <Header
        totalApis={filteredServices.length}
        uptime={uptime}
        lastChecked={lastChecked}
        onRunCheck={() => runHealthCheck()}
        isChecking={isChecking}
        viewMode={viewMode}
        onViewChange={setViewMode}
      />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar 
          filters={filters} 
          onFilterChange={setFilters}
          onAddService={addService}
          availableServices={filteredServices}
        />
        <main className="flex-1 overflow-auto p-4 md:p-8 relative">
          {viewMode === 'network' ? (
            <HealthDiagram
                services={filteredServices}
                connections={filteredConnections}
                allServices={services}
                onRemoveService={removeService}
                onDiagnose={diagnoseService}
                onUpdatePosition={updateServicePosition}
                onAddConnection={addConnection}
            />
          ) : (
            <HistoricalGraphView
              services={filteredServices}
              historicalData={historicalData}
            />
          )}
        </main>
      </div>

      <DiagnosisModal 
        diagnosis={diagnosis} 
        onClose={() => setDiagnosis(null)} 
        isLoading={isDiagnosing}
      />
    </div>
  );
};

export default App;
