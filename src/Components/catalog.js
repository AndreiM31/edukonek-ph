import { collection, doc, setDoc, query, where, getDocs } from "firebase/firestore";
import { db } from "../firebase";

export async function saveCatalogItem(collectionName, id, data) {
  await setDoc(doc(db, collectionName, id), data, { merge: true });
}

export async function getUsersBySchoolAndRole(schoolId, role) {
  const q = query(
    collection(db, "users"),
    where("schoolId", "==", schoolId),
    where("role", "==", role)
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function getUsersByProgram(programId) {
  const q = query(collection(db, "users"), where("programId", "==", programId));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}