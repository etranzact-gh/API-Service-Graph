
import React, { useState } from 'react';
import { Environment, ServiceType, NewServiceData, Service } from '../types';

interface SidebarProps {
  filters: { environment: Environment; serviceType: ServiceType | 'all' };
  onFilterChange: React.Dispatch<React.SetStateAction<{ environment: Environment; serviceType: ServiceType | 'all' }>>;
  onAddService: (serviceData: NewServiceData) => void;
  availableServices: Service[];
}

const AddServiceForm: React.FC<{ onAddService: (serviceData: NewServiceData) => void, availableServices: Service[] }> = ({ onAddService, availableServices }) => {
    const [name, setName] = useState('');
    const [endpoint, setEndpoint] = useState('');
    const [type, setType] = useState<ServiceType>(ServiceType.API);
    const [environment, setEnvironment] = useState<Environment>(Environment.Production);
    const [parentId, setParentId] = useState('');
  
    const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if (!name) {
        alert('Please fill in service name.');
        return;
      }
      onAddService({ name, endpoint, type, environment, parentId: parentId || undefined });
      setName('');
      setEndpoint('');
      setParentId('');
    };

    const inputClasses = "w-full bg-gray-800 border border-gray-600 rounded-md py-2 px-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm";

    return (
        <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <label htmlFor="serviceName" className="block text-xs font-medium text-gray-400 mb-1">Service Name</label>
              <input id="serviceName" type="text" value={name} onChange={e => setName(e.target.value)} className={inputClasses} placeholder="e.g., Auth API" />
            </div>
            <div>
              <label htmlFor="serviceEndpoint" className="block text-xs font-medium text-gray-400 mb-1">Endpoint URL (Optional)</label>
              <input id="serviceEndpoint" type="url" value={endpoint} onChange={e => setEndpoint(e.target.value)} className={inputClasses} placeholder="https://api.example.com/health" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-medium text-gray-400 mb-1">Type</label>
                <select value={type} onChange={e => setType(e.target.value as ServiceType)} className={inputClasses}>
                  {Object.values(ServiceType).map(t => (<option key={t} value={t}>{t}</option>))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-400 mb-1">Env</label>
                <select value={environment} onChange={e => setEnvironment(e.target.value as Environment)} className={inputClasses}>
                  {Object.values(Environment).map(env => (<option key={env} value={env}>{env.charAt(0).toUpperCase() + env.slice(1)}</option>))}
                </select>
              </div>
            </div>
            <div>
              <label htmlFor="parentId" className="block text-xs font-medium text-gray-400 mb-1">Dependent On (Parent Node)</label>
              <select 
                id="parentId" 
                value={parentId} 
                onChange={e => setParentId(e.target.value)} 
                className={inputClasses}
              >
                <option value="">None (Independent)</option>
                {availableServices.map(s => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>
            <button type="submit" className="w-full bg-cyan-600 hover:bg-cyan-700 text-white font-bold py-2 px-4 rounded-md transition-colors text-sm shadow-lg shadow-cyan-900/20">
              Add to Graph
            </button>
        </form>
    );
};


const Sidebar: React.FC<SidebarProps> = ({ filters, onFilterChange, onAddService, availableServices }) => {
  const handleEnvironmentChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onFilterChange(prev => ({ ...prev, environment: e.target.value as Environment }));
  };

  const handleServiceTypeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onFilterChange(prev => ({ ...prev, serviceType: e.target.value as ServiceType | 'all' }));
  };

  return (
    <aside className="w-64 bg-gray-950/50 p-6 border-r border-gray-700/50 flex-shrink-0 overflow-y-auto backdrop-blur-md">
      <div className="mb-6">
        <h2 className="text-sm font-bold text-cyan-400 uppercase tracking-widest mb-4">Control Filters</h2>
        <div className="space-y-4">
          <div>
            <label htmlFor="environment" className="block text-xs font-medium text-gray-400 mb-2">
              Target Cluster
            </label>
            <select
              id="environment"
              value={filters.environment}
              onChange={handleEnvironmentChange}
              className="w-full bg-gray-800 border border-gray-700 rounded-md py-2 px-3 text-white focus:outline-none focus:ring-1 focus:ring-cyan-500 text-sm"
            >
              {Object.values(Environment).map(env => (
                <option key={env} value={env} className="capitalize">{env.charAt(0).toUpperCase() + env.slice(1)} Cluster</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="serviceType" className="block text-xs font-medium text-gray-400 mb-2">
              System Type
            </label>
            <select
              id="serviceType"
              value={filters.serviceType}
              onChange={handleServiceTypeChange}
              className="w-full bg-gray-800 border border-gray-700 rounded-md py-2 px-3 text-white focus:outline-none focus:ring-1 focus:ring-cyan-500 text-sm"
            >
              <option value="all">All Modules</option>
              {Object.values(ServiceType).map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="mb-6 pt-6 border-t border-gray-800">
        <h2 className="text-sm font-bold text-cyan-400 uppercase tracking-widest mb-4">Register Service</h2>
        <AddServiceForm onAddService={onAddService} availableServices={availableServices} />
      </div>

      <div className="pt-6 border-t border-gray-800">
        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Health Legend</h3>
        <ul className="space-y-2 text-xs">
            <li className="flex items-center"><span className="w-2 h-2 rounded-full bg-green-500 mr-2 shadow-[0_0_5px_#22c55e]"></span> Operational</li>
            <li className="flex items-center"><span className="w-2 h-2 rounded-full bg-yellow-500 mr-2 shadow-[0_0_5px_#eab308]"></span> Degraded</li>
            <li className="flex items-center"><span className="w-2 h-2 rounded-full bg-red-500 mr-2 shadow-[0_0_5px_#ef4444]"></span> Critical Failure</li>
            <li className="flex items-center"><span className="w-2 h-2 rounded-full bg-gray-500 mr-2 shadow-[0_0_5px_#6b7280]"></span> Unitialized</li>
        </ul>
      </div>
    </aside>
  );
};

export default Sidebar;
