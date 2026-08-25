import React from 'react';
import { useAppContext } from '../context/AppContext';
import { formatCurrency, getTaskStatusColor } from '../lib/utils';
import { Briefcase, CheckCircle2, IndianRupee, TrendingUp, Clock } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function Dashboard() {
  const { projects, tasks, invoices, expenses, settings } = useAppContext();

  const activeProjects = projects.filter(p => p.status === 'Active' || p.status === 'Planning').length;
  const pendingTasks = tasks.filter(t => t.status !== 'Done').length;
  
  const totalInvoiced = invoices.filter(i => i.status !== 'Draft').reduce((sum, inv) => sum + inv.total, 0);
  const totalPaid = invoices.filter(i => i.status === 'Paid').reduce((sum, inv) => sum + inv.total, 0);
  const totalExpenses = expenses.reduce((sum, exp) => sum + exp.amount, 0);
  const netIncome = totalPaid - totalExpenses;

  // Simple chart data preparation (Income vs Expense for last 6 months - mock for now since dates can vary)
  const chartData = [
    { name: 'Jan', Income: 4000, Expense: 2400 },
    { name: 'Feb', Income: 3000, Expense: 1398 },
    { name: 'Mar', Income: 2000, Expense: 9800 },
    { name: 'Apr', Income: 2780, Expense: 3908 },
    { name: 'May', Income: 1890, Expense: 4800 },
    { name: 'Jun', Income: 2390, Expense: 3800 },
  ];

  const stats = [
    { name: 'Net Income', value: formatCurrency(netIncome, settings.currency), icon: IndianRupee, color: 'text-emerald-600', bg: 'bg-emerald-100' },
    { name: 'Total Invoiced', value: formatCurrency(totalInvoiced, settings.currency), icon: TrendingUp, color: 'text-blue-600', bg: 'bg-blue-100' },
    { name: 'Active Projects', value: activeProjects.toString(), icon: Briefcase, color: 'text-indigo-600', bg: 'bg-indigo-100' },
    { name: 'Pending Tasks', value: pendingTasks.toString(), icon: Clock, color: 'text-amber-600', bg: 'bg-amber-100' },
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="mt-1 text-sm text-gray-500">Overview of your freelance business performance.</p>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((item) => (
          <div key={item.name} className="relative bg-white pt-5 px-4 pb-12 sm:pt-6 sm:px-6 shadow-sm rounded-xl border border-gray-100 overflow-hidden">
            <dt>
              <div className={`absolute rounded-md p-3 ${item.bg}`}>
                <item.icon className={`h-6 w-6 ${item.color}`} aria-hidden="true" />
              </div>
              <p className="ml-16 text-sm font-medium text-gray-500 truncate">{item.name}</p>
            </dt>
            <dd className="ml-16 pb-6 flex items-baseline sm:pb-7">
              <p className="text-2xl font-semibold text-gray-900">{item.value}</p>
            </dd>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Financial Overview Chart */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-lg font-medium text-gray-900 mb-4">Financial Overview</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#6B7280', fontSize: 12 }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#6B7280', fontSize: 12 }} />
                <Tooltip 
                  cursor={{ fill: '#F3F4F6' }}
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="Income" fill="#111827" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Expense" fill="#9CA3AF" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Tasks */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex flex-col">
          <h2 className="text-lg font-medium text-gray-900 mb-4">Recent Tasks</h2>
          <div className="flex-1 overflow-y-auto">
            {tasks.length > 0 ? (
              <ul className="divide-y divide-gray-100">
                {tasks.slice(0, 5).map(task => (
                  <li key={task.id} className="py-3 flex items-center justify-between">
                    <div className="flex items-center">
                      <CheckCircle2 className={`h-5 w-5 mr-3 ${task.status === 'Done' ? 'text-emerald-500' : 'text-gray-300'}`} />
                      <p className={`text-sm font-medium ${task.status === 'Done' ? 'text-gray-500 line-through' : 'text-gray-900'}`}>
                        {task.title}
                      </p>
                    </div>
                    <span className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ring-1 ring-inset ring-gray-500/10 ${getTaskStatusColor(task.status)}`}>
                      {task.status}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-gray-500 text-center py-8">No tasks found.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
