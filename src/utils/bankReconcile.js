/**
 * Pure helpers to keep dependent order, bank account entries, and attachment
 * fieldKeys strictly aligned by dependent UUID (with NID fallback only for
 * legacy bank entries that have no matching dependentId).
 */

export const safeParseAttachments = (val) => {
  if (!val) return [];
  if (typeof val === "string") {
    try {
      const parsed = JSON.parse(val);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
  return Array.isArray(val) ? val : [];
};

export const tryParseJsonValue = (val) => {
  if (typeof val !== "string") return val;
  const trimmed = val.trim();
  if (!trimmed.startsWith("{") && !trimmed.startsWith("[")) return val;
  try {
    return JSON.parse(trimmed);
  } catch {
    return val;
  }
};

export const prepareDependentsPayload = (dependents = []) => {
  if (!Array.isArray(dependents)) return [];
  return dependents.map((dep) => {
    if (!dep || typeof dep !== "object") return dep;
    return {
      ...dep,
      presentAddress: tryParseJsonValue(dep.presentAddress),
      permanentAddress: tryParseJsonValue(dep.permanentAddress),
      attachments: safeParseAttachments(dep.attachments),
    };
  });
};

export const prepareBanksPayload = (banks = []) => {
  if (!Array.isArray(banks)) return [];
  return banks.map((bank) => {
    if (!bank || typeof bank !== "object") return bank;
    return {
      ...bank,
      attachments: safeParseAttachments(bank.attachments),
    };
  });
};

export const reindexAttachments = (attachments, prefix, currentIndex) => {
  const list = safeParseAttachments(attachments);
  const pattern = new RegExp(`^${prefix}_\\d+_`);
  return list.map((att) => {
    if (att && typeof att === "object" && att.fieldKey) {
      const baseKey = String(att.fieldKey).replace(pattern, "");
      return { ...att, fieldKey: `${prefix}_${currentIndex}_${baseKey}` };
    }
    return att;
  });
};

const defaultDecodeId = (maybeEncoded) => {
  if (maybeEncoded === null || maybeEncoded === undefined) return "";
  if (typeof maybeEncoded === "object") {
    return defaultDecodeId(maybeEncoded.id ?? maybeEncoded.uuid ?? "");
  }
  const str = String(maybeEncoded).trim();
  if (!str) return "";
  try {
    if (typeof atob === "function") {
      const decoded = atob(str);
      if (decoded.includes(":")) {
        return decoded.split(":")[1];
      }
    } else if (typeof Buffer !== "undefined") {
      const decoded = Buffer.from(str, "base64").toString("utf8");
      if (decoded.includes(":")) {
        return decoded.split(":")[1];
      }
    }
  } catch {
    // Not base64; return as-is
  }
  return str;
};

const normalizeId = (value, decodeId) => {
  if (value === null || value === undefined || value === "") return "";
  const raw = typeof value === "object" ? (value.id ?? value.uuid ?? "") : value;
  if (raw === null || raw === undefined || raw === "") return "";
  const decoded = decodeId(raw);
  return decoded === null || decoded === undefined ? "" : String(decoded).trim();
};

const normalizeNid = (value) => {
  if (value === null || value === undefined) return "";
  return String(value).trim();
};

export const sortDependentsStable = (dependents = [], decodeId = defaultDecodeId) => {
  if (!Array.isArray(dependents)) return [];
  return [...dependents].sort((a, b) => {
    const dateA = a?.dateCreated ? String(a.dateCreated) : "";
    const dateB = b?.dateCreated ? String(b.dateCreated) : "";
    if (dateA && dateB && dateA !== dateB) {
      return dateA.localeCompare(dateB);
    }
    if (dateA && !dateB) return -1;
    if (!dateA && dateB) return 1;
    const idA = normalizeId(a?.id, decodeId);
    const idB = normalizeId(b?.id, decodeId);
    return idA.localeCompare(idB);
  });
};

export const reconcileBankInfo = (dependents = [], bankList = [], options = {}) => {
  const { originalNidByDepId = {}, decodeId = defaultDecodeId } = options;
  const safeDeps = Array.isArray(dependents) ? dependents : [];
  const safeBanks = Array.isArray(bankList) ? bankList.filter((b) => b && typeof b === "object") : [];

  const usedIndices = new Set();

  // Build quick lookup from decoded dependent UUID -> dependent object
  const depByUuid = new Map();
  safeDeps.forEach((dep) => {
    const uuid = normalizeId(dep?.id, decodeId);
    if (uuid) depByUuid.set(uuid, dep);
  });

  // Resolve parentDependentId even when it carries a legacy/stale dependentId or bank.id
  const resolveParentDependent = (rawParent) => {
    const parentUuid = normalizeId(rawParent, decodeId);
    if (parentUuid && depByUuid.has(parentUuid)) {
      return depByUuid.get(parentUuid);
    }
    const parentRawId = typeof rawParent === "object" ? (rawParent?.id ?? "") : rawParent;
    if (parentRawId) {
      const legacyEntry = safeBanks.find(
        (b) =>
          (b?.dependentId && String(b.dependentId) === String(parentRawId)) ||
          (b?.id && String(b.id) === String(parentRawId)),
      );
      if (legacyEntry?.dependentNid) {
        const legacyNid = normalizeNid(legacyEntry.dependentNid);
        const found = safeDeps.find((d) => {
          const uuid = normalizeId(d?.id, decodeId);
          return normalizeNid(d?.nid) === legacyNid || (uuid && normalizeNid(originalNidByDepId[uuid]) === legacyNid);
        });
        if (found) return found;
      }
    }
    if (rawParent && typeof rawParent === "object" && (rawParent.nameEn || rawParent.nameBn)) {
      const foundByName = safeDeps.find(
        (d) =>
          (rawParent.nameEn && d?.nameEn && String(d.nameEn).trim() === String(rawParent.nameEn).trim()) ||
          (rawParent.nameBn && d?.nameBn && String(d.nameBn).trim() === String(rawParent.nameBn).trim()),
      );
      if (foundByName) return foundByName;
    }
    return null;
  };

  return safeDeps.map((dep, index) => {
    const depUuid = normalizeId(dep?.id, decodeId);
    const currentNid = normalizeNid(dep?.nid);
    const originalNid = depUuid ? normalizeNid(originalNidByDepId[depUuid]) : "";

    // 1. Primary match: dependentId UUID
    let matchedIdx = -1;
    if (depUuid) {
      matchedIdx = safeBanks.findIndex((bank, idx) => {
        if (usedIndices.has(idx)) return false;
        const bankDepUuid = normalizeId(bank?.dependentId, decodeId);
        return Boolean(bankDepUuid) && bankDepUuid === depUuid;
      });
    }

    // 2. Fallback match for legacy entries without matching dependentId: NID (current or original)
    if (matchedIdx === -1 && (currentNid || originalNid)) {
      matchedIdx = safeBanks.findIndex((bank, idx) => {
        if (usedIndices.has(idx)) return false;
        const bankNid = normalizeNid(bank?.dependentNid);
        if (!bankNid) return false;
        return (currentNid && bankNid === currentNid) || (originalNid && bankNid === originalNid);
      });
    }

    let entry;
    if (matchedIdx !== -1) {
      usedIndices.add(matchedIdx);
      const matched = safeBanks[matchedIdx];
      const accountHolderType =
        matched.accountHolderType || (matched.parentDependentId ? "select_from_another_dependent" : "self");

      entry = {
        ...matched,
        id: dep?.id ?? matched.id ?? "",
        accountHolderType,
        accountHolderName:
          accountHolderType === "self"
            ? matched.accountHolderName || dep?.nameEn || ""
            : matched.accountHolderName || "",
        applicant_type: "dependent",
        dependentId: dep?.id ?? matched.dependentId ?? "",
        dependentNid: dep?.nid ?? matched.dependentNid ?? "",
        attachments: reindexAttachments(matched.attachments, "account", index),
      };

      if (accountHolderType === "select_from_another_dependent" && matched.parentDependentId) {
        const parentDep = resolveParentDependent(matched.parentDependentId);
        if (parentDep?.id) {
          entry.parentDependentId = {
            ...(typeof matched.parentDependentId === "object" ? matched.parentDependentId : {}),
            id: parentDep.id,
          };
        }
      }
    } else {
      entry = {
        id: dep?.id ?? "",
        accountHolderName: dep?.nameEn || "",
        accountHolderType: "self",
        applicant_type: "dependent",
        dependentId: dep?.id ?? "",
        dependentNid: dep?.nid ?? "",
        attachments: [],
      };
    }

    return entry;
  });
};
