import { createDocument, deleteDocument, updateDocument } from "@/dal/documents/mutations";
import { getDocumentById, getDocumentWithUserInfo, getProjectDocuments } from "@/dal/documents/queries";
import { AuthorizationError } from "@/lib/errors";
import { getCurrentUser } from "@/lib/session";
import { DocumentFormValues, documentSchema } from "@/schemas/documents";

export async function createDocumentService(
  projectId: string,
  data: DocumentFormValues,
) {
  const user = await getCurrentUser()
  if (user == null) throw new Error("Unauthenticated")

  // Step 1: Authorization - can they perform this action?
  if (user.role !== "admin" && user.role !== "author") {
    throw new AuthorizationError()
  }

  // Step 2: Validation - is the data valid?
  const result = documentSchema.safeParse(data)
  if (!result.success) throw new Error("Invalid data")

  // Step 3: Execute - perform the actual operation
  return await createDocument({
    ...result.data,
    creatorId: user.id,
    lastEditedById: user.id,
    projectId,
  })
}

export async function updateDocumentService(
  documentId: string,
  data: DocumentFormValues
) {
  const user = await getCurrentUser()
  if (user == null) throw new Error("Unauthenticated")

  // Permission
  if (user.role === "viewer") {
    throw new AuthorizationError()
  }

  const result = documentSchema.safeParse(data)
  if (!result.success) throw new Error("Invalid data")

  return await updateDocument(documentId, {
    ...result.data,
    lastEditedById: user.id
  })
}

export async function deleteDocumentService(documentId: string) {
  const user = await getCurrentUser()
  if (user == null) throw new Error("Unauthenticated")

  // PERMISSION:
  if (user.role !== "admin") {
    throw new AuthorizationError()
  }

  return deleteDocument(documentId)
}

export async function getDocumentByIdService(id: string) {
  // PERMISSION:
  const user = await getCurrentUser()
  if (user == null) throw new Error("Unauthenticated")

  return getDocumentById(id)
}

export async function getProjectDocumentsService(projectId: string) {
  // PERMISSION:
  const user = await getCurrentUser()
  if (user == null) throw new Error("Unauthenticated")

  return getProjectDocuments(projectId)
}

export async function getDocumentWithUserInfoService(id: string) {
  // PERMISSION:
  const user = await getCurrentUser()
  if (user == null) throw new Error("Unauthenticated")

  return getDocumentWithUserInfo(id)
}