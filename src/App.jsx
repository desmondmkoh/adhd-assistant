import React, { useState, useEffect } from 'react';
import { Calendar, CheckCircle2, Circle, AlertCircle, Plus, Trash2, Star, Clock, ListTodo, Zap, ExternalLink, CalendarDays } from 'lucide-react';

const ADHDExecutiveAssistant = () => {
  const [tasks, setTasks] = useState([]);
  const [newTask, setNewTask] = useState('');
  const [priority, setPriority] = useState('medium');
  const [taskDate, setTaskDate] = useState('');
  const [taskTime, setTaskTime] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTasks();
  }, []);

  const loadTasks = () => {
    try {
      const stored = localStorage.getItem('adhd-tasks');
      if (stored) {
        setTasks(JSON.parse(stored));
      }
    } catch (error) {
      console.log('No existing tasks found, starting fresh');
    } finally {
      setLoading(false);
    }
  };

  const saveTasks = (updatedTasks) => {
    try {
      localStorage.setItem('adhd-tasks', JSON.stringify(updatedTasks));
      setTasks(updatedTasks);
    } catch (error) {
      console.error('Failed to save tasks:', error);
    }
  };

  const addTask = () => {
    if (!newTask.trim()) return;
    
    const task = {
      id: Date.now(),
      text: newTask,
      priority,
      completed: false,
      createdAt: new Date().toISOString(),
      reminders: 0,
      lastReminded: null,
      scheduledDate: taskDate || null,
      scheduledTime: taskTime || null,
    };
    
    saveTasks([task, ...tasks]);
    setNewTask('');
    setPriority('medium');
    setTaskDate('');
    setTaskTime('');
  };

  const toggleTask = (id) => {
    const updatedTasks = tasks.map(task =>
      task.id === id ? { ...task, completed: !task.completed } : task
    );
    saveTasks(updatedTasks);
  };

  const deleteTask = (id) => {
    saveTasks(tasks.filter(task => task.id !== id));
  };

  const incrementReminder = (id) => {
    const updatedTasks = tasks.map(task =>
      task.id === id 
        ? { ...task, reminders: task.reminders + 1, lastReminded: new Date().toISOString() }
        : task
    );
    saveTasks(updatedTasks);
  };

  const createGoogleCalendarLink = (task) => {
    const text = encodeURIComponent(task.text);
    let dates = '';
    
    if (task.scheduledDate) {
      const date = new Date(task.scheduledDate);
      if (task.scheduledTime) {
        const [hours, minutes] = task.scheduledTime.split(':');
        date.setHours(parseInt(hours), parseInt(minutes));
        const endDate = new Date(date.getTime() + 60 * 60 * 1000);
        dates = `&dates=${formatGoogleDate(date)}/${formatGoogleDate(endDate)}`;
      } else {
        dates = `&dates=${formatGoogleDateOnly(date)}/${formatGoogleDateOnly(date)}`;
      }
    }
    
    return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${text}${dates}`;
  };

  const formatGoogleDate = (date) => {
    return date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  };

  const formatGoogleDateOnly = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}${month}${day}`;
  };

  const getPriorityColor = (priority) => {
    switch(priority) {
      case 'urgent': return 'bg-red-100 border-red-400 text-red-800';
      case 'high': return 'bg-orange-100 border-orange-400 text-orange-800';
      case 'medium': return 'bg-blue-100 border-blue-400 text-blue-800';
      case 'low': return 'bg-gray-100 border-gray-400 text-gray-800';
      default: return 'bg-gray-100 border-gray-400 text-gray-800';
    }
  };

  const getPriorityIcon = (priority) => {
    if (priority === 'urgent') return <Zap className="w-4 h-4" />;
    if (priority === 'high') return <AlertCircle className="w-4 h-4" />;
    return <Star className="w-4 h-4" />;
  };

  const getTodayDate = () => {
    return new Date().toISOString().split('T')[0];
  };

  const incompleteTasks = tasks.filter(t => !t.completed);
  const completedTasks = tasks.filter(t => t.completed);
  const urgentTasks = incompleteTasks.filter(t => t.priority === 'urgent');
  const needsAttention = incompleteTasks.filter(t => t.reminders > 2);
  const todayTasks = incompleteTasks.filter(t => t.scheduledDate === getTodayDate());

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 flex items-center justify-center">
        <div className="text-xl text-gray-600">Loading your assistant...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 p-4">
      <div className="max-w-5xl mx-auto">
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-2">
                <ListTodo className="w-8 h-8 text-purple-600" />
                Your Executive Assistant
              </h1>
              <p className="text-gray-600 mt-1">Staying on track with calendar integration</p>
            </div>
            <div className="text-right">
              <div className="text-sm text-gray-500">Tasks today</div>
              <div className="text-3xl font-bold text-purple-600">{todayTasks.length}</div>
            </div>
          </div>

          <div className="grid grid-cols-4 gap-4 mt-4">
            <div className="bg-red-50 rounded-lg p-3 border-2 border-red-200">
              <div className="text-red-800 font-semibold text-sm">Urgent</div>
              <div className="text-2xl font-bold text-red-600">{urgentTasks.length}</div>
            </div>
            <div className="bg-orange-50 rounded-lg p-3 border-2 border-orange-200">
              <div className="text-orange-800 font-semibold text-sm">Needs Attention</div>
              <div className="text-2xl font-bold text-orange-600">{needsAttention.length}</div>
            </div>
            <div className="bg-green-50 rounded-lg p-3 border-2 border-green-200">
              <div className="text-green-800 font-semibold text-sm">Completed</div>
              <div className="text-2xl font-bold text-green-600">{completedTasks.length}</div>
            </div>
            <div className="bg-purple-50 rounded-lg p-3 border-2 border-purple-200">
              <div className="text-purple-800 font-semibold text-sm">Scheduled</div>
              <div className="text-2xl font-bold text-purple-600">
                {incompleteTasks.filter(t => t.scheduledDate).length}
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
            <Plus className="w-6 h-6 text-purple-600" />
            Quick Capture
          </h2>
          <div className="space-y-3">
            <div className="flex gap-3">
              <input
                type="text"
                value={newTask}
                onChange={(e) => setNewTask(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && addTask()}
                placeholder="What needs to be done?"
                className="flex-1 px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-purple-500 focus:outline-none text-lg"
              />
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-purple-500 focus:outline-none"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">🔥 Urgent</option>
              </select>
            </div>
            <div className="flex gap-3">
              <input
                type="date"
                value={taskDate}
                onChange={(e) => setTaskDate(e.target.value)}
                className="px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-purple-500 focus:outline-none"
              />
              <input
                type="time"
                value={taskTime}
                onChange={(e) => setTaskTime(e.target.value)}
                className="px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-purple-500 focus:outline-none"
              />
              <button
                onClick={addTask}
                className="flex-1 px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 font-semibold"
              >
                Add Task
              </button>
            </div>
          </div>
        </div>

        {todayTasks.length > 0 && (
          <div className="bg-gradient-to-r from-purple-50 to-blue-50 border-2 border-purple-300 rounded-2xl p-6 mb-6">
            <h2 className="text-xl font-bold text-purple-900 mb-4 flex items-center gap-2">
              <CalendarDays className="w-6 h-6" />
              Today Schedule
            </h2>
            <div className="space-y-3">
              {todayTasks
                .sort((a, b) => (a.scheduledTime || '').localeCompare(b.scheduledTime || ''))
                .map(task => (
                  <div key={task.id} className="bg-white rounded-lg p-4 border-2 border-purple-200">
                    <div className="flex items-start gap-3">
                      <button
                        onClick={() => toggleTask(task.id)}
                        className="mt-1 text-purple-600 hover:text-purple-800"
                      >
                        <Circle className="w-6 h-6" />
                      </button>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          {task.scheduledTime && (
                            <span className="text-sm font-bold text-purple-700 bg-purple-100 px-2 py-1 rounded">
                              {task.scheduledTime}
                            </span>
                          )}
                          <span className={`text-xs font-semibold uppercase px-2 py-1 rounded ${getPriorityColor(task.priority)}`}>
                            {task.priority}
                          </span>
                        </div>
                        <div className="text-lg font-semibold text-gray-800">{task.text}</div>
                      </div>
                      <button
                        onClick={() => window.open(createGoogleCalendarLink(task), '_blank')}
                        className="px-3 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 font-semibold text-sm flex items-center gap-1"
                      >
                        <ExternalLink className="w-4 h-4" />
                        Add to Cal
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}

        {urgentTasks.length > 0 && (
          <div className="bg-red-50 border-2 border-red-400 rounded-2xl p-6 mb-6">
            <h2 className="text-xl font-bold text-red-800 mb-4 flex items-center gap-2">
              <Zap className="w-6 h-6" />
              URGENT - Do These First
            </h2>
            {urgentTasks.map(task => (
              <div key={task.id} className="bg-white rounded-lg p-4 mb-3 border-2 border-red-300">
                <div className="flex items-start gap-3">
                  <button
                    onClick={() => toggleTask(task.id)}
                    className="mt-1 text-red-600 hover:text-red-800"
                  >
                    <Circle className="w-6 h-6" />
                  </button>
                  <div className="flex-1">
                    <div className="text-lg font-semibold text-gray-800">{task.text}</div>
                    {task.scheduledDate && (
                      <div className="text-sm text-gray-600 mt-1">
                        {new Date(task.scheduledDate).toLocaleDateString()}
                        {task.scheduledTime && ` at ${task.scheduledTime}`}
                      </div>
                    )}
                    {task.reminders > 0 && (
                      <div className="text-sm text-red-600 mt-1">
                        Reminded {task.reminders} times
                      </div>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => window.open(createGoogleCalendarLink(task), '_blank')}
                      className="px-3 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 font-semibold text-sm flex items-center gap-1"
                    >
                      <ExternalLink className="w-4 h-4" />
                      Calendar
                    </button>
                    <button
                      onClick={() => incrementReminder(task.id)}
                      className="px-4 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 font-semibold text-sm"
                    >
                      Remind Me
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
            <Calendar className="w-6 h-6 text-purple-600" />
            Active Tasks ({incompleteTasks.filter(t => t.priority !== 'urgent' && t.scheduledDate !== getTodayDate()).length})
          </h2>
          {incompleteTasks.filter(t => t.priority !== 'urgent' && t.scheduledDate !== getTodayDate()).length === 0 ? (
            <div className="text-gray-500 text-center py-8">
              No active tasks. You are crushing it!
            </div>
          ) : (
            <div className="space-y-3">
              {incompleteTasks
                .filter(t => t.priority !== 'urgent' && t.scheduledDate !== getTodayDate())
                .sort((a, b) => {
                  const priorityOrder = { high: 0, medium: 1, low: 2 };
                  return priorityOrder[a.priority] - priorityOrder[b.priority];
                })
                .map(task => (
                  <div
                    key={task.id}
                    className={`rounded-lg p-4 border-2 ${getPriorityColor(task.priority)}`}
                  >
                    <div className="flex items-start gap-3">
                      <button
                        onClick={() => toggleTask(task.id)}
                        className="mt-1 hover:opacity-70"
                      >
                        <Circle className="w-6 h-6" />
                      </button>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          {getPriorityIcon(task.priority)}
                          <span className="text-xs font-semibold uppercase">{task.priority}</span>
                        </div>
                        <div className="text-lg font-semibold">{task.text}</div>
                        {task.scheduledDate && (
                          <div className="text-sm mt-1 flex items-center gap-1">
                            <CalendarDays className="w-4 h-4" />
                            {new Date(task.scheduledDate).toLocaleDateString()}
                            {task.scheduledTime && ` at ${task.scheduledTime}`}
                          </div>
                        )}
                        {task.reminders > 0 && (
                          <div className="text-sm mt-1 flex items-center gap-1">
                            <Clock className="w-4 h-4" />
                            Reminded {task.reminders} times
                          </div>
                        )}
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => window.open(createGoogleCalendarLink(task), '_blank')}
                          className="px-3 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 font-semibold text-sm flex items-center gap-1"
                        >
                          <ExternalLink className="w-4 h-4" />
                          Cal
                        </button>
                        <button
                          onClick={() => incrementReminder(task.id)}
                          className="px-3 py-2 bg-white bg-opacity-50 rounded-lg hover:bg-opacity-100 font-semibold text-sm"
                        >
                          Remind
                        </button>
                        <button
                          onClick={() => deleteTask(task.id)}
                          className="p-2 bg-white bg-opacity-50 rounded-lg hover:bg-opacity-100 text-red-600"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          )}
        </div>

        {completedTasks.length > 0 && (
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
              <CheckCircle2 className="w-6 h-6 text-green-600" />
              Completed Today ({completedTasks.length})
            </h2>
            <div className="space-y-2">
              {completedTasks.map(task => (
                <div
                  key={task.id}
                  className="rounded-lg p-4 bg-green-50 border-2 border-green-200"
                >
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className="w-6 h-6 text-green-600" />
                    <div className="flex-1 line-through text-gray-600">{task.text}</div>
                    <button
                      onClick={() => deleteTask(task.id)}
                      className="p-2 hover:bg-green-100 rounded-lg text-gray-500"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ADHDExecutiveAssistant;