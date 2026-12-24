import React, { useEffect, useRef, useState } from "react";
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, Box, makeStyles, CircularProgress, Typography } from "@material-ui/core";
import { FormattedMessage, useModulesManager, useTranslations } from "@openimis/fe-core";
import { useDispatch, useSelector } from "react-redux";
import { createWorkforceDocument, fetchEmployeeDependent, setUploadedFiles, updateApplication } from "../../../actions";
import EmployeeDependentForm from "../../../pages/application/EmployeeDependentForm";
import EmployeeDeathAccountInfoForm from "../../../pages/application/EmployeeDeathAccountInfoForm";
import { getRelationForApi, isCfPath, isBlwfPath, safeDecodeId, validateRequiredFields } from "../../../utils/utils";
import {
  orderFetchedDependents,
  prepareBanksPayload,
  prepareDependentsPayload,
  reconcileBankInfo,
  reindexAttachments,
  safeParseAttachments,
  sortDependentsStable,
} from "../../../utils/bankReconcile";
import CustomSnackbar from "../CustomSnackbar";

const useStyles = makeStyles((theme) => ({
  root: {
    minWidth: 500,
  },
  input: {
    width: "100%",
    marginBottom: theme.spacing(2),
  },
}));

const AddDependentModal = ({ open, onClose, application }) => {
  const classes = useStyles();
  const modulesManager = useModulesManager();
  const dispatch = useDispatch();
  const { formatMessage } = useTranslations("workforce");
  const stepRef = useRef(null);
  const originalNidByDepIdRef = useRef({});
  const originalNameByDepIdRef = useRef({});
  console.log({ addDependentModal: application });
  // 0 = Dependents, 1 = Bank Info
  const [activeStep, setActiveStep] = useState(0);
  const [expanded, setExpanded] = useState(0);
  const [errors, setErrors] = useState({});
  const [showErrorSnackbar, setShowErrorSnackbar] = useState(false);
  const [dependentErr, setDependentErr] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [step2Dependents, setStep2Dependents] = useState([]);
  const uploadDependentFile = useSelector((state) => state.workforce.uploadDependentFile);
  const uploadBankFile = useSelector((state) => state.workforce.uploadBankFile);

  const clearUploadReduxState = () => {
    dispatch({ type: "CLEAR_ALL_UPLOADED_FILES" });
    dispatch({ type: "REPLACE_UPLOAD_DEPENDENT_FILE_DATA", payload: [] });
    dispatch({ type: "REPLACE_UPLOAD_DEPENDENT_BANK_DATA", payload: [] });
  };

  const prefillReduxFiles = (dataArray) => {
    dataArray?.forEach((item) => {
      const attachments = safeParseAttachments(item?.attachments);
      attachments.forEach((att) => {
        if (att?.files?.length > 0 && att?.fieldKey) {
          dispatch(setUploadedFiles(att.fieldKey, att.files));
        }
      });
    });
  };

  const buildInitialFormData = () => {
    const sortedDeps = sortDependentsStable(application?.workforceEmployeeDependentApplication ?? [], safeDecodeId);

    const origNids = {};
    const origNames = {};
    sortedDeps.forEach((dep) => {
      const decodedId = safeDecodeId(dep?.id);
      if (decodedId) {
        origNids[String(decodedId)] = dep?.nid ?? "";
        origNames[String(decodedId)] = dep?.nameEn ?? "";
      }
    });
    originalNidByDepIdRef.current = origNids;
    originalNameByDepIdRef.current = origNames;

    const alignedDeps = sortedDeps.map((dep, index) => ({
      ...dep,
      attachments: reindexAttachments(dep?.attachments, "dependent", index),
    }));

    // Merge attachments from employeeBankInfo JSON and employeeBankingInfoApplication table
    const rawBankJson = Array.isArray(application?.employeeBankInfo) ? application.employeeBankInfo : [];
    const rawBankTable = Array.isArray(application?.employeeBankingInfoApplication) ? application.employeeBankingInfoApplication : [];

    const mergedBankPool = rawBankJson.map((bank) => {
      const bankDepUuid = safeDecodeId(bank?.dependentId);
      const matched = rawBankTable.find((appBank) => {
        const appDepUuid = safeDecodeId(appBank?.dependant?.id || appBank?.dependentId);
        if (bankDepUuid && appDepUuid) {
          return String(bankDepUuid) === String(appDepUuid);
        }
        return bank?.accountNumber && String(appBank?.accountNumber || appBank?.accountNo) === String(bank?.accountNumber);
      });
      return {
        ...bank,
        attachments: safeParseAttachments(matched?.attachments || bank?.attachments),
      };
    });

    const reconciledBanks = reconcileBankInfo(alignedDeps, mergedBankPool, {
      originalNidByDepId: origNids,
      originalNameByDepId: origNames,
      decodeId: safeDecodeId,
    });

    return {
      ...application,
      employeeDependentInfo: alignedDeps,
      employeeBankInfo: reconciledBanks,
    };
  };

  const [formData, setFormData] = useState(buildInitialFormData);

  const handleArrayFieldChange = (fieldKey, index, key, value) => {
    setFormData((prev) => {
      const items = prev[fieldKey] ? [...prev[fieldKey]] : [];
      const currentItem = items[index] || {};
      const nextValue = typeof value === "function" ? value(currentItem[key]) : value;
      items[index] = { ...currentItem, [key]: nextValue };
      return { ...prev, [fieldKey]: items };
    });
  };

  const addArrayFieldItem = (fieldKey, defaultItem = {}) => {
    setFormData((prev) => {
      const items = prev[fieldKey] ? [...prev[fieldKey]] : [];
      const updated = [...items, defaultItem];
      setExpanded(updated.length - 1);
      return { ...prev, [fieldKey]: updated };
    });
  };

  const removeArrayFieldItem = (fieldKey, index) => {
    setFormData((prev) => {
      const items = prev[fieldKey] ? [...prev[fieldKey]] : [];
      const updated = items.filter((_, i) => i !== index);
      return { ...prev, [fieldKey]: updated };
    });
  };

  const handleModalClose = () => {
    clearUploadReduxState();
    onClose();
  };

  const handleSaveDependents = async () => {
    const newErrors = validateRequiredFields(stepRef, formatMessage, formData);
    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      setShowErrorSnackbar(true);
      setIsProcessing(false);
      return; // Stop execution
    } else {
      setShowErrorSnackbar(false);
    }

    let workerBirthDate = formData?.deceasedWorkerInfo?.birthDate || formData?.workforceEmployee?.birthDate;
    const currentDependents = formData?.employeeDependentInfo || [{}];

    const validDependents = currentDependents?.filter((dep) => {
      return getRelationForApi(dep, workerBirthDate, formData?.metadata?.deathDate);
    });

    if (validDependents?.length !== currentDependents?.length) {
      setDependentErr(true);
      setIsProcessing(false);
      return;
    }

    setIsProcessing(true);

    const finalDependentList = formData.employeeDependentInfo || [];
    const finalBankList = formData.employeeBankInfo || [];
    const syncedBankList = reconcileBankInfo(finalDependentList, finalBankList, {
      originalNidByDepId: originalNidByDepIdRef.current,
      originalNameByDepId: originalNameByDepIdRef.current,
      decodeId: safeDecodeId,
    });
    const payload = {
      id: application.id,
      status: application?.status,
      employeeDependentInfo: JSON.stringify(prepareDependentsPayload(finalDependentList)),
      employeeBankInfo: JSON.stringify(prepareBanksPayload(syncedBankList)),
    };

    try {
      if (uploadDependentFile?.length > 0) {
        await Promise.all(
          uploadDependentFile.map((file) => {
            return dispatch(
              createWorkforceDocument({ ...file, status: "verified", workforceApplicationId: safeDecodeId(application?.id) }, `Created workforce document`),
            );
          }),
        );
      }

      await dispatch(updateApplication(payload, "update dependent info"));
      const fetchResp = await dispatch(
        fetchEmployeeDependent(modulesManager, [`workforceApplication_Id:"${safeDecodeId(application?.id)}"`, `orderBy: ["dateCreated", "id"]`]),
      );

      const rawFetchedEdges = fetchResp?.payload?.data?.workforceEmployeeDependent?.edges ?? fetchResp?.data?.workforceEmployeeDependent?.edges ?? [];
      const fetchedDependents = rawFetchedEdges.map((edge) => edge?.node).filter(Boolean);

      const alignedDependentsForStep2 =
        fetchedDependents.length > 0 ? orderFetchedDependents(fetchedDependents, finalDependentList, safeDecodeId) : finalDependentList;

      // Sync real DB ids back onto local employeeDependentInfo (for any newly added dependent)
      const nextDependentList = finalDependentList.map((dep, idx) => {
        if (dep?.id) return { ...dep, attachments: reindexAttachments(dep?.attachments, "dependent", idx) };
        const matched = alignedDependentsForStep2.find((f) => f?.nid && dep?.nid && String(f.nid) === String(dep.nid));
        return {
          ...dep,
          ...(matched?.id ? { id: matched.id } : {}),
          attachments: reindexAttachments(dep?.attachments, "dependent", idx),
        };
      });

      const reconciledBanks = reconcileBankInfo(alignedDependentsForStep2, syncedBankList, {
        originalNidByDepId: originalNidByDepIdRef.current,
        originalNameByDepId: originalNameByDepIdRef.current,
        decodeId: safeDecodeId,
      });

      // Keep original NID and name maps fresh after Step 1 save
      nextDependentList.forEach((dep) => {
        const decodedId = safeDecodeId(dep?.id);
        if (decodedId) {
          if (!originalNidByDepIdRef.current[String(decodedId)]) {
            originalNidByDepIdRef.current[String(decodedId)] = dep?.nid ?? "";
          }
          originalNameByDepIdRef.current[String(decodedId)] = dep?.nameEn ?? "";
        }
      });

      // Reset Redux uploaded keys and prefill strictly from aligned arrays
      dispatch({ type: "CLEAR_ALL_UPLOADED_FILES" });
      dispatch({ type: "REPLACE_UPLOAD_DEPENDENT_BANK_DATA", payload: [] });
      prefillReduxFiles(nextDependentList);
      prefillReduxFiles(reconciledBanks);

      setStep2Dependents(alignedDependentsForStep2);
      setFormData((prev) => ({
        ...prev,
        employeeDependentInfo: nextDependentList,
        employeeBankInfo: reconciledBanks,
      }));

      setActiveStep(1);
      setExpanded(0);
    } catch (error) {
      setShowErrorSnackbar(true);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSaveBankInfo = async () => {
    setIsProcessing(true);
    try {
      if (uploadBankFile?.length > 0) {
        await Promise.all(
          uploadBankFile.map((file) => {
            return dispatch(
              createWorkforceDocument({ ...file, status: "verified", workforceApplicationId: safeDecodeId(application?.id) }, `Created workforce document`),
            );
          }),
        );
      }
      const finalBankList = formData.employeeBankInfo || [];
      const finalDependentList = formData.employeeDependentInfo || [];
      const payload = {
        id: application.id,
        status: application?.status,
        employeeDependentInfo: JSON.stringify(prepareDependentsPayload(finalDependentList)),
        employeeBankInfo: JSON.stringify(prepareBanksPayload(finalBankList)),
      };

      await dispatch(updateApplication(payload, "update bank info"));
      clearUploadReduxState();
      onClose();
      window.location.reload();
    } catch (error) {
      setShowErrorSnackbar(true);
    } finally {
      setIsProcessing(false);
    }
  };

  // --- Navigation: Back Button ---
  const handleBack = () => {
    setActiveStep(0);
    setExpanded(0);
  };

  useEffect(() => {
    clearUploadReduxState();
    if (formData?.employeeDependentInfo?.length) {
      prefillReduxFiles(formData.employeeDependentInfo);
    }
    if (formData?.employeeBankInfo?.length) {
      prefillReduxFiles(formData.employeeBankInfo);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dispatch]);
  console.log({ tazwer: formData });

  return (
    <>
      <Dialog open={open} onClose={handleModalClose} maxWidth="md" fullWidth>
        <DialogTitle>
          {activeStep === 0 ? (
            isCfPath() || isBlwfPath() ? (
              <FormattedMessage id="workforce.application.steps.warishAdd" defaultMessage="Add Nominee" />
            ) : (
              <FormattedMessage id="workforce.application.steps.dependentAdd" defaultMessage="Add New Dependent" />
            )
          ) : (
            <FormattedMessage id="workforce.application.steps.bankInfo" defaultMessage="Bank Account Info" />
          )}
        </DialogTitle>

        <DialogContent>
          <Box mt={0} ref={stepRef}>
            {/* STEP 1: DEPENDENT FORM */}
            {activeStep === 0 && (
              <EmployeeDependentForm
                applicationType={formData.applicationType}
                dependents={formData?.employeeDependentInfo}
                handleChange={(index, key, value) => handleArrayFieldChange("employeeDependentInfo", index, key, value)}
                addItem={() =>
                  addArrayFieldItem("employeeDependentInfo", {
                    fullName: "",
                    relationship: "",
                    isDisabled: "no",
                  })
                }
                removeItem={(index) => removeArrayFieldItem("employeeDependentInfo", index)}
                expanded={expanded}
                setExpanded={setExpanded}
                formdata={formData}
                errors={errors}
              />
            )}

            {/* STEP 2: BANK INFO FORM */}
            {activeStep === 1 && (
              <EmployeeDeathAccountInfoForm
                formdata={formData}
                accounts={formData.employeeBankInfo}
                dependentList={step2Dependents}
                disableAutofill
                handleChange={(index, key, value) => handleArrayFieldChange("employeeBankInfo", index, key, value)}
                addItem={() =>
                  addArrayFieldItem("employeeBankInfo", {
                    accountHolderName: "",
                    bankName: "",
                    accountNumber: "",
                    branchName: "",
                  })
                }
                removeItem={(index) => removeArrayFieldItem("employeeBankInfo", index)}
                expanded={expanded}
                setExpanded={setExpanded}
                applicationId={application?.id}
                errors={errors}
              />
            )}
          </Box>
        </DialogContent>

        <DialogActions>
          <Button onClick={handleModalClose} color="secondary" variant="outlined">
            <FormattedMessage id="core.LanguageQuickPicker.dialog.cancel" defaultMessage="Cancel" />
          </Button>

          {/* BUTTON LOGIC */}
          {activeStep === 0 ? (
            // STEP 1: Calls handleSaveDependents (Mutation + Next)
            <Button onClick={handleSaveDependents} color="primary" variant="contained">
              <FormattedMessage id="workforce.next" defaultMessage="Next" />
            </Button>
          ) : (
            // STEP 2: Calls handleSaveBankInfo (Mutation + Close)
            <>
              <Button onClick={handleBack} color="primary" variant="outlined">
                <FormattedMessage id="workforce.back" defaultMessage="Back" />
              </Button>
              <Button onClick={handleSaveBankInfo} color="primary" variant="contained">
                <FormattedMessage id="workforce.save" defaultMessage="Save" />
              </Button>
            </>
          )}
        </DialogActions>
      </Dialog>
      <Dialog open={isProcessing} onClose={() => {}} disableBackdropClick disableEscapeKeyDown maxWidth="sm" fullWidth>
        <Box display="flex" flexDirection="column" alignItems="center" justifyContent="center" padding={4} gap={2}>
          <CircularProgress size={60} thickness={4} />
          <Typography variant="h6" align="center">
            <FormattedMessage id="workforce.processing.data" module="workforce" />
          </Typography>
          <Typography variant="body2" align="center" color="textSecondary">
            <FormattedMessage id="workforce.please.wait" module="workforce" />
          </Typography>
        </Box>
      </Dialog>
      <CustomSnackbar
        open={showErrorSnackbar} // Use the new state
        onClose={() => setShowErrorSnackbar(false)} // Allow it to close
        type="error"
        message={<FormattedMessage id="core.error.generel" module="workforce" />}
        duration={4000}
      />
      <CustomSnackbar
        open={dependentErr}
        onClose={() => setDependentErr(false)}
        type="error"
        message={<FormattedMessage id={"core.error.inEligible.dependent"} />}
        duration={5000}
      />
    </>
  );
};

export default AddDependentModal;
