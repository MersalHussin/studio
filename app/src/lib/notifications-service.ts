
import { db } from './firebase';
import { collection, addDoc, serverTimestamp, query, where, orderBy, onSnapshot, getDocs, writeBatch, doc, updateDoc, getDoc } from 'firebase/firestore';
import type { UserData, Notification } from './types';
import { errorEmitter } from './error-emitter';
import { FirestorePermissionError } from './errors';

const NOTIFICATIONS_COLLECTION = 'notifications';
const USERS_COLLECTION = 'users';

// Add a new notification
export async function addNotification(notification: Omit<Notification, 'id' | 'createdAt' | 'isRead'>) {
    const notificationRef = collection(db, NOTIFICATIONS_COLLECTION);
    const data = { 
        ...notification, 
        createdAt: serverTimestamp(),
        readBy: [], // Array of user UIDs who have read this notification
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
    if (!userData || !userData.createdAt) {
      callback([]);
      return () => {};
    }
  
    const notificationsRef = collection(db, NOTIFICATIONS_COLLECTION);
    
    const relevantAcademicYears = ["الكل", userData.academicYear];

    const q = query(
      notificationsRef,
      where("academicYear", "in", relevantAcademicYears),
      where("createdAt", ">=", userData.createdAt),
      orderBy("createdAt", "desc")
    );
  
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const notifications: Notification[] = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        const readBy = data.readBy || [];
        notifications.push({
          id: doc.id,
          ...data,
          createdAt: data.createdAt.toDate(),
          isRead: readBy.includes(userData.uid), // Determine read status for the current user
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
      callback([]);
    });
  
    return unsubscribe;
}


// Mark notifications as read for a specific user
export async function markNotificationsAsRead(userId: string, notificationIds: string[]) {
    if (!userId || notificationIds.length === 0) return;

    for (const notificationId of notificationIds) {
        try {
            const notificationRef = doc(db, NOTIFICATIONS_COLLECTION, notificationId);
            const notificationSnap = await getDoc(notificationRef);
            if (notificationSnap.exists()) {
                const readBy = notificationSnap.data().readBy || [];
                if (!readBy.includes(userId)) {
                    // This update might fail if security rules don't allow it.
                    // A robust solution would use a Cloud Function.
                    // For this app's scale, we attempt a client-side update.
                    await updateDoc(notificationRef, { readBy: [...readBy, userId] });
                }
            }
        } catch (error) {
            console.error(`Failed to mark notification ${notificationId} as read`, error);
            // Don't throw, just log the error to avoid crashing the app
        }
    }
}

// Get all notifications for admin panel
export async function getAllNotifications(): Promise<Notification[]> {
    const notificationsRef = collection(db, NOTIFICATIONS_COLLECTION);
    const q = query(notificationsRef, orderBy("createdAt", "desc"));
    try {
        const querySnapshot = await getDocs(q);
        const notifications: Notification[] = [];
        querySnapshot.forEach((doc) => {
            const data = doc.data();
            notifications.push({ 
                id: doc.id, 
                ...data,
                createdAt: data.createdAt?.toDate(),
            } as Notification);
        });
        return notifications;
    } catch (serverError) {
        const permissionError = new FirestorePermissionError({
            path: notificationsRef.path,
            operation: 'list',
        });
        errorEmitter.emit('permission-error', permissionError);
        return [];
    }
}

// Delete a notification
export async function deleteNotification(notificationId: string) {
    const docRef = doc(db, NOTIFICATIONS_COLLECTION, notificationId);
    return deleteDoc(docRef).catch(serverError => {
        const permissionError = new FirestorePermissionError({
            path: docRef.path,
            operation: 'delete',
        });
        errorEmitter.emit('permission-error', permissionError);
        throw serverError;
    });
}
