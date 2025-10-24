

import { db } from './firebase';
import { collection, addDoc, serverTimestamp, query, where, orderBy, onSnapshot, getDocs, writeBatch, doc, updateDoc, getDoc, deleteDoc } from 'firebase/firestore';
import type { UserData } from './types';
import { errorEmitter } from './error-emitter';
import { FirestorePermissionError } from './errors';

// This file is intentionally left with disabled functions to prevent app crashes.
// The notifications feature has been removed from the UI.

export async function addNotification(notification: any) {
    // Disabled
    return Promise.resolve();
}

export function getNotifications(userData: UserData, callback: (notifications: any[]) => void): () => void {
    // Disabled
    callback([]);
    return () => {};
}

export async function markNotificationsAsRead(userId: string, notificationIds: string[]) {
    // Disabled
    return Promise.resolve();
}

export async function getAllNotifications(): Promise<any[]> {
    // Disabled
    return Promise.resolve([]);
}

export async function deleteNotification(notificationId: string) {
    // Disabled
    return Promise.resolve();
}

    