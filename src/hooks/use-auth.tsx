"use client"
import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { User as FirebaseUser, onAuthStateChanged, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, updateProfile } from 'firebase/auth';
import { auth, db } from '@/lib/firebase';
import { doc, setDoc, getDoc } from 'firebase/firestore';

interface UserData {
    uid: string;
    displayName: string;
    email: string;
    academicYear: string;
    earnedBadges: string[];
    isAdmin?: boolean;
}

interface UserContextType {
    user: FirebaseUser | null;
    loading: boolean;
    userData: UserData | null;
    login: (email: string, pass: string) => Promise<any>;
    register: (email: string, pass: string, name: string, academicYear: string) => Promise<any>;
    logout: () => Promise<any>;
}

const AuthContext = createContext<UserContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
    const [user, setUser] = useState<FirebaseUser | null>(null);
    const [userData, setUserData] = useState<UserData | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (user) => {
            setLoading(true);
            if (user) {
                const userDoc = await getDoc(doc(db, "users", user.uid));
                if (userDoc.exists()) {
                    setUserData(userDoc.data() as UserData);
                }
                setUser(user);
            } else {
                setUser(null);
                setUserData(null);
            }
            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    const login = (email: string, pass: string) => {
        setLoading(true);
        return signInWithEmailAndPassword(auth, email, pass).finally(() => setLoading(false));
    };

    const register = async (email: string, pass: string, name: string, academicYear: string) => {
        setLoading(true);
        try {
            const userCredential = await createUserWithEmailAndPassword(auth, email, pass);
            await updateProfile(userCredential.user, { displayName: name });

            const userDocData: UserData = {
                uid: userCredential.user.uid,
                displayName: name,
                email,
                academicYear,
                earnedBadges: [],
                isAdmin: false // Default to not an admin
            };
            await setDoc(doc(db, "users", userCredential.user.uid), userDocData);
            
            // We don't need to call setUser and setUserData here
            // The onAuthStateChanged listener will handle it automatically
            
            return userCredential;
        } finally {
            setLoading(false);
        }
    };

    const logout = () => {
        return signOut(auth);
    };

    return (
        <AuthContext.Provider value={{ user, userData, loading, login, register, logout }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
