
/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useState } from 'react';

const AuthContext = createContext();

const DEMO_USERS = [
    {
        id: 1,
        name: 'Student User',
        email: 'student@campus.edu',
        password: 'student123',
        role: 'student',
    },
    {
        id: 2,
        name: 'Student__1',
        email: 'student1@campus.edu',
        password: 'student1235',
        role: 'student',
    },
    {
        id: 3,
        name: 'Security Staff',
        email: 'security@campus.edu',
        password: 'security123',
        role: 'security',
    },
];

export function AuthProvider({ children }) {
    const [user, setUser] = useState(() => {
        try {
            return JSON.parse(localStorage.getItem('safecampus_user')) || null;
        } catch {
            return null;
        }
    });

    const login = (email, password) => {
        const account = DEMO_USERS.find(
            (item) =>
                item.email === email.trim().toLowerCase() &&
                item.password === password
        );

        if (!account) {
            return {
                success: false,
                message: 'Invalid email or password.',
            };
        }

        const loggedInUser = {
            id: account.id,
            name: account.name,
            email: account.email,
            role: account.role,
        };

        localStorage.setItem(
            'safecampus_user',
            JSON.stringify(loggedInUser)
        );

        setUser(loggedInUser);

        return { success: true };
    };

    const logout = () => {
        localStorage.removeItem('safecampus_user');
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}
