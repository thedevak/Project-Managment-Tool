import React, { useState, useMemo } from 'react';
import { useAppContext } from '../context/AppContext';
import { formatCurrency, formatDate } from '../lib/utils';
import { Plus, Building2, Edit2, Trash2, Archive, ArchiveRestore, Search, Calendar, CheckCircle2, Folder } from 'lucide-react';
import ProjectModal from './ProjectModal';
import { Project } from '../types';

export default function ProjectsView() {
  const { projects, clients, settings, tasks, updateProject, deleteProject } = useAppContext();
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [showArchived, setShowArchived] = useState(false);

  const getClientName = (clientId: string) => {
    return clients.find(c => c.id === clientId)?.name || 'Unknown Client';
  };

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'Active': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'Completed': return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'Planning': return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'On Hold': return 'bg-amber-100 text-amber-800 border-amber-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this project?')) {
      deleteProject(id);
    }
  };
  
  const handleArchiveToggle = (project: Project) => {
    updateProject(project.id, { isArchived: !project.isArchived });
  };

  const openEditModal = (project: Project) => {
    setEditingProject(project);
    setIsModalOpen(true);
  };

  const openCreateModal = () => {
    setEditingProject(null);
    setIsModalOpen(true);
  };

  const filteredProjects = useMemo(() => {
    return projects.filter(project => {
      // 1. Archive filter
      if (showArchived) {
        if (!project.isArchived) return false;
      } else {
        if (project.isArchived) return false;
      }
      
      // 2. Status filter
      if (statusFilter !== 'all' && project.status !== statusFilter) return false;
      
      // 3. Search filter
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        const clientName = getClientName(project.clientId).toLowerCase();
        if (
          !project.name.toLowerCase().includes(query) &&
          !clientName.includes(query)
        ) {
          return false;
        }
      }
      
      return true;
    });
  }, [projects, showArchived, statusFilter, searchQuery, clients]);

  return (
    <div className="space-y-6 max-w-7xl mx-auto h-full flex flex-col">
      <div className="sm:flex sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Projects</h1>
          <p className="mt-1 text-sm text-gray-500">Manage your active, planning, and completed projects.</p>
        </div>
        <div className="mt-4 sm:mt-0 flex space-x-3">
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center rounded-md bg-gray-900 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-gray-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-900"
          >
            <Plus className="-ml-0.5 mr-1.5 h-5 w-5" aria-hidden="true" />
            New Project
          </button>
        </div>
      </div>

      {/* Toolbar */}
      <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex flex-col sm:flex-row gap-4 items-center justify-between">
        <div className="flex-1 flex flex-col sm:flex-row gap-4 w-full">
          <div className="relative flex-1 max-w-sm">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-4 w-4 text-gray-400" />
            </div>
            <input
              type="text"
              placeholder="Search projects or clients..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="block w-full pl-10 pr-3 py-2 border border-gray-200 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:border-gray-900 focus:ring-1 focus:ring-gray-900 sm:text-sm"
            />
          </div>
          <div className="w-full sm:w-48">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="block w-full pl-3 pr-10 py-2 text-base border-gray-200 focus:outline-none focus:ring-gray-900 focus:border-gray-900 sm:text-sm rounded-md border"
            >
              <option value="all">All Statuses</option>
              <option value="Planning">Planning</option>
              <option value="Active">Active</option>
              <option value="On Hold">On Hold</option>
              <option value="Completed">Completed</option>
            </select>
          </div>
        </div>
        <div className="flex items-center shrink-0 w-full sm:w-auto">
          <button
            onClick={() => setShowArchived(!showArchived)}
            className={`inline-flex items-center px-4 py-2 border rounded-md text-sm font-medium transition-colors w-full sm:w-auto justify-center ${
              showArchived 
                ? 'bg-gray-100 border-gray-300 text-gray-900' 
                : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'
            }`}
          >
            {showArchived ? <ArchiveRestore className="w-4 h-4 mr-2" /> : <Archive className="w-4 h-4 mr-2" />}
            {showArchived ? 'Viewing Archived' : 'View Archived'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredProjects.map(project => {
          // Calculate Progress
          const projectTasks = tasks.filter(t => t.projectId === project.id);
          const completedTasks = projectTasks.filter(t => t.status === 'Done');
          const progressPercent = projectTasks.length === 0 ? 0 : Math.round((completedTasks.length / projectTasks.length) * 100);

          return (
            <div key={project.id} className={`bg-white rounded-xl shadow-sm border p-6 transition-all group ${project.isArchived ? 'border-dashed border-gray-300 bg-gray-50/50' : 'border-gray-100 hover:shadow-md hover:border-gray-200'}`}>
              <div className="flex justify-between items-start mb-4">
                <span className={`inline-flex items-center border rounded-full px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wide ${getStatusColor(project.status)}`}>
                  {project.status}
                </span>
                <div className="flex space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => openEditModal(project)} className="p-1.5 text-gray-400 hover:text-blue-600 rounded-md hover:bg-blue-50 transition-colors" title="Edit Project">
                    <Edit2 className="h-4 w-4" />
                  </button>
                  <button onClick={() => handleArchiveToggle(project)} className="p-1.5 text-gray-400 hover:text-amber-600 rounded-md hover:bg-amber-50 transition-colors" title={project.isArchived ? "Restore Project" : "Archive Project"}>
                    {project.isArchived ? <ArchiveRestore className="h-4 w-4" /> : <Archive className="h-4 w-4" />}
                  </button>
                  <button onClick={() => handleDelete(project.id)} className="p-1.5 text-gray-400 hover:text-red-600 rounded-md hover:bg-red-50 transition-colors" title="Delete Project">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
              
              <h3 className={`text-lg font-bold truncate ${project.isArchived ? 'text-gray-500 line-through decoration-gray-300' : 'text-gray-900'}`}>{project.name}</h3>
              <p className="mt-2 text-sm text-gray-500 line-clamp-2 min-h-[2.5rem]">{project.description || 'No description provided.'}</p>
              
              {/* Progress Bar Area */}
              <div className="mt-5 mb-1">
                <div className="flex justify-between items-end mb-2">
                  <span className="text-xs font-medium text-gray-500 flex items-center">
                    <CheckCircle2 className="w-3.5 h-3.5 mr-1 text-gray-400" />
                    Tasks Progress
                  </span>
                  <span className="text-xs font-semibold text-gray-700">
                    {completedTasks.length} / {projectTasks.length} ({progressPercent}%)
                  </span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden">
                  <div 
                    className={`h-2 rounded-full transition-all duration-500 ${
                      progressPercent === 100 ? 'bg-emerald-500' : 'bg-gray-900'
                    }`} 
                    style={{ width: `${progressPercent}%` }}
                  ></div>
                </div>
              </div>
              
              <div className="mt-5 space-y-2.5">
                <div className="flex items-center text-sm text-gray-500">
                  <Building2 className="mr-2.5 h-4 w-4 text-gray-400 shrink-0" />
                  <span className="truncate">{getClientName(project.clientId)}</span>
                </div>
                <div className="flex items-center text-sm text-gray-500">
                  <Calendar className="mr-2.5 h-4 w-4 text-gray-400 shrink-0" />
                  Due {formatDate(project.dueDate)}
                </div>
              </div>
              
              {project.budget && (
                <div className="mt-5 pt-4 border-t border-gray-100 flex justify-between items-center">
                  <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">Budget</span>
                  <span className="text-sm font-bold text-gray-900">{formatCurrency(project.budget, settings.currency)}</span>
                </div>
              )}
            </div>
          );
        })}
        {filteredProjects.length === 0 && (
          <div className="col-span-full py-12 text-center bg-gray-50 rounded-xl border border-dashed border-gray-200">
            <Folder className="mx-auto h-12 w-12 text-gray-300" />
            <h3 className="mt-2 text-sm font-semibold text-gray-900">No projects found</h3>
            <p className="mt-1 text-sm text-gray-500">
              {showArchived ? 'There are no archived projects.' : 'Get started by creating a new project or adjust your filters.'}
            </p>
          </div>
        )}
      </div>

      <ProjectModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} projectToEdit={editingProject} />
    </div>
  );
}
