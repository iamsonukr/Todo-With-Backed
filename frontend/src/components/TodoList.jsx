import TodoItem from "./TodoItem";

export default function TodoList({ todos, onUpdate, onDelete, emptyMessage }) {
  if (todos.length === 0) {
    return <p className="empty">{emptyMessage}</p>;
  }

  return (
    <ul className="todo-list">
      {todos.map((todo) => (
        <TodoItem
          key={todo._id}
          todo={todo}
          onUpdate={onUpdate}
          onDelete={onDelete}
        />
      ))}
    </ul>
  );
}
