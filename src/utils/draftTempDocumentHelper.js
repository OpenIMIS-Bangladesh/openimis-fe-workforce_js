import { useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { setDraftApplicationId, upsertWorkforceTempDocument } from "../actions";
import { safeApplicationId, safeDecodeId } from "./utils";

/**
 * Converts WorkforceTempDocument GraphQL node rows into the exact Redux state
 * shape consumed by FileUploader, EmployeeDetailsForm2, mandatory validators,
 * and final handleSubmit createWorkforceDocument calls.
 */
export function buildHydrationPayloadFromTempDocs(tempDocs = []) {
  const uploadedFilesByField = {};
  const uploadFile = [];
  const uploadDependentFile = [];
  const uploadBankFile = [];

  (Array.isArray(tempDocs) ? tempDocs : []).forEach((doc) => {
    if (!doc || !doc.fieldKey || !doc.path || !doc.url) {
      return;
    }

    const fileName = doc.fileName || doc.path.split("/").pop() || "document";
    const documentPropId = doc.workforceDocumentType?.id || null;
    const workforceDocumentTypeId = documentPropId ? safeDecodeId(documentPropId) : "";
    const uploadCategory = doc.uploadCategory || "applicant";

    uploadedFilesByField[doc.fieldKey] = [
      {
        name: fileName,
        path: doc.path,
        url: doc.url,
        documentPropId,
        tempDocId: doc.id,
      },
    ];

    const uploadItem = {
      path: doc.path,
      url: doc.url,
      workforceDocumentTypeId,
      documentType: doc.documentType || "",
      holder: "57",
      holderType: "applicant",
      uploadCategory,
      fieldKey: doc.fieldKey,
      formStepNo: doc.formStepNo || "",
      itemIndex: doc.itemIndex !== undefined && doc.itemIndex !== null ? doc.itemIndex : null,
      fileName,
      tempDocId: doc.id,
    };

    if (uploadCategory === "dependent") {
      uploadDependentFile.push(uploadItem);
    } else if (uploadCategory === "bank") {
      uploadBankFile.push(uploadItem);
    } else {
      uploadFile.push(uploadItem);
    }
  });

  return {
    uploadedFilesByField,
    uploadFile,
    uploadDependentFile,
    uploadBankFile,
  };
}

/**
 * Collects all buffered files currently stored in Redux across applicant,
 * dependent, and bank upload arrays, deduplicated by fieldKey (latest wins).
 */
export function collectBufferedTempDocuments(workforceState = {}) {
  const uploadedFilesByField = workforceState.uploadedFilesByField || {};
  const sources = [
    { items: workforceState.uploadFile, defaultCategory: "applicant" },
    { items: workforceState.uploadDependentFile, defaultCategory: "dependent" },
    { items: workforceState.uploadBankFile, defaultCategory: "bank" },
  ];

  const byFieldKey = new Map();

  sources.forEach(({ items, defaultCategory }) => {
    (Array.isArray(items) ? items : []).forEach((item) => {
      if (!item || !item.fieldKey || !item.path || !item.url) {
        return;
      }

      const fileName =
        item.fileName ||
        item.name ||
        uploadedFilesByField[item.fieldKey]?.[0]?.name ||
        item.path.split("/").pop() ||
        "document";

      byFieldKey.set(item.fieldKey, {
        workforceDocumentTypeId: item.workforceDocumentTypeId ? safeDecodeId(item.workforceDocumentTypeId) : "",
        formStepNo: item.formStepNo || "",
        fieldKey: item.fieldKey,
        documentType: item.documentType || "",
        uploadCategory: item.uploadCategory || defaultCategory,
        itemIndex: item.itemIndex !== undefined && item.itemIndex !== null ? item.itemIndex : null,
        fileName,
        path: item.path,
        url: item.url,
        holderId: item.holder || "57",
      });
    });
  });

  return Array.from(byFieldKey.values());
}

/**
 * Shared hook used in all 8 application forms.
 *
 * When a form creates a WorkforceApplication after Steps 0-2 (where files
 * were already uploaded and buffered in Redux), this hook detects the newly
 * resolved application ID, updates Redux draftApplicationId, and flushes all
 * buffered files into workforce_temp_documents under that application ID.
 */
export function useDraftTempDocumentSync(applicationId, parsedApplicationData) {
  const dispatch = useDispatch();
  const flushedAppIdRef = useRef(null);

  const uploadFile = useSelector((state) => state.workforce.uploadFile);
  const uploadDependentFile = useSelector((state) => state.workforce.uploadDependentFile);
  const uploadBankFile = useSelector((state) => state.workforce.uploadBankFile);
  const uploadedFilesByField = useSelector((state) => state.workforce.uploadedFilesByField);

  const latestUploadsRef = useRef({
    uploadFile,
    uploadDependentFile,
    uploadBankFile,
    uploadedFilesByField,
  });

  useEffect(() => {
    latestUploadsRef.current = {
      uploadFile,
      uploadDependentFile,
      uploadBankFile,
      uploadedFilesByField,
    };
  }, [uploadFile, uploadDependentFile, uploadBankFile, uploadedFilesByField]);

  const resolvedAppId = safeApplicationId(applicationId, parsedApplicationData);
  const normalizedAppId = resolvedAppId ? safeDecodeId(resolvedAppId) : null;
  const parsedAppId = parsedApplicationData?.id ? safeDecodeId(parsedApplicationData.id) : null;

  useEffect(() => {
    if (!normalizedAppId) {
      return;
    }

    dispatch(setDraftApplicationId(normalizedAppId));

    // Only flush buffered docs when the application was newly created in this session
    if (normalizedAppId !== parsedAppId && flushedAppIdRef.current !== normalizedAppId) {
      flushedAppIdRef.current = normalizedAppId;
      const bufferedDocs = collectBufferedTempDocuments(latestUploadsRef.current);

      bufferedDocs.forEach((doc) => {
        dispatch(
          upsertWorkforceTempDocument(
            {
              ...doc,
              workforceApplicationId: normalizedAppId,
            },
            "Flush buffered temp draft document",
          ),
        );
      });
    }
  }, [normalizedAppId, parsedAppId, dispatch]);
}
