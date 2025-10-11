"use client"
import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { User as FirebaseUser, onAuthStateChanged, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, updateProfile } from 'firebase/auth';
import { auth, db } from '@/lib/firebase';
import { doc, setDoc, getDoc, onSnapshot, updateDoc as firestoreUpdateDoc } from 'firebase/firestore';
import type { UserData } from '@/lib/types';
import { FirebaseErrorListener } from '@/components/FirebaseErrorListener';


interface UserContextType {
    user: FirebaseUser | null;
    loading: boolean;
    userData: UserData | null;
    login: (email: string, pass: string) => Promise<any>;
    register: (email: string, pass: string, name: string, academicYear: string) => Promise<any>;
    logout: () => Promise<any>;
    updateUserPhoto: (photoURL: string) => Promise<void>;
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
                
                const initialDoc = await getDoc(userDocRef);
                if (initialDoc.exists()) {
                    const initialData = initialDoc.data() as UserData;
                     setUserData(initialData);

                    // Set up a real-time listener for the user document
                    const unsubscribeFirestore = onSnapshot(userDocRef, (doc) => {
                        if (doc.exists()) {
                            setUserData(doc.data() as UserData);
                        }
                    }, (error) => {
                        console.error("Snapshot listener error:", error);
                    });
                     // Return cleanup function for Firestore listener
                    return () => unsubscribeFirestore();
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
            await updateProfile(userCredential.user, { displayName: name, photoURL: 'https://i.suar.me/81XmV/l' }); // Default to boy avatar

            const userDocData: UserData = {
                uid: userCredential.user.uid,
                displayName: name,
                email,
                academicYear,
                photoURL: 'https://i.suar.me/81XmV/l', // Default to boy avatar
                earnedBadges: [],
                isAdmin: false,
                isApproved: false, 
            };
            await setDoc(doc(db, "users", userCredential.user.uid), userDocData);
            
            return userCredential;
        } finally {
            setLoading(false);
        }
    };
    
    const updateUserPhoto = async (photoURL: string) => {
        if (!user) throw new Error("No user is signed in.");

        try {
            // Update profile in Firebase Auth
            await updateProfile(user, { photoURL });

            // Update photoURL in Firestore
            const userDocRef = doc(db, "users", user.uid);
            await firestoreUpdateDoc(userDocRef, { photoURL });

            // Manually update local state to reflect change immediately
            setUser(prevUser => prevUser ? { ...prevUser, photoURL } as FirebaseUser : null);
            setUserData(prevData => prevData ? { ...prevData, photoURL } : null);

        } catch (error) {
            console.error("Error updating user photo:", error);
            throw error;
        }
    };

    const logout = () => {
        return signOut(auth);
    };

    return (
        <AuthContext.Provider value={{ user, userData, loading, login, register, logout, updateUserPhoto }}>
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
