import { useState } from "react";

export default function TodoForm({ onAdd, limitReached = false }) {
  const [title, setTitle] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed || limitReached || submitting) return;
    setSubmitting(true);
    try {
      if (await onAdd(trimmed)) setTitle("");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="todo-form" onSubmit={handleSubmit}>
      <input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder={limitReached ? "Task limit reached" : "What needs doing?"}
        maxLength={200}
        disabled={limitReached || submitting}
        aria-label="New task"
      />
      <button type="submit" disabled={limitReached || submitting || !title.trim()}>
        Add task
      </button>
    </form>
  );
}
