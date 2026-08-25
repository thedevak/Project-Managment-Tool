import React, { useState, useMemo } from 'react';
import { useAppContext } from '../context/AppContext';
import { Task, TaskStatus } from '../types';
import { Plus, LayoutGrid, List, Edit2, Trash2, ArrowUpDown, Folder, CircleDot } from 'lucide-react';
import { formatDate, getTaskStatusColor } from '../lib/utils';
import TaskModal from './TaskModal';
import { isToday, isThisWeek, isThisMonth, isThisYear, parseISO } from 'date-fns';

export default function TasksView() {
  const { tasks, projects, updateTask, deleteTask } = useAppContext();
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [viewMode, setViewMode] = useState<'kanban' | 'list'>('list');

  // Toolbar state
  const [filterProject, setFilterProject] = useState<string>('all');
  const [filterDate, setFilterDate] = useState<string>('all');
  const [groupBy, setGroupBy] = useState<'none' | 'status' | 'project'>('none');
  const [sortBy, setSortBy] = useState<'dueDate' | 'priority' | 'title'>('dueDate');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  const handleStatusChange = (taskId: string, newStatus: TaskStatus) => {
    updateTask(taskId, { status: newStatus });
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      deleteTask(id);
    }
  };

  const openEditModal = (task: Task) => {
    setEditingTask(task);
    setIsModalOpen(true);
  };

  const closeEditModal = () => {
    setEditingTask(null);
    setIsModalOpen(false);
  };

  const openCreateModal = () => {
    setEditingTask(null);
    setIsModalOpen(true);
  };

  const getProjectName = (projectId?: string) => {
    if (!projectId) return 'Independent Task';
    return projects.find(p => p.id === projectId)?.name || 'Unknown Project';
  };

  // 1. Filter and Sort the tasks
  const filteredAndSortedTasks = useMemo(() => {
    let result = tasks.filter(task => {
      // Project Filter
      if (filterProject !== 'all') {
        if (filterProject === 'none' && task.projectId) return false;
        if (filterProject !== 'none' && task.projectId !== filterProject) return false;
      }
      
      // Date Filter
      if (filterDate !== 'all') {
        if (!task.dueDate) return false;
        const date = parseISO(task.dueDate);
        if (filterDate === 'today' && !isToday(date)) return false;
        if (filterDate === 'week' && !isThisWeek(date)) return false;
        if (filterDate === 'month' && !isThisMonth(date)) return false;
        if (filterDate === 'year' && !isThisYear(date)) return false;
      }
      return true;
    });

    // Sorting
    const priorityWeight = { High: 3, Medium: 2, Low: 1 };
    
    result.sort((a, b) => {
      let comparison = 0;
      if (sortBy === 'priority') {
        comparison = priorityWeight[a.priority] - priorityWeight[b.priority];
      } else if (sortBy === 'dueDate') {
        const dateA = a.dueDate ? new Date(a.dueDate).getTime() : 0;
        const dateB = b.dueDate ? new Date(b.dueDate).getTime() : 0;
        comparison = dateA - dateB;
      } else {
        comparison = a.title.localeCompare(b.title);
      }
      return sortOrder === 'asc' ? comparison : -comparison;
    });

    return result;
  }, [tasks, filterProject, filterDate, sortBy, sortOrder]);

  // 2. Group the filtered tasks
  const groupedColumns = useMemo(() => {
    if (groupBy === 'none') {
      return [{
        id: 'all',
        title: 'All Tasks',
        tasks: filteredAndSortedTasks
      }];
    } else if (groupBy === 'status') {
      const statuses: TaskStatus[] = ['To Do', 'In Progress', 'Review', 'Done'];
      return statuses.map(s => ({
        id: s,
        title: s,
        tasks: filteredAndSortedTasks.filter(t => t.status === s)
      }));
    } else {
      // Group by project
      const cols = projects.map(p => ({
        id: p.id,
        title: p.name,
        tasks: filteredAndSortedTasks.filter(t => t.projectId === p.id)
      })).filter(col => col.tasks.length > 0); // Hide empty project columns
      
      const independent = filteredAndSortedTasks.filter(t => !t.projectId);
      if (independent.length > 0 || cols.length === 0) {
        cols.push({
          id: 'none',
          title: 'Independent Tasks',
          tasks: independent
        });
      }
      return cols;
    }
  }, [filteredAndSortedTasks, groupBy, projects]);

  return (
    <div className="h-full flex flex-col max-w-full overflow-hidden">
      <div className="sm:flex sm:items-center sm:justify-between mb-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Tasks</h1>
          <p className="mt-1 text-sm text-gray-500">Track, filter, and organize your work.</p>
        </div>
        <div className="mt-4 sm:mt-0 flex items-center space-x-3">
          <div className="flex bg-gray-100 p-1 rounded-lg">
            <button
              onClick={() => setViewMode('kanban')}
              className={`p-1.5 rounded-md transition-colors ${viewMode === 'kanban' ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500 hover:text-gray-700'}`}
              title="Kanban View"
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-1.5 rounded-md transition-colors ${viewMode === 'list' ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500 hover:text-gray-700'}`}
              title="List View"
            >
              <List className="h-4 w-4" />
            </button>
          </div>
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center rounded-md bg-gray-900 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-gray-800"
          >
            <Plus className="-ml-0.5 mr-1.5 h-5 w-5" aria-hidden="true" />
            New Task
          </button>
        </div>
      </div>

      {/* Toolbar Controls */}
      <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm mb-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 shrink-0">
        <div>
          <label className="block text-xs font-medium text-gray-500 mb-1">Filter by Project</label>
          <select value={filterProject} onChange={e => setFilterProject(e.target.value)} className="block w-full rounded-md border border-gray-200 shadow-sm focus:border-gray-900 focus:ring-gray-900 sm:text-sm px-3 py-2 outline-none">
            <option value="all">All Projects</option>
            <option value="none">Independent Tasks</option>
                  {projects.filter(p => !p.isArchived || p.id === filterProject).map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-500 mb-1">Filter by Due Date</label>
          <select value={filterDate} onChange={e => setFilterDate(e.target.value)} className="block w-full rounded-md border border-gray-200 shadow-sm focus:border-gray-900 focus:ring-gray-900 sm:text-sm px-3 py-2 outline-none">
            <option value="all">All Time</option>
            <option value="today">Today</option>
            <option value="week">This Week</option>
            <option value="month">This Month</option>
            <option value="year">This Year</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-500 mb-1">Group By</label>
          <select value={groupBy} onChange={e => setGroupBy(e.target.value as 'none'|'status'|'project')} className="block w-full rounded-md border border-gray-200 shadow-sm focus:border-gray-900 focus:ring-gray-900 sm:text-sm px-3 py-2 outline-none">
            <option value="none">None</option>
            <option value="status">Status</option>
            <option value="project">Project</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-500 mb-1">Sort By</label>
          <div className="flex shadow-sm rounded-md">
            <select value={sortBy} onChange={e => setSortBy(e.target.value as any)} className="block w-full rounded-l-md border border-gray-200 focus:border-gray-900 focus:ring-gray-900 sm:text-sm px-3 py-2 outline-none">
              <option value="dueDate">Due Date</option>
              <option value="priority">Priority</option>
              <option value="title">Title</option>
            </select>
            <button onClick={() => setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc')} className="-ml-px relative inline-flex items-center px-3 py-2 border border-gray-200 rounded-r-md bg-gray-50 text-gray-500 hover:bg-gray-100 transition-colors" title="Toggle Sort Order">
              <ArrowUpDown className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {viewMode === 'list' ? (
        <div className="flex-1 overflow-auto pb-4">
          <div className="bg-white shadow-sm border border-gray-100 rounded-xl overflow-hidden min-w-full inline-block align-middle">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th scope="col" className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6">Title</th>
                  <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Project</th>
                  <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Status</th>
                  <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Priority</th>
                  <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Due Date</th>
                  <th scope="col" className="relative py-3.5 pl-3 pr-4 sm:pr-6"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              {groupedColumns.map(group => (
                <React.Fragment key={group.id}>
                  {groupBy !== 'none' && (
                    <tbody className="bg-gray-100">
                      <tr>
                        <td colSpan={6} className="px-6 py-3 border-y border-gray-200 shadow-sm bg-gray-100">
                          <div className="flex items-center">
                            {groupBy === 'project' && <Folder className="w-4 h-4 mr-2 text-gray-500" />}
                            {groupBy === 'status' && <CircleDot className="w-4 h-4 mr-2 text-gray-500" />}
                            <span className="text-sm font-bold text-gray-900 uppercase tracking-wider">{group.title}</span>
                            <span className="ml-3 bg-white text-gray-600 border border-gray-200 py-0.5 px-2.5 rounded-full text-xs font-medium shadow-sm">
                              {group.tasks.length} {group.tasks.length === 1 ? 'Task' : 'Tasks'}
                            </span>
                          </div>
                        </td>
                      </tr>
                    </tbody>
                  )}
                  <tbody className="divide-y divide-gray-200 bg-white">
                    {group.tasks.map(task => (
                      <tr key={task.id} className="hover:bg-gray-50 transition-colors group">
                        <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900 sm:pl-6">{task.title}</td>
                        <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{getProjectName(task.projectId)}</td>
                        <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                          <select
                            value={task.status}
                            onChange={(e) => handleStatusChange(task.id, e.target.value as TaskStatus)}
                            className={`text-xs font-semibold rounded-full border-transparent focus:ring-2 focus:ring-gray-900 py-1 pl-3 pr-8 cursor-pointer transition-colors ${getTaskStatusColor(task.status)}`}
                          >
                            <option value="To Do">To Do</option>
                            <option value="In Progress">In Progress</option>
                            <option value="Review">Review</option>
                            <option value="Done">Done</option>
                          </select>
                        </td>
                        <td className="whitespace-nowrap px-3 py-4 text-sm">
                          <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium uppercase tracking-wider ${
                            task.priority === 'High' ? 'bg-red-50 text-red-700' :
                            task.priority === 'Medium' ? 'bg-amber-50 text-amber-700' :
                            'bg-blue-50 text-blue-700'
                          }`}>
                            {task.priority}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{formatDate(task.dueDate)}</td>
                        <td className="relative whitespace-nowrap py-4 pl-3 pr-4 text-right text-sm font-medium sm:pr-6">
                          <div className="flex items-center justify-end space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button onClick={() => openEditModal(task)} className="p-1 text-gray-400 hover:text-blue-600 rounded-md hover:bg-blue-50 transition-colors"><Edit2 className="h-4 w-4" /></button>
                            <button onClick={() => handleDelete(task.id)} className="p-1 text-gray-400 hover:text-red-600 rounded-md hover:bg-red-50 transition-colors"><Trash2 className="h-4 w-4" /></button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {group.tasks.length === 0 && (
                      <tr>
                        <td colSpan={6} className="py-4 text-center text-sm text-gray-500">No tasks in this group.</td>
                      </tr>
                    )}
                  </tbody>
                </React.Fragment>
              ))}
            </table>
          </div>
        </div>
      ) : (
        <div className="flex-1 overflow-x-auto pb-4">
          <div className="inline-flex h-full items-start space-x-6 min-w-full">
            {groupedColumns.map(column => (
              <div key={column.id} className="w-80 flex-shrink-0 flex flex-col bg-gray-50/50 rounded-xl rounded-t-none border border-gray-200">
                <div className="p-4 border-b border-gray-200 bg-gray-50 rounded-t-xl flex justify-between items-center">
                  <div className="flex items-center space-x-2">
                    {groupBy === 'project' && <Folder className="w-4 h-4 text-gray-500" />}
                    {groupBy === 'status' && <CircleDot className="w-4 h-4 text-gray-500" />}
                    <h3 className="font-semibold text-gray-900 truncate max-w-[160px]" title={column.title}>{column.title}</h3>
                  </div>
                  <span className="bg-white text-gray-600 px-2 py-0.5 rounded-full text-xs font-medium border border-gray-200 shadow-sm shrink-0">
                    {column.tasks.length}
                  </span>
                </div>
                <div className="p-3 flex-1 overflow-y-auto space-y-3 min-h-[500px]">
                  {column.tasks.map(task => (
                    <div key={task.id} className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 hover:border-gray-300 transition-colors group">
                      <div className="flex justify-between items-start mb-3">
                        <span className={`text-[10px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded-full ${
                          task.priority === 'High' ? 'bg-red-50 text-red-700' :
                          task.priority === 'Medium' ? 'bg-amber-50 text-amber-700' :
                          'bg-blue-50 text-blue-700'
                        }`}>
                          {task.priority}
                        </span>
                        <div className="flex space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button onClick={() => openEditModal(task)} className="p-1 text-gray-400 hover:text-blue-600 rounded-md hover:bg-blue-50 transition-colors"><Edit2 className="h-3.5 w-3.5" /></button>
                          <button onClick={() => handleDelete(task.id)} className="p-1 text-gray-400 hover:text-red-600 rounded-md hover:bg-red-50 transition-colors"><Trash2 className="h-3.5 w-3.5" /></button>
                        </div>
                      </div>
                      <h4 className="font-medium text-gray-900 text-sm mb-2">{task.title}</h4>
                      
                      <div className="flex justify-between items-end mt-4">
                        <div className="flex flex-col space-y-1">
                          {groupBy === 'status' && (
                            <span className="text-xs text-gray-500 truncate max-w-[120px]" title={getProjectName(task.projectId)}>{getProjectName(task.projectId)}</span>
                          )}
                          {task.dueDate && (
                            <span className="text-xs text-gray-500">Due {formatDate(task.dueDate)}</span>
                          )}
                        </div>
                        <select 
                          value={task.status}
                          onChange={(e) => handleStatusChange(task.id, e.target.value as TaskStatus)}
                          className={`text-[10px] uppercase tracking-wider font-semibold border-none rounded-full cursor-pointer focus:ring-0 px-2 py-0.5 transition-colors ${getTaskStatusColor(task.status)}`}
                        >
                          <option value="To Do">To Do</option>
                          <option value="In Progress">In Progress</option>
                          <option value="Review">Review</option>
                          <option value="Done">Done</option>
                        </select>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      
      <TaskModal isOpen={isModalOpen} onClose={closeEditModal} taskToEdit={editingTask} />
    </div>
  );
}
