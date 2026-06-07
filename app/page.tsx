"use client";

import { useEffect, useState } from 'react';

interface Todo {
  id: number;
  text: string;
  completed: boolean;
}

export default function Home() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [todoText, setTodoText] = useState('');
  const [errorLog, setErrorLog] = useState<{ text: string; time: string } | null>(null);
  const [isTriggering, setIsTriggering] = useState(false);

  async function loadTodos() {
    try {
      const res = await fetch('/api/todos');
      if (res.ok) {
        const data = await res.json();
        setTodos(data);
      }
    } catch (err) {
      console.error("Failed to load todos", err);
    }
  }

  useEffect(() => {
    loadTodos();
  }, []);

  const handleAddTodo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!todoText.trim()) return;

    setErrorLog(null);
    try {
      const res = await fetch('/api/todos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: todoText })
      });
      if (res.ok) {
        setTodoText('');
        loadTodos();
      } else {
        const data = await res.json();
        setErrorLog({
          text: data.error || "Failed to add todo.",
          time: new Date().toISOString()
        });
      }
    } catch (err) {
      console.error("Failed to add todo", err);
      setErrorLog({
        text: "Network error when attempting to add todo.",
        time: new Date().toISOString()
      });
    }
  };

  const handleDeleteTodo = async (id: number) => {
    try {
      const res = await fetch(`/api/todos?id=${id}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        loadTodos();
      }
    } catch (err) {
      console.error("Failed to delete todo", err);
    }
  };

  const handleTriggerError = async () => {
    setIsTriggering(true);
    setErrorLog(null);
    try {
      const res = await fetch('/api/error', { method: 'POST' });
      // We expect a 500 error, so we parse response even if !res.ok
      const data = await res.json();
      setErrorLog({
        text: data.loggedError,
        time: data.timestamp
      });
    } catch (err) {
      setErrorLog({
        text: "Connection refused by target application.",
        time: new Date().toISOString()
      });
    } finally {
      setIsTriggering(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#09090b] text-[#f4f4f5] flex items-center justify-center p-6">
      <div className="w-full max-w-lg space-y-6">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-3xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-cyan-400">
            Todo Production App
          </h1>
          <p className="text-zinc-400 text-xs mt-2">
            Target application sandbox running live on Next.js.
          </p>
        </div>

        {/* Todo Card */}
        <div className="bg-[#121217]/60 border border-white/10 rounded-2xl p-6 backdrop-blur-md shadow-2xl space-y-4">
          <form onSubmit={handleAddTodo} className="flex gap-2">
            <input
              type="text"
              value={todoText}
              onChange={(e) => setTodoText(e.target.value)}
              placeholder="Add a new task..."
              className="flex-1 bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-sm text-[#f4f4f5] focus:outline-none focus:border-purple-500 transition-colors"
              required
            />
            <button
              type="submit"
              className="px-4 py-2.5 bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-600 hover:to-indigo-700 text-white text-sm font-semibold rounded-lg shadow-md transition-all active:scale-[0.98]"
            >
              Add Task
            </button>
          </form>

          <p className="text-[10px] text-zinc-500 mt-1">
            💡 Exception Keywords: Type <strong>[DATABASE_FAIL]</strong>, <strong>[OUT_OF_MEMORY]</strong>, or <strong>[ACCESS_DENIED]</strong> to trigger server exceptions on task creation.
          </p>

          <ul className="space-y-2">
            {todos.map((todo) => (
              <li
                key={todo.id}
                className={`flex justify-between items-center bg-white/[0.02] border border-white/5 rounded-lg px-4 py-3 text-sm transition-opacity ${
                  todo.completed ? "opacity-60" : ""
                }`}
              >
                <span className={todo.completed ? "line-through text-zinc-500" : "text-zinc-200"}>
                  {todo.text}
                </span>
                <button
                  onClick={() => handleDeleteTodo(todo.id)}
                  className="text-zinc-500 hover:text-red-400 hover:bg-red-500/10 px-2 py-1 rounded transition-colors"
                >
                  ✕
                </button>
              </li>
            ))}
            {todos.length === 0 && (
              <div className="text-center text-xs text-zinc-500 py-4">No tasks found.</div>
            )}
          </ul>
        </div>

        {/* Chaos Engineering Card */}
        <div className="bg-[#121217]/60 border border-white/10 rounded-2xl p-6 backdrop-blur-md shadow-2xl space-y-4">
          <div>
            <h3 className="text-sm font-bold text-zinc-200">Chaos Engineering</h3>
            <p className="text-[11px] text-zinc-500 mt-1">
              Simulate a live production failure by printing an application error stack trace to the server logs.
            </p>
          </div>

          <button
            onClick={handleTriggerError}
            disabled={isTriggering}
            className="w-full py-3 bg-gradient-to-r from-red-500 to-rose-600 hover:from-red-600 hover:to-rose-700 disabled:opacity-50 text-white text-xs font-bold rounded-lg shadow-lg shadow-red-500/20 active:scale-[0.99] transition-all"
          >
            {isTriggering ? "Triggering..." : "Create Error"}
          </button>

          {errorLog && (
            <div className="bg-black/40 border border-red-500/20 rounded-lg p-4 font-mono text-[10px] text-red-300 space-y-1.5 animate-fadeIn">
              <div className="font-semibold text-[11px] text-red-400">
                [STDOUT/STDERR LOGGED]:
              </div>
              <div className="whitespace-pre-wrap break-all">
                [{errorLog.time}] [CRITICAL_ERROR] {errorLog.text}
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
