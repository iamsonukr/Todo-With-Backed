import { useCallback, useEffect, useState } from "react";
import * as api from "../api/todoApi";

export default function useTodos() {
  const [todos, setTodos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const run = useCallback(async (action) => {
    setError("");
    try {
      return await action();
    } catch (err) {
      setError(err.message);
      return false;
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    api.fetchTodos()
      .then((items) => { if (!cancelled) setTodos(items); })
      .catch((err) => { if (!cancelled) setError(err.message); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [run]);

  const addTodo = (title) =>
    run(async () => {
      const todo = await api.createTodo(title);
      setTodos((prev) => [todo, ...prev]);
      return true;
    });

  const updateTodo = (id, updates) =>
    run(async () => {
      const updated = await api.updateTodo(id, updates);
      setTodos((prev) => prev.map((t) => (t._id === id ? updated : t)));
      return true;
    });

  const removeTodo = (id) =>
    run(async () => {
      await api.deleteTodo(id);
      setTodos((prev) => prev.filter((t) => t._id !== id));
    });

  return { todos, loading, error, addTodo, updateTodo, removeTodo };
}
