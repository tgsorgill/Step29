"use client";

import { useState, useEffect, useMemo } from "react";
import {
  Check,
  Plus,
  Edit2,
  Trash2,
  Calendar,
  Tag,
  ChevronUp,
  ChevronDown,
  Star,
  Target,
  TrendingUp,
  MoreVertical,
  Clock,
  Filter,
  BarChart3,
} from "lucide-react";

type Task = {
  id: string;
  text: string;
  done: boolean;
  note?: string;
  deadline?: string;
  priority: "low" | "medium" | "high";
  category: string;
  createdAt: Date;
  completedAt?: Date;
  estimatedTime?: number; // in hours
  recurring?: "daily" | "weekly" | "monthly" | "none";
  tags: string[];
};

type Category = {
  id: string;
  name: string;
  color: string;
  emoji: string;
};

type FilterType = "all" | "active" | "completed" | "overdue" | "today";

export default function Home() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [categories, setCategories] = useState<Category[]>([
    { id: "1", name: "Academic", color: "bg-blue-100", emoji: "📚" },
    { id: "2", name: "Extracurricular", color: "bg-green-100", emoji: "⚽" },
    { id: "3", name: "Personal", color: "bg-purple-100", emoji: "🌟" },
    { id: "4", name: "Career Prep", color: "bg-orange-100", emoji: "💼" },
    { id: "5", name: "Health", color: "bg-red-100", emoji: "🏃" },
  ]);

  const [newTask, setNewTask] = useState({
    text: "",
    note: "",
    deadline: "",
    priority: "medium" as Task["priority"],
    category: "Academic",
    estimatedTime: 1,
    tags: [] as string[],
  });

  const [tagInput, setTagInput] = useState("");
  const [filter, setFilter] = useState<FilterType>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<"priority" | "deadline" | "created">(
    "deadline",
  );
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [editTaskData, setEditTaskData] = useState<Partial<Task>>({});
  const [stats, setStats] = useState({
    total: 0,
    completed: 0,
    overdue: 0,
    highPriority: 0,
    totalHours: 0,
  });

  // Load from localStorage
  useEffect(() => {
    const savedTasks = localStorage.getItem("step29-tasks");
    const savedCategories = localStorage.getItem("step29-categories");
    if (savedTasks) setTasks(JSON.parse(savedTasks));
    if (savedCategories) setCategories(JSON.parse(savedCategories));
  }, []);

  // Save to localStorage
  useEffect(() => {
    localStorage.setItem("step29-tasks", JSON.stringify(tasks));
    localStorage.setItem("step29-categories", JSON.stringify(categories));
  }, [tasks, categories]);

  // Calculate statistics
  useEffect(() => {
    const now = new Date();
    const stats = {
      total: tasks.length,
      completed: tasks.filter((t) => t.done).length,
      overdue: tasks.filter(
        (t) => !t.done && t.deadline && new Date(t.deadline) < now,
      ).length,
      highPriority: tasks.filter((t) => t.priority === "high").length,
      totalHours: tasks.reduce((sum, t) => sum + (t.estimatedTime || 0), 0),
    };
    setStats(stats);
  }, [tasks]);

  // Add new task
  const addTask = () => {
    if (!newTask.text.trim()) return;

    const task: Task = {
      id: Date.now().toString(),
      text: newTask.text,
      done: false,
      note: newTask.note || undefined,
      deadline: newTask.deadline || undefined,
      priority: newTask.priority,
      category: newTask.category,
      createdAt: new Date(),
      estimatedTime: newTask.estimatedTime,
      tags: newTask.tags,
    };

    setTasks([task, ...tasks]);
    setNewTask({
      text: "",
      note: "",
      deadline: "",
      priority: "medium",
      category: "Academic",
      estimatedTime: 1,
      tags: [],
    });
    setTagInput("");
  };

  // Toggle task completion
  const toggleTaskDone = (id: string) => {
    setTasks(
      tasks.map((task) => {
        if (task.id === id) {
          return {
            ...task,
            done: !task.done,
            completedAt: !task.done ? new Date() : undefined,
          };
        }
        return task;
      }),
    );
  };

  // Delete task
  const deleteTask = (id: string) => {
    setTasks(tasks.filter((task) => task.id !== id));
  };

  // Start editing task
  const startEditing = (task: Task) => {
    setEditingTaskId(task.id);
    setEditTaskData({ ...task });
  };

  // Save edited task
  const saveEdit = () => {
    if (!editingTaskId) return;

    setTasks(
      tasks.map((task) =>
        task.id === editingTaskId ? { ...task, ...editTaskData } : task,
      ),
    );
    setEditingTaskId(null);
    setEditTaskData({});
  };

  // Cancel editing
  const cancelEdit = () => {
    setEditingTaskId(null);
    setEditTaskData({});
  };

  // Add tag to new task
  const addTag = () => {
    if (tagInput.trim() && !newTask.tags.includes(tagInput.trim())) {
      setNewTask({
        ...newTask,
        tags: [...newTask.tags, tagInput.trim()],
      });
      setTagInput("");
    }
  };

  // Remove tag from new task
  const removeTag = (tagToRemove: string) => {
    setNewTask({
      ...newTask,
      tags: newTask.tags.filter((tag) => tag !== tagToRemove),
    });
  };

  // Move task up/down in list
  const moveTask = (id: string, direction: "up" | "down") => {
    const index = tasks.findIndex((task) => task.id === id);
    if (
      (direction === "up" && index === 0) ||
      (direction === "down" && index === tasks.length - 1)
    )
      return;

    const newTasks = [...tasks];
    const newIndex = direction === "up" ? index - 1 : index + 1;
    [newTasks[index], newTasks[newIndex]] = [
      newTasks[newIndex],
      newTasks[index],
    ];
    setTasks(newTasks);
  };

  // Filter and sort tasks
  const filteredAndSortedTasks = useMemo(() => {
    let filtered = tasks.filter((task) => {
      if (filter === "active") return !task.done;
      if (filter === "completed") return task.done;
      if (filter === "overdue") {
        return (
          !task.done && task.deadline && new Date(task.deadline) < new Date()
        );
      }
      if (filter === "today") {
        const today = new Date().toDateString();
        return (
          task.deadline && new Date(task.deadline).toDateString() === today
        );
      }
      return true;
    });

    if (searchQuery) {
      filtered = filtered.filter(
        (task) =>
          task.text.toLowerCase().includes(searchQuery.toLowerCase()) ||
          task.note?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          task.tags.some((tag) =>
            tag.toLowerCase().includes(searchQuery.toLowerCase()),
          ),
      );
    }

    return filtered.sort((a, b) => {
      if (sortBy === "priority") {
        const priorityOrder = { high: 3, medium: 2, low: 1 };
        return priorityOrder[b.priority] - priorityOrder[a.priority];
      }
      if (sortBy === "deadline") {
        if (!a.deadline) return 1;
        if (!b.deadline) return -1;
        return new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [tasks, filter, searchQuery, sortBy]);

  // Get next important task
  const nextImportantTask = useMemo(() => {
    const activeTasks = tasks.filter((task) => !task.done);
    const highPriorityTasks = activeTasks.filter(
      (task) => task.priority === "high",
    );
    const tasksWithDeadline = activeTasks.filter((task) => task.deadline);

    return (
      highPriorityTasks[0] ||
      tasksWithDeadline.sort(
        (a, b) =>
          new Date(a.deadline!).getTime() - new Date(b.deadline!).getTime(),
      )[0] ||
      activeTasks[0]
    );
  }, [tasks]);

  // Progress percentage
  const progress = tasks.length ? (stats.completed / stats.total) * 100 : 0;

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <header className="mb-8 text-center">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Step29 - Version 1.0
          </h1>
          <p className="text-slate-600 mt-2">
            Class of 2029 • Soft-Goal Planner
          </p>

          {/* Stats Overview */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mt-6">
            <div className="bg-white rounded-xl p-4 shadow-sm">
              <div className="text-2xl font-bold text-blue-600">
                {stats.total}
              </div>
              <div className="text-sm text-slate-500">Total Tasks</div>
            </div>
            <div className="bg-white rounded-xl p-4 shadow-sm">
              <div className="text-2xl font-bold text-green-600">
                {stats.completed}
              </div>
              <div className="text-sm text-slate-500">Completed</div>
            </div>
            <div className="bg-white rounded-xl p-4 shadow-sm">
              <div className="text-2xl font-bold text-red-600">
                {stats.overdue}
              </div>
              <div className="text-sm text-slate-500">Overdue</div>
            </div>
            <div className="bg-white rounded-xl p-4 shadow-sm">
              <div className="text-2xl font-bold text-amber-600">
                {stats.highPriority}
              </div>
              <div className="text-sm text-slate-500">High Priority</div>
            </div>
            <div className="bg-white rounded-xl p-4 shadow-sm">
              <div className="text-2xl font-bold text-purple-600">
                {stats.totalHours}h
              </div>
              <div className="text-sm text-slate-500">Total Hours</div>
            </div>
          </div>
        </header>

        <div className="grid md:grid-cols-3 gap-6">
          {/* Left Column - Add Task & Focus */}
          <div className="md:col-span-1 space-y-6">
            {/* Add Task Card */}
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <Plus className="w-5 h-5" />
                Add New Step
              </h2>

              <div className="space-y-4">
                <input
                  type="text"
                  placeholder="What's your next step?"
                  value={newTask.text}
                  onChange={(e) =>
                    setNewTask({ ...newTask, text: e.target.value })
                  }
                  className="w-full p-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />

                <textarea
                  placeholder="Notes (optional)"
                  value={newTask.note}
                  onChange={(e) =>
                    setNewTask({ ...newTask, note: e.target.value })
                  }
                  className="w-full p-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                  rows={3}
                />

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-slate-600 mb-1">
                      Priority
                    </label>
                    <select
                      value={newTask.priority}
                      onChange={(e) =>
                        setNewTask({
                          ...newTask,
                          priority: e.target.value as Task["priority"],
                        })
                      }
                      className="w-full p-2 border border-slate-200 rounded-lg"
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm text-slate-600 mb-1">
                      Category
                    </label>
                    <select
                      value={newTask.category}
                      onChange={(e) =>
                        setNewTask({ ...newTask, category: e.target.value })
                      }
                      className="w-full p-2 border border-slate-200 rounded-lg"
                    >
                      {categories.map((cat) => (
                        <option key={cat.id} value={cat.name}>
                          {cat.emoji} {cat.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm text-slate-600 mb-1">
                    <Calendar className="inline w-4 h-4 mr-1" />
                    Deadline
                  </label>
                  <input
                    type="date"
                    value={newTask.deadline}
                    onChange={(e) =>
                      setNewTask({ ...newTask, deadline: e.target.value })
                    }
                    className="w-full p-2 border border-slate-200 rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-sm text-slate-600 mb-1">
                    <Clock className="inline w-4 h-4 mr-1" />
                    Estimated Time (hours)
                  </label>
                  <input
                    type="number"
                    min="0.5"
                    step="0.5"
                    value={newTask.estimatedTime}
                    onChange={(e) =>
                      setNewTask({
                        ...newTask,
                        estimatedTime: parseFloat(e.target.value),
                      })
                    }
                    className="w-full p-2 border border-slate-200 rounded-lg"
                  />
                </div>

                <div>
                  <div className="flex gap-2 mb-2">
                    <input
                      type="text"
                      placeholder="Add tags..."
                      value={tagInput}
                      onChange={(e) => setTagInput(e.target.value)}
                      onKeyPress={(e) => e.key === "Enter" && addTag()}
                      className="flex-1 p-2 border border-slate-200 rounded-lg"
                    />
                    <button
                      onClick={addTag}
                      className="px-3 bg-slate-100 rounded-lg hover:bg-slate-200"
                    >
                      <Tag className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {newTask.tags.map((tag) => (
                      <span
                        key={tag}
                        className="inline-flex items-center gap-1 px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm"
                      >
                        {tag}
                        <button
                          onClick={() => removeTag(tag)}
                          className="hover:text-blue-900"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                </div>

                <button
                  onClick={addTask}
                  className="w-full py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg font-medium hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
                >
                  <Plus className="w-5 h-5" />
                  Add Step
                </button>
              </div>
            </div>

            {/* Focus Card */}
            {nextImportantTask && (
              <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl shadow-lg p-6">
                <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <Target className="w-5 h-5 text-blue-600" />
                  Current Focus
                </h2>

                <div className="space-y-4">
                  <div className="p-4 bg-white rounded-xl shadow-sm">
                    <div className="flex items-start justify-between mb-2">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium ${
                          nextImportantTask.priority === "high"
                            ? "bg-red-100 text-red-700"
                            : nextImportantTask.priority === "medium"
                              ? "bg-amber-100 text-amber-700"
                              : "bg-green-100 text-green-700"
                        }`}
                      >
                        {nextImportantTask.priority} priority
                      </span>
                      <span className="text-sm text-slate-500">
                        {nextImportantTask.estimatedTime}h
                      </span>
                    </div>

                    <h3 className="font-medium text-lg mb-2">
                      {nextImportantTask.text}
                    </h3>

                    {nextImportantTask.note && (
                      <p className="text-slate-600 text-sm mb-3">
                        {nextImportantTask.note}
                      </p>
                    )}

                    {nextImportantTask.deadline && (
                      <div className="flex items-center gap-2 text-sm text-slate-500 mb-4">
                        <Calendar className="w-4 h-4" />
                        Due:{" "}
                        {new Date(
                          nextImportantTask.deadline,
                        ).toLocaleDateString()}
                      </div>
                    )}

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => toggleTaskDone(nextImportantTask.id)}
                        className="flex-1 py-2 bg-green-500 text-white rounded-lg font-medium hover:bg-green-600 transition-colors flex items-center justify-center gap-2"
                      >
                        <Check className="w-5 h-5" />
                        Mark Complete
                      </button>

                      <button
                        onClick={() => startEditing(nextImportantTask)}
                        className="p-2 bg-slate-100 rounded-lg hover:bg-slate-200"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right Column - Task List */}
          <div className="md:col-span-2">
            <div className="bg-white rounded-2xl shadow-lg p-6">
              {/* Controls */}
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-blue-600" />
                  <h2 className="text-xl font-semibold">Your Journey</h2>
                  <div className="ml-4 w-48 bg-slate-100 rounded-full h-2">
                    <div
                      className="bg-gradient-to-r from-green-400 to-green-500 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                  <span className="text-sm text-slate-600">
                    {Math.round(progress)}%
                  </span>
                </div>

                <div className="flex flex-wrap gap-3">
                  <div className="relative">
                    <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <select
                      value={filter}
                      onChange={(e) => setFilter(e.target.value as FilterType)}
                      className="pl-10 pr-4 py-2 border border-slate-200 rounded-lg appearance-none"
                    >
                      <option value="all">All Tasks</option>
                      <option value="active">Active</option>
                      <option value="completed">Completed</option>
                      <option value="overdue">Overdue</option>
                      <option value="today">Today</option>
                    </select>
                  </div>

                  <div className="relative">
                    <BarChart3 className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <select
                      value={sortBy}
                      onChange={(e) =>
                        setSortBy(
                          e.target.value as "priority" | "deadline" | "created",
                        )
                      }
                      className="pl-10 pr-4 py-2 border border-slate-200 rounded-lg appearance-none"
                    >
                      <option value="deadline">Sort by Deadline</option>
                      <option value="priority">Sort by Priority</option>
                      <option value="created">Sort by Created</option>
                    </select>
                  </div>
                </div>
              </div>

              <input
                type="text"
                placeholder="Search tasks..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full p-3 border border-slate-200 rounded-lg mb-6 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />

              {/* Task List */}
              <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2">
                {filteredAndSortedTasks.length === 0 ? (
                  <div className="text-center py-12 text-slate-400">
                    {searchQuery
                      ? "No tasks match your search"
                      : "No tasks yet. Add your first step!"}
                  </div>
                ) : (
                  filteredAndSortedTasks.map((task) => (
                    <div
                      key={task.id}
                      className={`p-4 rounded-xl border transition-all ${
                        task.done
                          ? "bg-green-50 border-green-200"
                          : "bg-white border-slate-200 hover:shadow-md"
                      }`}
                    >
                      {editingTaskId === task.id ? (
                        <div className="space-y-3">
                          <input
                            type="text"
                            value={editTaskData.text || task.text}
                            onChange={(e) =>
                              setEditTaskData({
                                ...editTaskData,
                                text: e.target.value,
                              })
                            }
                            className="w-full p-2 border rounded"
                          />
                          <div className="flex justify-end gap-2">
                            <button
                              onClick={cancelEdit}
                              className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded"
                            >
                              Cancel
                            </button>
                            <button
                              onClick={saveEdit}
                              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                            >
                              Save
                            </button>
                          </div>
                        </div>
                      ) : (
                        <>
                          <div className="flex items-start justify-between mb-3">
                            <div className="flex items-center gap-3">
                              <button
                                onClick={() => toggleTaskDone(task.id)}
                                className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                                  task.done
                                    ? "bg-green-500 border-green-500"
                                    : "border-slate-300"
                                }`}
                              >
                                {task.done && (
                                  <Check className="w-4 h-4 text-white" />
                                )}
                              </button>

                              <div className="flex flex-col">
                                <h3
                                  className={`font-medium ${task.done ? "line-through text-slate-400" : ""}`}
                                >
                                  {task.text}
                                </h3>
                                {task.note && (
                                  <p className="text-sm text-slate-600 mt-1">
                                    {task.note}
                                  </p>
                                )}
                              </div>
                            </div>

                            <div className="flex items-center gap-2">
                              {task.priority === "high" && (
                                <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                              )}
                              <button
                                onClick={() => startEditing(task)}
                                className="p-1 hover:bg-slate-100 rounded"
                              >
                                <Edit2 className="w-4 h-4 text-slate-500" />
                              </button>
                              <button
                                onClick={() => moveTask(task.id, "up")}
                                className="p-1 hover:bg-slate-100 rounded"
                              >
                                <ChevronUp className="w-4 h-4 text-slate-500" />
                              </button>
                              <button
                                onClick={() => moveTask(task.id, "down")}
                                className="p-1 hover:bg-slate-100 rounded"
                              >
                                <ChevronDown className="w-4 h-4 text-slate-500" />
                              </button>
                              <button
                                onClick={() => deleteTask(task.id)}
                                className="p-1 hover:bg-red-50 rounded"
                              >
                                <Trash2 className="w-4 h-4 text-red-500" />
                              </button>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-4 text-sm">
                            <span
                              className={`px-3 py-1 rounded-full ${
                                task.priority === "high"
                                  ? "bg-red-100 text-red-700"
                                  : task.priority === "medium"
                                    ? "bg-amber-100 text-amber-700"
                                    : "bg-green-100 text-green-700"
                              }`}
                            >
                              {task.priority} priority
                            </span>

                            <span className="flex items-center gap-1 px-3 py-1 bg-blue-100 text-blue-700 rounded-full">
                              {
                                categories.find((c) => c.name === task.category)
                                  ?.emoji
                              }
                              {task.category}
                            </span>

                            {task.deadline && (
                              <span
                                className={`flex items-center gap-1 px-3 py-1 rounded-full ${
                                  !task.done &&
                                  new Date(task.deadline) < new Date()
                                    ? "bg-red-100 text-red-700"
                                    : "bg-slate-100 text-slate-700"
                                }`}
                              >
                                <Calendar className="w-3 h-3" />
                                {new Date(task.deadline).toLocaleDateString()}
                              </span>
                            )}

                            {task.estimatedTime && (
                              <span className="flex items-center gap-1 px-3 py-1 bg-purple-100 text-purple-700 rounded-full">
                                <Clock className="w-3 h-3" />
                                {task.estimatedTime}h
                              </span>
                            )}

                            {task.tags.map((tag) => (
                              <span
                                key={tag}
                                className="px-2 py-1 bg-slate-100 text-slate-600 rounded text-xs"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        </>
                      )}
                    </div>
                  ))
                )}
              </div>

              {/* Stats Footer */}
              {tasks.length > 0 && (
                <div className="mt-8 pt-6 border-t border-slate-200">
                  <div className="flex flex-wrap justify-between items-center text-sm text-slate-600">
                    <div>
                      <span className="font-medium">{stats.completed}</span> of{" "}
                      <span className="font-medium">{stats.total}</span> steps
                      completed
                    </div>
                    <div>
                      {stats.overdue > 0 && (
                        <span className="text-red-600 font-medium mr-4">
                          {stats.overdue} overdue
                        </span>
                      )}
                      <span className="font-medium">
                        {stats.highPriority} high priority
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
