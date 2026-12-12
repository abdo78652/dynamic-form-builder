import { useEffect, useState } from 'react';
import { usersApi } from '../../api/users';
import { useAuth } from '../../auth/AuthContext';
import type { PublicUser } from '../../types';
import { UserFormDialog } from './UserFormDialog';
import { Pencil, Trash2 } from 'lucide-react';

export function UsersPage() {
    const { user: currentUser } = useAuth();
    const [users, setUsers] = useState<PublicUser[]>([]);
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [reloadKey, setReloadKey] = useState(0);

    const [dialogOpen, setDialogOpen] = useState(false);
    const [editing, setEditing] = useState<PublicUser | null>(null);

    useEffect(() => {
        let cancelled = false;
        const timer = setTimeout(() => {
            setLoading(true);
            usersApi
                .list(search.trim())
                .then((data) => {
                    if (!cancelled) {
                        setUsers(data);
                        setError('');
                    }
                })
                .catch((err) => {
                    if (!cancelled) setError(err instanceof Error ? err.message : 'Could not load users');
                })
                .finally(() => {
                    if (!cancelled) setLoading(false);
                });
        }, 300);

        return () => {
            cancelled = true;
            clearTimeout(timer);
        };
    }, [search, reloadKey]);

    const refresh = () => setReloadKey((key) => key + 1);

    function openAdd() {
        setEditing(null);
        setDialogOpen(true);
    }

    function openEdit(user: PublicUser) {
        setEditing(user);
        setDialogOpen(true);
    }

    async function handleDelete(user: PublicUser) {
        if (!window.confirm(`Delete ${user.name}? `)) return;
        try {
            await usersApi.remove(user.id);
            refresh();
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Could not delete the user');
        }
    }
    function onSaved() {
        setDialogOpen(false);
        refresh();
    }

    return (
        <section>
            <div className="page-header page-header--with-action">
                <div>
                    <h1>Users</h1>
                    <p>Manage who can sign in and what they can do.</p>
                </div>
                <button className="btn btn--primary" onClick={openAdd}>
                    Add user
                </button>
            </div>

            <div className="card">
                <div className="toolbar">
                    <div className="field toolbar__search">
                        <label htmlFor="user-search">Search</label>
                        <input
                            id="user-search"
                            type="search"
                            placeholder="Name, email or ITS ID"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                </div>

                {error && <p className="error-text" role="alert">{error}</p>}

                {loading ? (
                    <p className="muted">Loading…</p>
                ) : users.length === 0 ? (
                    <p className="notice">No users found.</p>
                ) : (
                    <div className="table-wrap">
                        <table className="table">
                            <thead>
                                <tr>
                                    <th scope="col">Name</th>
                                    <th scope="col">Email</th>
                                    <th scope="col">ITS ID</th>
                                    <th scope="col">Role</th>
                                    <th scope="col">Status</th>
                                    <th scope="col"><span className="visually-hidden">Actions</span></th>
                                </tr>
                            </thead>
                            <tbody>
                                {users.map((u) => (
                                    <tr key={u.id}>
                                        <td>{u.name}</td>
                                        <td>{u.email}</td>
                                        <td>{u.itsId}</td>
                                        <td><span className="badge">{u.role}</span></td>
                                        <td>
                                            <span className={u.active ? 'badge badge--success' : 'badge'}>
                                                {u.active ? 'Active' : 'Inactive'}
                                            </span>
                                        </td>
                                        <td>
                                            <div className="table__actions">
                                                <button
                                                    className="icon-btn"
                                                    aria-label={`Edit ${u.name}`}
                                                    title="Edit"
                                                    onClick={() => openEdit(u)}
                                                >
                                                    <Pencil size={18} aria-hidden="true" />
                                                </button>
                                                {u.id !== currentUser?.id && (
                                                    <button
                                                        className="icon-btn icon-btn--danger"
                                                        aria-label={`Delete ${u.name}`}
                                                        title="Delete"
                                                        onClick={() => handleDelete(u)}
                                                    >
                                                        <Trash2 size={18} aria-hidden="true" />
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {dialogOpen && (
                <UserFormDialog
                    user={editing}
                    onClose={() => setDialogOpen(false)}
                    onSaved={() => { onSaved() }}
                />
            )}
        </section>
    );
}