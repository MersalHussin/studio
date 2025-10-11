"use client"
import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { User as FirebaseUser, onAuthStateChanged, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, updateProfile } from 'firebase/auth';
import { auth, db } from '@/lib/firebase';
import { doc, setDoc, getDoc, onSnapshot } from 'firebase/firestore';
import type { UserData } from '@/lib/types';
import { FirebaseErrorListener } from '@/components/FirebaseErrorListener';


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
        const unsubscribeAuth = onAuthStateChanged(auth, async (user) => {
            setLoading(true);
            if (user) {
                setUser(user);
                const userDocRef = doc(db, "users", user.uid);
                
                // Fetch user data once to check for admin status
                const initialDoc = await getDoc(userDocRef);
                if (initialDoc.exists()) {
                    const initialData = initialDoc.data() as UserData;
                    setUserData(initialData);

                    // Only set up a real-time listener for non-admins
                    if (!initialData.isAdmin) {
                        const unsubscribeFirestore = onSnapshot(userDocRef, (doc) => {
                            if (doc.exists()) {
                                setUserData(doc.data() as UserData);
                            }
                        }, (error) => {
                            // This is where permission errors for snapshot listeners are caught.
                            // We are not implementing the contextual error handler here yet,
                            // as the primary errors are expected from write operations in the admin panel.
                            console.error("Snapshot listener error:", error);
                        });
                        // Return cleanup function for Firestore listener
                        return () => unsubscribeFirestore();
                    }
                }
            } else {
                setUser(null);
                setUserData(null);
            }
            setLoading(false);
        });
        
        // Return cleanup function for Auth listener
        return () => unsubscribeAuth();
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
                isAdmin: false,
                isApproved: false, // Set default approval to false
            };
            await setDoc(doc(db, "users", userCredential.user.uid), userDocData);
            
            // The onAuthStateChanged listener will handle setting user and userData
            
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
            <FirebaseErrorListener />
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
