
"use client"
import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { User as FirebaseUser, onAuthStateChanged, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, updateProfile } from 'firebase/auth';
import { auth, db } from '@/lib/firebase';
import { doc, setDoc, onSnapshot, updateDoc as firestoreUpdateDoc, serverTimestamp } from 'firebase/firestore';
import type { UserData } from '@/lib/types';
import { FirebaseErrorListener } from '@/components/FirebaseErrorListener';
import { Loader2 } from 'lucide-react';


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
        const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
            setUser(currentUser);
            if (currentUser) {
                // User is signed in, set up a real-time listener for their data.
                const userDocRef = doc(db, 'users', currentUser.uid);
                const unsubscribeFirestore = onSnapshot(userDocRef, (doc) => {
                    if (doc.exists()) {
                        const data = doc.data();
                        setUserData({
                            uid: data.uid,
                            displayName: data.displayName,
                            email: data.email,
                            photoURL: data.photoURL,
                            academicYear: data.academicYear,
                            earnedBadges: data.earnedBadges || [],
                            isAdmin: data.isAdmin || false,
                            isApproved: data.isApproved || false,
                            createdAt: data.createdAt ? data.createdAt.toDate() : new Date(),
                        });
                    } else {
                        // This can happen if the user doc is deleted but they are still authenticated
                        setUserData(null);
                    }
                    setLoading(false);
                }, (error) => {
                    console.error("Firestore snapshot error:", error);
                    setUserData(null);
                    setLoading(false);
                });

                // Return the cleanup function for the Firestore listener
                return () => unsubscribeFirestore();
            } else {
                // User is signed out, clear their data and stop loading.
                setUserData(null);
                setLoading(false);
            }
        });

        // Return the main cleanup function for the auth listener
        return () => unsubscribe();
    }, []);
    

    const login = (email: string, pass: string) => {
        return signInWithEmailAndPassword(auth, email, pass);
    };

    const register = async (email: string, pass: string, name: string, academicYear: string) => {
        const userCredential = await createUserWithEmailAndPassword(auth, email, pass);
        await updateProfile(userCredential.user, { displayName: name, photoURL: 'https://i.suar.me/81XmV/l' }); // Default to boy avatar

        const userDocData = {
            uid: userCredential.user.uid,
            displayName: name,
            email,
            academicYear,
            photoURL: 'https://i.suar.me/81XmV/l', // Default to boy avatar
            earnedBadges: [],
            isAdmin: false,
            isApproved: false,
            createdAt: serverTimestamp(),
        };
        await setDoc(doc(db, "users", userCredential.user.uid), userDocData);
        
        return userCredential;
    };
    
    const updateUserPhoto = async (photoURL: string) => {
        const currentUser = auth.currentUser;
        if (!currentUser) throw new Error("No user is signed in.");
    
        try {
            await updateProfile(currentUser, { photoURL });
            const userDocRef = doc(db, "users", currentUser.uid);
            await firestoreUpdateDoc(userDocRef, { photoURL });
    
        } catch (error) {
            console.error("Error updating user photo:", error);
            throw error;
        }
    };
    

    const logout = () => {
        return signOut(auth);
    };

    const value = { user, userData, loading, login, register, logout, updateUserPhoto };

    return (
        <AuthContext.Provider value={value}>
            <FirebaseErrorListener />
            {loading ? (
                <div className="flex justify-center items-center h-screen">
                    <Loader2 className="h-8 w-8 animate-spin" />
                </div>
            ) : (
                children
            )}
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
