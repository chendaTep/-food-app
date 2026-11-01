import { useAuth } from "../../context/AuthContext";
import Button from "../../components/Button";

export default function HomePage() {
  const { user, logout } = useAuth();

  return (
    <div className="mx-auto max-w-3xl p-8">
      <h1 className="text-3xl font-bold">
        Welcome, <span className="text-brand">{user.name}</span>
      </h1>
      <p className="mt-2 text-muted">Logged in as {user.role}</p>
      <Button className="mt-6 !w-auto px-6" onClick={logout}>
        Log out
      </Button>
    </div>
  );
}