import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { authApi } from "../api/auth";
import { session } from "../api/client";
import type { PublicUser } from "../types";


interface AuthContextValue {
    user: PublicUser | null;
    loading: boolean;
    login: (email: string, password: string) => Promise<void>;
    logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<PublicUser | null>(null);
    const [loading, setLoading] = useState(() => session.get() !== null);

    useEffect(() => {
        if (!session.get()) return;
        authApi
            .me()
            .then(setUser)
            .catch(() => session.clear())
            .finally(() => setLoading(false));
    }, []);

    async function login(email: string, password: string) {
        const loggedIn = await authApi.login(email, password);
        session.set(loggedIn.id);
        setUser(loggedIn);
    }

    function logout() {
        session.clear();
        setUser(null);
    }

    const contextValue: AuthContextValue = {
        user,
        loading,
        login,
        logout,
    };

    return (
        <AuthContext.Provider value={contextValue}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const ctx = useContext(AuthContext);
    if (!ctx) {
        throw new Error('useAuth must be used inside AuthProvider');
    }
    return ctx;
}