import { useAuth } from "./context/AuthContext";
import ServerStatus from "./components/ServerStatus";
import AuthPage from "./pages/AuthPage";
import TodoPage from "./pages/TodoPage";

export default function App() {
  const { user, checking, logout } = useAuth();

  return (
    <main className="app">
      <div className="topbar">
        <ServerStatus />
        {user && (
          <div className="user">
            <span>{user.name}</span>
            <button className="ghost" onClick={logout}>Log out</button>
          </div>
        )}
      </div>

      <header>
        <h1>Tasks</h1>
      </header>

      {checking ? (
        <p className="empty">Restoring your session…</p>
      ) : user ? (
        <TodoPage />
      ) : (
        <AuthPage />
      )}
    </main>
  );
}
