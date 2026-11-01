import { useAuth } from "../../context/AuthContext";

export default function HomePage() {
  const { user } = useAuth();

  return (
    <div>
      <h1 className="text-3xl font-bold">
        Welcome, <span className="text-brand">{user.name}</span>
      </h1>
      <p className="mt-2 text-muted">What are you craving today?</p>
    </div>
  );
}