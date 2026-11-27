import { request } from "./client";

export const fetchTodos = () => request("/todos");

export const createTodo = (title) =>
  request("/todos", { method: "POST", body: JSON.stringify({ title }) });

export const updateTodo = (id, updates) =>
  request(`/todos/${id}`, { method: "PUT", body: JSON.stringify(updates) });

export const deleteTodo = (id) => request(`/todos/${id}`, { method: "DELETE" });
