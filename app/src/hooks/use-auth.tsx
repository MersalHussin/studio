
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
        setLoading(true);
        // This subscription listens for changes to the user's authentication state.
        const unsubscribeAuth = onAuthStateChanged(auth, (currentUser) => {
            setUser(currentUser);
    
            // If the user logs out, clear their data and stop loading.
            if (!currentUser) {
                setUserData(null);
                setLoading(false);
                return;
            }
    
            // If a user is logged in, set up a real-time listener for their data.
            const userDocRef = doc(db, 'users', currentUser.uid);
            const unsubscribeFirestore = onSnapshot(userDocRef, (doc) => {
                if (doc.exists()) {
                    const data = doc.data();
                    setUserData({
                        ...data,
                        createdAt: data.createdAt ? data.createdAt.toDate() : undefined,
                    } as UserData);
                } else {
                    // This case can happen if the user record is deleted from Firestore
                    // but they are still authenticated.
                    setUserData(null);
                }
                setLoading(false); // Stop loading once user data is fetched or confirmed non-existent.
            }, (error) => {
                console.error("Firestore snapshot error:", error);
                setUserData(null);
                setLoading(false);
            });
    
            // Return a cleanup function for the Firestore listener.
            // This is crucial to prevent memory leaks when the component unmounts
            // or the user changes.
            return () => unsubscribeFirestore();
        });
    
        // Return the main cleanup function for the authentication listener.
        return () => unsubscribeAuth();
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
