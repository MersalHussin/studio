import { db } from './firebase';
import { collection, getDocs, doc, getDoc, addDoc, updateDoc, deleteDoc, writeBatch, query, where } from 'firebase/firestore';
import type { Lecture, LectureGroup, UserData, DevelopmentField } from './types';
import { LECTURES as seedData, DEVELOPMENT_ROADMAPS as seedDevData } from './data';

const LECTURE_GROUPS_COLLECTION = 'lectureGroups';
const USERS_COLLECTION = 'users';
const DEV_FIELDS_COLLECTION = 'developmentFields';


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
export async function addLectureGroup(group: Omit<LectureGroup, 'id'>): Promise<string> {
    const docRef = await addDoc(collection(db, LECTURE_GROUPS_COLLECTION), group);
    return docRef.id;
}

// Update an existing lecture group
export async function updateLectureGroup(group: LectureGroup): Promise<void> {
    if (!group.id) throw new Error("Group ID is required for update.");
    const docRef = doc(db, LECTURE_GROUPS_COLLECTION, group.id);
    const { id, ...groupData } = group;
    await updateDoc(docRef, groupData);
}

// Delete a lecture group
export async function deleteLectureGroup(groupId: string): Promise<void> {
    const docRef = doc(db, LECTURE_GROUPS_COLLECTION, groupId);
    await deleteDoc(docRef);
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
export async function updateUserApproval(userId: string, isApproved: boolean): Promise<void> {
    const userDocRef = doc(db, USERS_COLLECTION, userId);
    await updateDoc(userDocRef, { isApproved });
}


// --- Development Fields Service ---

// Get all development fields
export async function getDevelopmentFields(): Promise<DevelopmentField[]> {
    const q = query(collection(db, DEV_FIELDS_COLLECTION));
    const querySnapshot = await getDocs(q);
    const fields: DevelopmentField[] = [];
    querySnapshot.forEach((doc) => {
        fields.push({ id: doc.id, ...doc.data() } as DevelopmentField);
    });
    return fields;
}

// Add a new development field
export async function addDevelopmentField(field: Omit<DevelopmentField, 'id'>): Promise<string> {
    const docRef = await addDoc(collection(db, DEV_FIELDS_COLLECTION), field);
    return docRef.id;
}

// Update an existing development field
export async function updateDevelopmentField(field: DevelopmentField): Promise<void> {
    if (!field.id) throw new Error("Field ID is required for update.");
    const docRef = doc(db, DEV_FIELDS_COLLECTION, field.id);
    const { id, ...fieldData } = field;
    await updateDoc(docRef, fieldData);
}

// Delete a development field
export async function deleteDevelopmentField(fieldId: string): Promise<void> {
    const docRef = doc(db, DEV_FIELDS_COLLECTION, fieldId);
    await deleteDoc(docRef);
}
