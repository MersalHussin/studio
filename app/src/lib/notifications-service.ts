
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
    // If userData is not available (e.g., user is logged out or data is loading), return an empty function.
    if (!userData || !userData.academicYear) {
        return () => {};
    }

    const notificationsRef = collection(db, NOTIFICATIONS_COLLECTION);
    
    // Simplified query to avoid composite index issues. Filtering and sorting will happen on the client.
    const q = query(
        notificationsRef,
        where("academicYear", "==", userData.academicYear)
    );

    const unsubscribe = onSnapshot(q, (querySnapshot) => {
        const notifications: Notification[] = [];
        // Safely get user registration time, default to 0 if not present
        const userRegistrationTime = userData.createdAt ? userData.createdAt.getTime() : 0;

        querySnapshot.forEach((doc) => {
            const data = doc.data();
            const createdAt = data.createdAt ? data.createdAt.toDate() : null;
            
            // Client-side filtering: Only include notifications created after the user registered.
            if(createdAt && createdAt.getTime() >= userRegistrationTime) {
                notifications.push({ 
                    id: doc.id, 
                    ...data,
                    createdAt: createdAt,
                } as Notification);
            }
        });
        
        // Client-side sorting
        notifications.sort((a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0));

        callback(notifications);
    }, (serverError) => {
        const permissionError = new FirestorePermissionError({
            path: notificationsRef.path,
            operation: 'list',
        });
        errorEmitter.emit('permission-error', permissionError);
        console.error("Error fetching notifications:", serverError);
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
