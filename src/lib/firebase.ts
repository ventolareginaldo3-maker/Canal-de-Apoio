import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore, doc, setDoc, collection, getDocs } from "firebase/firestore";
import { firebaseConfig } from "./firebaseConfig";
import { Company, ComplaintCase } from "../types";

// Tenta carregar as chaves de configuração do localStorage ou do arquivo hardcoded
let activeConfig = { ...firebaseConfig };
try {
  const localConfigStr = localStorage.getItem("canal-psicossocial-firebase-config");
  if (localConfigStr) {
    const localConfig = JSON.parse(localConfigStr);
    if (localConfig.apiKey && localConfig.projectId) {
      activeConfig = { ...activeConfig, ...localConfig };
    }
  }
} catch (e) {
  console.error("Erro ao ler configuração cached do Firebase:", e);
}

const isConfigured = !!(activeConfig.apiKey && activeConfig.projectId);

let dbInstance: any = null;
let isFirebaseEnabled = false;

if (isConfigured) {
  try {
    const app = !getApps().length ? initializeApp(activeConfig) : getApp();
    dbInstance = getFirestore(app);
    isFirebaseEnabled = true;
    console.log("🔥 Firebase Firestore inicializado com sucesso!");
  } catch (err) {
    console.error("Falha ao inicializar o Firebase:", err);
  }
}

export { isFirebaseEnabled, dbInstance as db, activeConfig };

/**
 * Salva ou atualiza um relato no Firestore de forma segura.
 */
export async function saveComplaintToCloud(complaint: ComplaintCase): Promise<boolean> {
  if (!isFirebaseEnabled || !dbInstance) return false;
  try {
    const docRef = doc(dbInstance, "complaints", complaint.protocol);
    // Sanitiza valores undefined para garantir que o Firestore aceite
    const sanitized = JSON.parse(JSON.stringify(complaint));
    await setDoc(docRef, sanitized, { merge: true });
    return true;
  } catch (err) {
    console.error("Erro ao salvar relato na nuvem:", err);
    return false;
  }
}

/**
 * Salva ou atualiza uma empresa no Firestore de forma segura.
 */
export async function saveCompanyToCloud(company: Company): Promise<boolean> {
  if (!isFirebaseEnabled || !dbInstance) return false;
  try {
    const docRef = doc(dbInstance, "companies", company.id);
    const sanitized = JSON.parse(JSON.stringify(company));
    await setDoc(docRef, sanitized, { merge: true });
    return true;
  } catch (err) {
    console.error("Erro ao salvar empresa na nuvem:", err);
    return false;
  }
}

/**
 * Carrega todos os relatos gravados na nuvem.
 */
export async function fetchComplaintsFromCloud(): Promise<ComplaintCase[]> {
  if (!isFirebaseEnabled || !dbInstance) return [];
  try {
    const querySnapshot = await getDocs(collection(dbInstance, "complaints"));
    const list: ComplaintCase[] = [];
    querySnapshot.forEach((doc) => {
      list.push(doc.data() as ComplaintCase);
    });
    // Ordena do mais recente para o mais antigo de acordo com o protocolo
    return list.sort((a, b) => b.protocol.localeCompare(a.protocol));
  } catch (err) {
    console.error("Erro ao carregar relatos da nuvem:", err);
    return [];
  }
}

/**
 * Carrega todas as empresas cadastradas na nuvem.
 */
export async function fetchCompaniesFromCloud(): Promise<Company[]> {
  if (!isFirebaseEnabled || !dbInstance) return [];
  try {
    const querySnapshot = await getDocs(collection(dbInstance, "companies"));
    const list: Company[] = [];
    querySnapshot.forEach((doc) => {
      list.push(doc.data() as Company);
    });
    return list;
  } catch (err) {
    console.error("Erro ao carregar empresas da nuvem:", err);
    return [];
  }
}
