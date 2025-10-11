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
        const unsubscribeAuth = onAuthStateChanged(auth, (currentUser) => {
            setUser(currentUser);
            if (!currentUser) {
                setUserData(null);
                setLoading(false);
            }
        });
        return () => unsubscribeAuth();
    }, []);

    useEffect(() => {
        if (!user) {
            // If there's no user, we are not loading user data, so we can set loading to false.
            // This case is also handled in onAuthStateChanged, but it's good to have it here for clarity.
            if(loading) setLoading(false);
            return;
        }

        // We have a user, now we fetch their data.
        const userDocRef = doc(db, 'users', user.uid);
        const unsubscribeFirestore = onSnapshot(userDocRef, (doc) => {
            if (doc.exists()) {
                setUserData(doc.data() as UserData);
            } else {
                // This case might happen if user exists in Auth but not in Firestore.
                // We should handle it gracefully.
                setUserData(null);
            }
            setLoading(false);
        }, (error) => {
            console.error("Firestore snapshot error:", error);
            setUserData(null);
            setLoading(false);
        });

        return () => unsubscribeFirestore();
    }, [user]);

    const login = (email: string, pass: string) => {
        setLoading(true);
        return signInWithEmailAndPassword(auth, email, pass);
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
            // setLoading will be handled by the useEffect hooks
        }
    };
    
    const updateUserPhoto = async (photoURL: string) => {
        const currentUser = auth.currentUser;
        if (!currentUser) throw new Error("No user is signed in.");
    
        try {
            // Update profile in Firebase Auth
            await updateProfile(currentUser, { photoURL });
    
            // Update photoURL in Firestore
            const userDocRef = doc(db, "users", currentUser.uid);
            await firestoreUpdateDoc(userDocRef, { photoURL });
    
        } catch (error) {
            console.error("Error updating user photo:", error);
            throw error;
        }
    };
    

    const logout = () => {
        setLoading(true);
        return signOut(auth);
    };

    return (
        <AuthContext.Provider value={{ user, userData, loading, login, register, logout, updateUserPhoto }}>
            <FirebaseErrorListener />
            {!loading && children}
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
