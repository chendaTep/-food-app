import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// Teammates: add your page here. "roles" says who sees the link.
const links = [
  { to: "/", label: "Home", roles: ["customer", "owner", "admin"] },
  { to: "/menu", label: "Menu", roles: ["customer", "owner", "admin"] },
  { to: "/profile", label: "Profile", roles: ["customer", "owner", "admin"] },
  { to: "/manage-restaurants", label: "Manage Restaurants", roles: ["owner", "admin"] },
];

export default function Navbar() {
  const { user, logout } = useAuth();
  const visibleLinks = links.filter((l) => l.roles.includes(user.role));

  return (
    <header className="sticky top-0 z-10 border-b border-line bg-surface/90 backdrop-blur">
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link to="/" className="text-2xl font-extrabold tracking-tight text-brand">
          Munch
        </Link>

        <div className="flex items-center gap-1">
          {visibleLinks.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.to === "/"}
              className={({ isActive }) =>
                `rounded-lg px-3 py-2 text-sm font-medium transition ${
                  isActive ? "bg-brand/10 text-brand" : "text-muted hover:text-ink"
                }`
              }
            >
              {l.label}
            </NavLink>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden text-right sm:block">
            <p className="text-sm font-medium leading-tight">{user.name}</p>
            <p className="text-xs capitalize text-muted">{user.role}</p>
          </div>
          <button
            onClick={logout}
            className="rounded-lg border border-line px-3 py-2 text-sm font-medium text-muted transition hover:border-brand hover:text-brand"
          >
            Log out
          </button>
        </div>
      </nav>
    </header>
  );
}