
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
    const notificationsRef = collection(db, NOTIFICATIONS_COLLECTION);
    
    // Simplified query to avoid composite index requirement.
    const q = query(
        notificationsRef,
        where("academicYear", "in", [userData.academicYear, "الكل"])
    );

    const unsubscribe = onSnapshot(q, (querySnapshot) => {
        const notifications: Notification[] = [];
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
        notifications.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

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
    // This functionality is complex to implement correctly without a dedicated per-user read status.
    // For now, this function is a placeholder and does not perform any database writes to avoid complexity.
    // A full implementation would involve a 'readBy' array on each notification or a subcollection.
    console.log("Marking notifications as read for user:", userId);
}
