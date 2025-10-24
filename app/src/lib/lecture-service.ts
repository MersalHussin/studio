

import { db } from './firebase';
import { collection, getDocs, doc, getDoc, addDoc, updateDoc, deleteDoc, writeBatch, query, where, serverTimestamp, orderBy } from 'firebase/firestore';
import type { Lecture, LectureGroup, UserData, DevelopmentField, Assignment } from './types';
import { LECTURES as seedData, DEVELOPMENT_ROADMAPS as seedDevData } from './data';
import { errorEmitter } from './error-emitter';
import { FirestorePermissionError } from './errors';


const LECTURE_GROUPS_COLLECTION = 'lectureGroups';
const USERS_COLLECTION = 'users';
const DEV_FIELDS_COLLECTION = 'developmentFields';
const ASSIGNMENTS_COLLECTION = 'assignments';


// Seed initial data for lectures
export async function seedLectures() {
    const q = query(collection(db, LECTURE_GROUPS_COLLECTION));
    const querySnapshot = await getDocs(q);
    if (querySnapshot.size > 0) {
        console.log("Lectures already exist. Seeding skipped.");
        return;
    }
    
    const batch = writeBatch(db);
    seedData.forEach((group) => {
        // Ensure lectures have quiz as an empty array if not present
        const lecturesWithQuiz = group.lectures.map(l => ({ ...l, quiz: l.quiz || [] }));
        const docRef = doc(collection(db, LECTURE_GROUPS_COLLECTION));
        batch.set(docRef, { ...group, lectures: lecturesWithQuiz });
    });
    await batch.commit();
    console.log("Seeded initial lecture data.");
}

// Seed initial data for development roadmaps
export async function seedDevelopmentRoadmaps() {
    const q = query(collection(db, DEV_FIELDS_COLLECTION));
    const querySnapshot = await getDocs(q);
    if (querySnapshot.size > 0) {
        console.log("Development roadmaps already exist. Seeding skipped.");
        return;
    }

    const batch = writeBatch(db);
    seedDevData.forEach((field) => {
        const docRef = doc(collection(db, DEV_FIELDS_COLLECTION));
        batch.set(docRef, field);
    });
    await batch.commit();
    console.log("Seeded initial development roadmap data.");
}

// Get all lecture groups with their lectures
export async function getLectureGroups(): Promise<LectureGroup[]> {
    const q = query(collection(db, LECTURE_GROUPS_COLLECTION));
    const querySnapshot = await getDocs(q);
    const groups: LectureGroup[] = [];
    querySnapshot.forEach((doc) => {
        groups.push({ id: doc.id, ...doc.data() } as LectureGroup);
    });
    return groups;
}

// Get a single lecture by its ID
export async function getLectureById(lectureId: string): Promise<Lecture | null> {
    const groups = await getLectureGroups();
    for (const group of groups) {
        const lecture = group.lectures.find(l => l.id === lectureId);
        if (lecture) {
            // Make sure quiz array exists
            return { ...lecture, quiz: lecture.quiz || [] };
        }
    }
    return null;
}

// Get lectures for a specific group (less common, but could be useful)
export async function getLecturesByGroupId(groupId: string): Promise<Lecture[]> {
    const groupDoc = await getDoc(doc(db, LECTURE_GROUPS_COLLECTION, groupId));
    if (groupDoc.exists()) {
        return (groupDoc.data() as LectureGroup).lectures;
    }
    return [];
}

// Add a new lecture group
export async function addLectureGroup(group: Omit<LectureGroup, 'id'>) {
    const groupRef = collection(db, LECTURE_GROUPS_COLLECTION);
    const newDocRef = await addDoc(groupRef, group).catch(serverError => {
        const permissionError = new FirestorePermissionError({
            path: groupRef.path,
            operation: 'create',
            requestResourceData: group,
        });
        errorEmitter.emit('permission-error', permissionError);
        throw serverError; // Re-throw original error
    });
    return newDocRef;
}

