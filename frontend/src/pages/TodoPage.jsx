import { useMemo, useState } from "react";
import useTodos from "../hooks/useTodos";
import { MAX_TODOS } from "../config";
import TodoForm from "../components/TodoForm";
import TodoList from "../components/TodoList";
import FilterBar from "../components/FilterBar";

const EMPTY_MESSAGES = {
  all: "No tasks yet. Add your first one above.",
  active: "Nothing left to do.",
  completed: "No completed tasks yet.",
};

export default function TodoPage() {
  const { todos, loading, error, addTodo, updateTodo, removeTodo } = useTodos();
  const [filter, setFilter] = useState("all");

  const counts = useMemo(() => {
    const completed = todos.filter((t) => t.completed).length;
    return { all: todos.length, active: todos.length - completed, completed };
  }, [todos]);

  const visible = useMemo(() => {
    if (filter === "active") return todos.filter((t) => !t.completed);
    if (filter === "completed") return todos.filter((t) => t.completed);
    return todos;
  }, [todos, filter]);

  const limitReached = todos.length >= MAX_TODOS;

  return (
    <>
      <div className="summary-row">
        <p className="summary">{counts.active} remaining of {counts.all}</p>
        <p className={`quota ${limitReached ? "full" : ""}`}>
          {todos.length} / {MAX_TODOS} tasks used
        </p>
      </div>

      <TodoForm onAdd={addTodo} limitReached={limitReached || loading} />

      {limitReached && (
        <p className="notice" role="status">
          You have reached the {MAX_TODOS}-task limit. Delete a task to add a new one.
        </p>
      )}

      {error && <p className="error" role="alert">{error}</p>}

      <FilterBar filter={filter} onChange={setFilter} counts={counts} />

      {loading ? (
        <p className="empty">Loading tasks…</p>
      ) : (
        <TodoList
          todos={visible}
          onUpdate={updateTodo}
          onDelete={removeTodo}
          emptyMessage={EMPTY_MESSAGES[filter]}
        />
      )}
    </>
  );
}
