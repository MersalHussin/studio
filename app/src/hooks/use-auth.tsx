
"use client"
import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { User as FirebaseUser, onAuthStateChanged, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, updateProfile } from 'firebase/auth';
import { auth, db } from '@/lib/firebase';
import { doc, setDoc, getDoc, onSnapshot, updateDoc as firestoreUpdateDoc, serverTimestamp } from 'firebase/firestore';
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
        setLoading(true);
        const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
            setUser(currentUser);
            if (!currentUser) {
                setUserData(null);
                setLoading(false);
            }
        });
        return () => unsubscribe();
    }, []);

    useEffect(() => {
        if (user) {
            const userDocRef = doc(db, 'users', user.uid);
            const unsubscribe = onSnapshot(userDocRef, (doc) => {
                if (doc.exists()) {
                    const data = doc.data();
                    setUserData({
                        ...data,
                        createdAt: data.createdAt ? data.createdAt.toDate() : undefined,
                    } as UserData);
                } else {
                    setUserData(null);
                }
                setLoading(false);
            }, (error) => {
                console.error("Firestore snapshot error:", error);
                setUserData(null);
                setLoading(false);
            });

            return () => unsubscribe();
        }
    }, [user]);

    const login = (email: string, pass: string) => {
        return signInWithEmailAndPassword(auth, email, pass);
    };

    const register = async (email: string, pass: string, name: string, academicYear: string) => {
        setLoading(true);
        try {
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
        return signOut(auth);
    };

    return (
        <AuthContext.Provider value={{ user, userData, loading, login, register, logout, updateUserPhoto }}>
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