// Update an existing lecture group
export async function updateLectureGroup(group: LectureGroup) {
    if (!group.id) throw new Error("Group ID is required for update.");
    const docRef = doc(db, LECTURE_GROUPS_COLLECTION, group.id);
    const { id, ...groupData } = group;
    return updateDoc(docRef, groupData).catch(serverError => {
        const permissionError = new FirestorePermissionError({
            path: docRef.path,
            operation: 'update',
            requestResourceData: groupData,
        });
        errorEmitter.emit('permission-error', permissionError);
        throw serverError;
    });
}

// Delete a lecture group
export async function deleteLectureGroup(groupId: string) {
    const docRef = doc(db, LECTURE_GROUPS_COLLECTION, groupId);
    return deleteDoc(docRef).catch(serverError => {
        const permissionError = new FirestorePermissionError({
            path: docRef.path,
            operation: 'delete',
        });
        errorEmitter.emit('permission-error', permissionError);
        throw serverError;
    });
}


// Get all users (for admin panel)
export async function getUsers(): Promise<UserData[]> {
    const q = query(collection(db, USERS_COLLECTION), where("isAdmin", "==", false));
    const querySnapshot = await getDocs(q);
    const users: UserData[] = [];
    querySnapshot.forEach((doc) => {
        users.push({ ...doc.data() } as UserData);
    });
    return users;
}

// Update user approval status
export async function updateUserApproval(userId: string, isApproved: boolean) {
    const userDocRef = doc(db, USERS_COLLECTION, userId);
    const updateData = { isApproved };
    return updateDoc(userDocRef, updateData).catch(serverError => {
        const permissionError = new FirestorePermissionError({
            path: userDocRef.path,
            operation: 'update',
            requestResourceData: updateData,
        });
        errorEmitter.emit('permission-error', permissionError);
        throw serverError;
    });
}


// --- Development Fields Service ---

// Get all development fields
export async function getDevelopmentFields(): Promise<DevelopmentField[]> {
    const fieldsRef = collection(db, DEV_FIELDS_COLLECTION);
    try {
        const querySnapshot = await getDocs(fieldsRef);
        const fields: DevelopmentField[] = [];
        querySnapshot.forEach((doc) => {
            fields.push({ id: doc.id, ...doc.data() } as DevelopmentField);
        });
        return fields;
    } catch (serverError) {
         const permissionError = new FirestorePermissionError({
            path: fieldsRef.path,
            operation: 'list',
        });
        errorEmitter.emit('permission-error', permissionError);
        throw serverError;
    }
}

// Add a new development field
export async function addDevelopmentField(field: Omit<DevelopmentField, 'id'>) {
    const fieldRef = collection(db, DEV_FIELDS_COLLECTION);
    return addDoc(fieldRef, field).catch(serverError => {
        const permissionError = new FirestorePermissionError({
            path: fieldRef.path,
            operation: 'create',
            requestResourceData: field,
        });
        errorEmitter.emit('permission-error', permissionError);
        throw serverError;
    });
}

// Update an existing development field
export async function updateDevelopmentField(field: DevelopmentField) {
    if (!field.id) throw new Error("Field ID is required for update.");
    const docRef = doc(db, DEV_FIELDS_COLLECTION, field.id);
    const { id, ...fieldData } = field;
    return updateDoc(docRef, fieldData).catch(serverError => {
        const permissionError = new FirestorePermissionError({
            path: docRef.path,
            operation: 'update',
            requestResourceData: fieldData,
        });
        errorEmitter.emit('permission-error', permissionError);
        throw serverError;
    });
}

// Delete a development field
export async function deleteDevelopmentField(fieldId: string) {
    const docRef = doc(db, DEV_FIELDS_COLLECTION, fieldId);
    return deleteDoc(docRef).catch(serverError => {
        const permissionError = new FirestorePermissionError({
            path: docRef.path,
            operation: 'delete',
        });
        errorEmitter.emit('permission-error', permissionError);
        throw serverError;
    });
}

