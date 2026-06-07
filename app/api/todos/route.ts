import { NextResponse } from 'next/server';

interface Todo {
  id: number;
  text: string;
  completed: boolean;
}

// Global in-memory storage (persists during dev server lifecycle)
const globalForTodos = global as unknown as { todos: Todo[] };
if (!globalForTodos.todos) {
  globalForTodos.todos = [
    { id: 1, text: "Configure Slack alerts", completed: true },
    { id: 2, text: "Set up target app health monitoring", completed: false }
  ];
}

const todos = globalForTodos.todos;

export async function GET() {
  return NextResponse.json(todos);
}

export async function POST(request: Request) {
  try {
    const { text } = await request.json();
    if (!text || text.trim() === '') {
      return NextResponse.json({ error: "Todo text is required" }, { status: 400 });
    }
    
    const cleanText = text.trim();
    const timestamp = new Date().toISOString();

    // Trigger known exceptions based on specific input conditions
    if (cleanText.toUpperCase().includes("[DATABASE_FAIL]")) {
      const dbErr = `DbUpdateException: Cannot insert duplicate key row in object 'dbo.Todos' with unique index 'UX_Todo_Text'. The duplicate key value is (${cleanText}).`;
      console.error(`[${timestamp}] [CRITICAL_ERROR] ${dbErr}`);
      return NextResponse.json({ error: dbErr }, { status: 500 });
    }

    if (cleanText.toUpperCase().includes("[OUT_OF_MEMORY]")) {
      const oomErr = `OutOfMemoryException: Garbage collection limit exceeded. Node heap space exhausted while allocating Todo entity buffer.`;
      console.error(`[${timestamp}] [CRITICAL_ERROR] ${oomErr}`);
      return NextResponse.json({ error: oomErr }, { status: 500 });
    }

    if (cleanText.toUpperCase().includes("[ACCESS_DENIED]")) {
      const authErr = `UnauthorizedAccessException: Access denied. Current Security Principal does not possess 'Todo.Create' permission claims.`;
      console.error(`[${timestamp}] [CRITICAL_ERROR] ${authErr}`);
      return NextResponse.json({ error: authErr }, { status: 403 });
    }

    const newTodo: Todo = {
      id: Date.now(),
      text: cleanText,
      completed: false
    };
    todos.push(newTodo);
    console.log(`[INFO] Added todo: "${newTodo.text}" (ID: ${newTodo.id})`);
    return NextResponse.json(newTodo, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const idParam = searchParams.get('id');
    if (!idParam) {
      return NextResponse.json({ error: "Todo ID is required" }, { status: 400 });
    }
    const id = parseInt(idParam);
    const index = todos.findIndex(t => t.id === id);
    if (index !== -1) {
      const deleted = todos.splice(index, 1);
      console.log(`[INFO] Deleted todo ID: ${id}`);
      return new Response(null, { status: 204 });
    }
    return NextResponse.json({ error: "Todo not found" }, { status: 404 });
  } catch (err) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
