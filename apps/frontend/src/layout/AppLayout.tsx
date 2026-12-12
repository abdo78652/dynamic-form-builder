import { Link, NavLink, Outlet, useNavigate } from 'react-router';
import { useAuth } from '../auth/AuthContext';
import { MENU } from '../auth/roles';
import { ThemeToggle } from '../theme/ThemeToggle';

export function AppLayout() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    if (!user) return null;

    const items = MENU.filter((item) => item.roles.includes(user.role));

    function handleLogout() {
        logout();
        navigate('/login', { replace: true });
    }

    return (
        <div className="app">
            <header className="topbar">
                <Link to="/" className="topbar__logo">
                    <span className="topbar__brand">ITS Forms</span>
                </Link>
                <div className="topbar__user">
                    <span>
                        {user.name} <span className="badge">{user.role}</span>
                    </span>
                    <ThemeToggle />
                    <button className="btn" onClick={handleLogout}>Log out</button>
                </div>
            </header>

            <nav className="sidebar" aria-label="Main menu">
                {items.map((item) => (
                    <NavLink key={item.path} to={item.path} className="sidebar__link">
                        {item.label}
                    </NavLink>
                ))}
            </nav>

            <main className="content">
                <Outlet />
            </main>
        </div>
    );
}