// --- Assignments Service ---

// Get all assignments
export async function getAssignments(userData?: UserData | null): Promise<Assignment[]> {
    const assignmentsRef = collection(db, ASSIGNMENTS_COLLECTION);
    
    if (!userData) {
      return [];
    }

    try {
        let finalAssignments: Assignment[] = [];

        if (userData.isAdmin) {
            const q = query(assignmentsRef, orderBy("createdAt", "desc"));
            const querySnapshot = await getDocs(q);
            querySnapshot.forEach((doc) => {
                const data = doc.data();
                finalAssignments.push({ 
                    id: doc.id, 
                    ...data,
                    deadline: data.deadline?.toDate(),
                    createdAt: data.createdAt?.toDate(),
                } as Assignment);
            });
        } else {
            // Query for specific academic year
            const yearQuery = query(assignmentsRef, where("academicYear", "==", userData.academicYear));
            const yearSnapshot = await getDocs(yearQuery);
            yearSnapshot.forEach((doc) => {
                const data = doc.data();
                finalAssignments.push({ 
                    id: doc.id, 
                    ...data,
                    deadline: data.deadline?.toDate(),
                    createdAt: data.createdAt?.toDate(),
                } as Assignment);
            });

            // Query for "All" academic year
            const allQuery = query(assignmentsRef, where("academicYear", "==", "الكل"));
            const allSnapshot = await getDocs(allQuery);
            allSnapshot.forEach((doc) => {
                const data = doc.data();
                 // Avoid adding duplicates if a user is in a year that also gets "All"
                if (!finalAssignments.some(a => a.id === doc.id)) {
                    finalAssignments.push({ 
                        id: doc.id, 
                        ...data,
                        deadline: data.deadline?.toDate(),
                        createdAt: data.createdAt?.toDate(),
                    } as Assignment);
                }
            });

            // Sort combined results by creation date
            finalAssignments.sort((a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0));
        }

        return finalAssignments;

    } catch (serverError) {
        const permissionError = new FirestorePermissionError({
            path: assignmentsRef.path,
            operation: 'list',
        });
        errorEmitter.emit('permission-error', permissionError);
        console.error("Firestore error in getAssignments:", serverError);
        return [];
    }
}


// Add a new assignment
export async function addAssignment(assignment: Omit<Assignment, 'id' | 'createdAt'>) {
    const assignmentRef = collection(db, ASSIGNMENTS_COLLECTION);
    const data = { ...assignment, createdAt: serverTimestamp() };
    const newDocRef = await addDoc(assignmentRef, data).catch(serverError => {
        const permissionError = new FirestorePermissionError({
            path: assignmentRef.path,
            operation: 'create',
            requestResourceData: data,
        });
        errorEmitter.emit('permission-error', permissionError);
        throw serverError;
    });
    
    return newDocRef;
}

// Update an existing assignment
export async function updateAssignment(assignment: Omit<Assignment, 'id'> & { id: string }) {
    const docRef = doc(db, ASSIGNMENTS_COLLECTION, assignment.id);
    const { id, ...assignmentData } = assignment;
    return updateDoc(docRef, assignmentData).catch(serverError => {
        const permissionError = new FirestorePermissionError({
            path: docRef.path,
            operation: 'update',
            requestResourceData: assignmentData,
        });
        errorEmitter.emit('permission-error', permissionError);
        throw serverError;
    });
}

// Delete an assignment
export async function deleteAssignment(assignmentId: string) {
    const docRef = doc(db, ASSIGNMENTS_COLLECTION, assignmentId);
    return deleteDoc(docRef).catch(serverError => {
        const permissionError = new FirestorePermissionError({
            path: docRef.path,
            operation: 'delete',
        });
        errorEmitter.emit('permission-error', permissionError);
        throw serverError;
    });
}

    
