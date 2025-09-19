import { db } from './firebase';
import { collection, getDocs, doc, getDoc, addDoc, updateDoc, deleteDoc, writeBatch, query } from 'firebase/firestore';
import type { Lecture, LectureGroup } from './types';
import { LECTURES as seedData } from './data';

const LECTURE_GROUPS_COLLECTION = 'lectureGroups';

// Seed initial data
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
    // Firestore doesn't like the `id` field inside the document data
    const { id, ...groupData } = group;
    await updateDoc(docRef, groupData);
}

// Delete a lecture group
export async function deleteLectureGroup(groupId: string): Promise<void> {
    const docRef = doc(db, LECTURE_GROUPS_COLLECTION, groupId);
    await deleteDoc(docRef);
}
