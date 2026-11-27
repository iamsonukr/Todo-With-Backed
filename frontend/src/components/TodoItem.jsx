import { useRef, useState } from "react";

const formatDateTime = (iso) =>
  new Date(iso).toLocaleString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });

export default function TodoItem({ todo, onUpdate, onDelete }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(todo.title);
  const saving = useRef(false);

  const saveEdit = async () => {
    if (saving.current) return;
    saving.current = true;
    const trimmed = draft.trim();
    try {
      if (trimmed && trimmed !== todo.title) {
        if (!(await onUpdate(todo._id, { title: trimmed }))) return;
      } else {
        setDraft(todo.title);
      }
      setEditing(false);
    } finally {
      saving.current = false;
    }
  };

  return (
    <li className={`todo-item ${todo.completed ? "done" : ""}`}>
      <input
        type="checkbox"
        checked={todo.completed}
        onChange={() => onUpdate(todo._id, { completed: !todo.completed })}
        aria-label={`Mark "${todo.title}" as ${todo.completed ? "active" : "done"}`}
      />

      <div className="content">
        {editing ? (
          <input
            className="edit-input"
            value={draft}
            autoFocus
            maxLength={200}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={saveEdit}
            onKeyDown={(e) => {
              if (e.key === "Enter") saveEdit();
              if (e.key === "Escape") {
                setDraft(todo.title);
                setEditing(false);
              }
            }}
          />
        ) : (
          <span className="title" onDoubleClick={() => setEditing(true)}>
            {todo.title}
          </span>
        )}
        <time className="created" dateTime={todo.createdAt}>
          Created {formatDateTime(todo.createdAt)}
        </time>
      </div>

      <div className="actions">
        {!editing && (
          <button className="ghost" onClick={() => setEditing(true)}>
            Edit
          </button>
        )}
        <button className="ghost danger" onClick={() => onDelete(todo._id)}>
          Delete
        </button>
      </div>
    </li>
  );
}
