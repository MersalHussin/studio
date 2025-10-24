

import { db } from './firebase';
import { collection, addDoc, serverTimestamp, query, where, orderBy, onSnapshot, getDocs, writeBatch, doc } from 'firebase/firestore';
import type { UserData, Notification } from './types';
import { errorEmitter } from './error-emitter';
import { FirestorePermissionError } from './errors';

const NOTIFICATIONS_COLLECTION = 'notifications';

// Add a new notification
export async function addNotification(notification: Omit<Notification, 'id' | 'createdAt' | 'isRead'>) {
    // Disabled to prevent errors
    return Promise.resolve();
}

// Get notifications for a user in real-time
export function getNotifications(userData: UserData, callback: (notifications: Notification[]) => void): () => void {
    // Disabled to prevent errors
    callback([]);
    return () => {}; // Return a no-op unsubscribe function
}

// Mark notifications as read for a user
export async function markNotificationsAsRead(userId: string) {
    // Disabled to prevent errors
    console.log("Marking notifications as read for user (disabled):", userId);
    return Promise.resolve();
}
