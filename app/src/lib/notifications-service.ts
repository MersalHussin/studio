
import { db } from './firebase';
import { collection, addDoc, serverTimestamp, query, where, orderBy, onSnapshot, getDocs, writeBatch, doc } from 'firebase/firestore';
import type { UserData, Notification } from './types';
import { errorEmitter } from './error-emitter';
import { FirestorePermissionError } from './errors';

const NOTIFICATIONS_COLLECTION = 'notifications';

// Add a new notification
export async function addNotification(notification: Omit<Notification, 'id' | 'createdAt' | 'isRead'>) {
    const notificationRef = collection(db, NOTIFICATIONS_COLLECTION);
    const data = { 
        ...notification, 
        createdAt: serverTimestamp(),
        isRead: false,
     };
    return addDoc(notificationRef, data).catch(serverError => {
        const permissionError = new FirestorePermissionError({
            path: notificationRef.path,
            operation: 'create',
            requestResourceData: data,
        });
        errorEmitter.emit('permission-error', permissionError);
        throw serverError;
    });
}

// Get notifications for a user in real-time
export function getNotifications(userData: UserData, callback: (notifications: Notification[]) => void): () => void {
    // If userData or registration date is not available, do not proceed.
    // This is a critical guard to prevent crashes.
    if (!userData || !userData.createdAt) {
        callback([]); // Immediately return empty array
        return () => {}; // Return an empty unsubscribe function
    }

    const notificationsRef = collection(db, NOTIFICATIONS_COLLECTION);
    
    // This query is now compliant with security rules that might check the user's registration date.
    // It requires a composite index on (academicYear, createdAt). This will be created automatically by Firebase on first query failure in dev mode.
    const q = query(
        notificationsRef,
        where("academicYear", "==", userData.academicYear),
        where("createdAt", ">=", userData.createdAt),
        orderBy("createdAt", "desc")
    );

    const unsubscribe = onSnapshot(q, (querySnapshot) => {
        const notifications: Notification[] = [];
        querySnapshot.forEach((doc) => {
            const data = doc.data();
            notifications.push({ 
                id: doc.id, 
                ...data,
                createdAt: data.createdAt.toDate(), // createdAt is guaranteed to exist by the query
            } as Notification);
        });
        callback(notifications);
    }, (serverError) => {
        const permissionError = new FirestorePermissionError({
            path: notificationsRef.path,
            operation: 'list',
        });
        errorEmitter.emit('permission-error', permissionError);
        console.error("Error fetching notifications:", serverError);
        callback([]); // Return empty array on error
    });

    return unsubscribe;
}

// Mark notifications as read for a user
export async function markNotificationsAsRead(userId: string) {
    // Note: In a real-world, large-scale app, you'd track read status per user.
    // For simplicity here, we're assuming a global "isRead" flag on the notification itself.
    // A better implementation would involve a subcollection on the user document.
    
    // This function is a placeholder and doesn't perform a write operation yet.
    // A more robust system would be needed for a production app.
    console.log("Marking notifications as read for user:", userId);
}
