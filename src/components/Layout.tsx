import React, { useState } from 'react';
import { 
  LayoutDashboard, 
  FolderKanban, 
  CheckSquare, 
  Users, 
  CreditCard,
  Settings,
  Menu,
  X,
  Package
} from 'lucide-react';
import { cn } from '../lib/utils';
import Dashboard from './Dashboard';
import ProjectsView from './ProjectsView';
import TasksView from './TasksView';
import ClientsView from './ClientsView';
import FinancesView from './FinancesView';
import SettingsView from './SettingsView';
import ItemsView from './ItemsView';
import { useAppContext } from '../context/AppContext';

type View = 'dashboard' | 'projects' | 'tasks' | 'clients' | 'finances' | 'items' | 'settings';

export default function Layout() {
  const [currentView, setCurrentView] = useState<View>('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const { settings } = useAppContext();

  const navigation = [
    { name: 'Dashboard', view: 'dashboard' as View, icon: LayoutDashboard },
    { name: 'Projects', view: 'projects' as View, icon: FolderKanban },
    { name: 'Tasks', view: 'tasks' as View, icon: CheckSquare },
    { name: 'Clients', view: 'clients' as View, icon: Users },
    { name: 'Catalog', view: 'items' as View, icon: Package },
    { name: 'Finances', view: 'finances' as View, icon: CreditCard },
    { name: 'Settings', view: 'settings' as View, icon: Settings },
  ];

  const renderView = () => {
    switch (currentView) {
      case 'dashboard': return <Dashboard />;
      case 'projects': return <ProjectsView />;
      case 'tasks': return <TasksView />;
      case 'clients': return <ClientsView />;
      case 'items': return <ItemsView />;
      case 'finances': return <FinancesView />;
      case 'settings': return <SettingsView />;
      default: return <Dashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Mobile sidebar toggle */}
      <div className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-white border-b border-gray-200 z-20 flex items-center justify-between px-4">
        <span className="text-lg font-bold text-gray-900">{settings.businessName}</span>
        <button
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          className="p-2 -mr-2 text-gray-500 hover:text-gray-900 focus:outline-none"
        >
          {isSidebarOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Sidebar */}
      <div className={cn(
        "fixed inset-y-0 left-0 z-10 w-64 bg-white border-r border-gray-200 transform transition-transform duration-200 ease-in-out lg:translate-x-0 lg:static lg:block pt-16 lg:pt-0",
        isSidebarOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="h-full flex flex-col">
          <div className="h-16 hidden lg:flex items-center px-6 border-b border-gray-100">
            <span className="text-xl font-bold text-gray-900 tracking-tight">{settings.businessName}</span>
          </div>
          
          <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
            {navigation.map((item) => (
              <button
                key={item.name}
                onClick={() => {
                  setCurrentView(item.view);
                  setIsSidebarOpen(false);
                }}
                className={cn(
                  "w-full flex items-center px-3 py-2.5 text-sm font-medium rounded-lg transition-colors",
                  currentView === item.view
                    ? "bg-gray-900 text-white"
                    : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                )}
              >
                <item.icon
                  className={cn(
                    "mr-3 flex-shrink-0 h-5 w-5 transition-colors",
                    currentView === item.view ? "text-gray-300" : "text-gray-400 group-hover:text-gray-500"
                  )}
                  aria-hidden="true"
                />
                {item.name}
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Main content */}
      <main className="flex-1 flex flex-col min-w-0 pt-16 lg:pt-0 h-screen overflow-hidden">
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          {renderView()}
        </div>
      </main>
    </div>
  );
}
