import React, { useState, useEffect, useRef } from "react";
import { makeStyles } from "@material-ui/core/styles";
import { Button, Stepper, Step, StepLabel, Paper, Box, Typography, Checkbox, Grid, FormControlLabel, Dialog, CircularProgress } from "@material-ui/core";
import { useModulesManager, formatMutation, decodeId, FormattedMessage, useTranslations, useHistory } from "@openimis/fe-core";
import { useSelector, useDispatch } from "react-redux";
import FileUploader from "../../../pickers/FileUploader";
import EmployeeDetailsForm from "../EmployeeDetailsForm";
import ApplicantDetailsForm from "../ApplicantDetailsForm";
import EmployeeDetailsForm2 from "../EmployeeDetailsForm2";
import EmployeeLocationForm from "../EmployeeLocationForm";
import EmployeeDependentForm from "../EmployeeDependentForm";
import EmployeeAccidentInfoForm from "../EmployeeAccidentInfoForm";
import {
  createApplication,
  createWorkforceDocument,
  createWorkforceEmployee,
  fetchApplicationId,
  fetchEmployeeDependent,
  fetchInfoIdByClientMutationId,
  fetchPrevApplicationHistory,
  fetchWorkforceEmployee,
  updateApplication,
  updateWorkforceEmployee,
  createApplicationMovement,
  resetAllUploadState,
} from "../../../actions";
import { useDraftTempDocumentSync } from "../../../utils/draftTempDocumentHelper";
import EmployeeAccountInfoForm from "../EmployeeAccountInfoForm";
import { formatApplicationeGQL } from "../../../utils/format_gql";
import { WORKFORCE_STATUS } from "../../../constants";
import ApplicationReason from "../FormsComponents/FinancialAssistance/ApplicationReason";
import PreviewDetails from "../../../components/application-forms/PreviewDetails";
import NidVerification from "../../../components/application-forms/NidVerification";
import { getInfoId, isAtLeast18YearsOld, isNotFutureDate, safeApplicationId, safeDecodeId, validateMandatoryBankDocumentsForAccounts, validateMandatoryDocuments, validateMandatoryDocumentsForDependents, validateRequiredFields } from "../../../utils/utils";
import { WORKFORCE_USER_TYPE } from "../../../constants";
import { getUserType, getUserTypeFromRights } from "../../../utils/utils";
import { ApplicationFormSubmitted } from "../../../components/shared/ApplicationFormSubmitted";
import WorkerExtraInfo from "../FormsComponents/MedicalDonationForm/WorkerExtraInfo";
import ApplicationViewPage from "../../../components/application-forms/ApplicationViewPage";
import CustomSnackbar from "../../../components/shared/CustomSnackbar";

const useStyles = makeStyles((theme) => ({
  container: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
  },
  paper: {
    padding: theme.spacing(2),
    width: 700,
  },
  buttonContainer: {
    marginTop: theme.spacing(2),
    display: "flex",
    justifyContent: "flex-end",
    gap: theme.spacing(1),
  },
}));

const steps = [
  "workforce.application.steps.aidReason",
  "workforce.application.steps.deademployee.applicant.Details",
  "workforce.application.steps.deathLabourDetails",
  "workforce.application.steps.location",
  "workforce.application.steps.dead.worker.extraInfo",
  "workforce.application.steps.prosurders",
  "workforce.application.steps.account.info",
  // "workforce.application.steps.upload.documents",
];

const DeadlyGrantForm = ({ workforceFactoryId, organizationType, selectedApplicationType, parsedApplicationData, applicationForSelf, selectedFactory }) => {
  const employeeData = useSelector((state) => state.workforce["workforceEmployee"] ?? []);
  const applicantData = useSelector((state) => state.workforce["workforceApplicant"] ?? []);
  const documentType = useSelector((state) => state.workforce.documentType);
  const modulesManager = useModulesManager();
  const { formatMessage } = useTranslations("workforce");
  const stepRef = useRef(null);
  const [errors, setErrors] = useState({});
  const [acknowledged, setAcknowledged] = useState(false);
  const applicationId = useSelector((state) => state.workforce["fetchedApplicationIdByClientMutationId"] ?? []);
  const uploadFile = useSelector((state) => state.workforce.uploadFile);
  const uploadDependentFile = useSelector((state) => state.workforce.uploadDependentFile);
  const uploadBankFile = useSelector((state) => state.workforce.uploadBankFile);
  useDraftTempDocumentSync(applicationId, parsedApplicationData);
  const classes = useStyles();
  const dispatch = useDispatch();
  const [expanded, setExpanded] = useState(0);
  const [isDependentSaved, setIsDependentSaved] = useState(false);
  const [activeStep, setActiveStep] = useState(0);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [showVerifyNid, setShowVerifyNid] = useState(false);
  const [showErrorSnackbar, setShowErrorSnackbar] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [deathType, setDeathType] = useState("");
  const [disableConfirmSubmit, setDisableConfirmSubmit] = useState(false);
  const [isNavigationBlocked, setIsNavigationBlocked] = useState(false);
  const [showDuplicateError, setShowDuplicateError] = useState(false);
  const history = useHistory();
  const [nidOrBcn, setNidOrBcn] = useState({
    nid: formData?.workforceEmployee?.nid || "",
    birthCertificateNo: formData?.workforceEmployee?.birthCertificateNo,
  });

  const reduxState = useSelector((state) => state);
  const user_type = getUserType();

  const [formData, setFormData] = useState({
    workforceEmployee: {
      nameEn: "",
      nameBn: "",
      lastNameEn: "",
      position: "",
      fatherNameEn: "",
      fatherNameBn: "",
      motherNameEn: "",
      motherNameBn: "",
      spouseNameEn: "",
      spouseNameBn: "",
      phoneNumber: "",
      email: "",
      birthDate: "",
      deathDate: "",
      joinDate: "",
      nid: "",
      birthCertificateNo: "",
      insuranceNumber: "",
      lifeStatus: "",
      gender: "",
      maritalStatus: "",
      monthlyEarning: "",
      uploadedNidFile: [],
      citizenship: "",
      uploadedBirthCertificateFile: [],
      permanentAddress: "",
      permanentLocation: "",
      presentLocation: "",
      presentAddress: "",
      organizationId: "",
    },
    workforceApplicant: {
      nameEn: "",
      nameBn: "",
      fatherNameEn: "",
      fatherNameBn: "",
      motherNameEn: "",
      motherNameBn: "",
      spouseNameEn: "",
      spouseNameBn: "",
      phoneNumber: "",
      birthDate: "",
      nid: "",
      birthCertificateNo: "",
      gender: "",
      permanentAddress: "",
      permanentLocation: "",
      presentLocation: "",
      presentAddress: "",
      organizationId: "",
    },
    deathType: deathType,
    company: null,
    factory: selectedFactory || null,
    workforceFactoryId: workforceFactoryId || "",
    isSubmitted: "no",
    organizationType: "",
    applicationType: "",
    dependents: [{}],
    employeeBankInfo: [{}],
    employeeAccidentInfo: {},
    institutionInfo: {},
    deceasedWorkerInfo: {},
    metadata: {},
    id: "",
  });

  // Fetch employee data based on username
  const fetchEmployeeWithUser = () => {
    if (reduxState.workforce.selectedEmployee) {
      dispatch(fetchWorkforceEmployee(modulesManager, [`id: "${decodeId(reduxState.workforce.selectedEmployee.id)}"`]));
    } else {
      dispatch(fetchWorkforceEmployee(modulesManager, [`relatedUser_LoginName_Iexact: "${reduxState.core.user.username}"`]));
    }
  };

  useEffect(() => {
    if (applicationId && applicationId.length > 0 && applicationId[0]?.id) {
      setFormData((prev) => ({
        ...prev,
        applicationId: applicationId[0].id,
      }));
    }
  }, [applicationId]);

  useEffect(() => {
    if (reduxState.core.user.username) {
      fetchEmployeeWithUser();
    }
  }, [reduxState.core.user.username]);

  useEffect(() => {
    if (employeeData) {
      // When employeeData is fetched, set it into the form state
      setFormData({
        id: parsedApplicationData?.id || "",
        workforceApplicant: {
          nameEn: parsedApplicationData?.id ? parsedApplicationData?.applicantInfo?.nameEn : employeeData?.firstNameEn || "",
          nameBn: parsedApplicationData?.id ? parsedApplicationData?.applicantInfo?.nameBn : employeeData?.firstNameBn || "",

          fatherNameEn: parsedApplicationData?.id ? parsedApplicationData?.applicantInfo?.fatherNameEn : employeeData?.fatherNameEn || "",
          fatherNameBn: parsedApplicationData?.id ? parsedApplicationData?.applicantInfo?.fatherNameBn : employeeData?.fatherNameBn || "",
          motherNameEn: parsedApplicationData?.id ? parsedApplicationData?.applicantInfo?.motherNameEn : employeeData?.motherNameEn || "",
          motherNameBn: parsedApplicationData?.id ? parsedApplicationData?.applicantInfo?.motherNameBn : employeeData?.motherNameBn || "",
          spouseNameEn: parsedApplicationData?.id ? parsedApplicationData?.applicantInfo?.spouseNameEn : employeeData?.spouseNameEn || "",
          spouseNameBn: parsedApplicationData?.id ? parsedApplicationData?.applicantInfo?.spouseNameBn : employeeData?.spouseNameBn || "",
          phoneNumber: parsedApplicationData?.id ? parsedApplicationData?.applicantInfo?.phoneNumber : employeeData?.phoneNumber || "",
          relationWithApplicant: parsedApplicationData?.applicantInfo?.relationWithApplicant,
          birthDate: parsedApplicationData?.applicantInfo?.birthDate,
          gender: parsedApplicationData?.applicantInfo?.gender,
          citizenship: parsedApplicationData?.applicantInfo?.citizenship,

          nid: parsedApplicationData?.id ? parsedApplicationData?.applicantInfo?.nid : employeeData?.nid || "",
          birthCertificateNo: parsedApplicationData?.id ? parsedApplicationData?.applicantInfo?.birthCertificateNo : employeeData?.birthCertificateNo || "",

          permanentAddress: parsedApplicationData?.id ? parsedApplicationData?.applicantInfo?.permanentAddress : employeeData?.permanentAddress || "",
          permanentLocation: parsedApplicationData?.id ? parsedApplicationData?.applicantInfo?.permanentLocation : employeeData?.permanentLocation || "",
          presentLocation: parsedApplicationData?.id ? parsedApplicationData?.applicantInfo?.presentLocation : employeeData?.presentLocation || "",
          presentAddress: parsedApplicationData?.id ? parsedApplicationData?.applicantInfo?.presentAddress : employeeData?.presentAddress || "",
        },
        workforceEmployee: {
          nameEn: parsedApplicationData?.deceasedWorkerInfo?.nameEn || "",
          nameBn: parsedApplicationData?.deceasedWorkerInfo?.nameBn || "",

          fatherNameEn: parsedApplicationData?.deceasedWorkerInfo?.fatherNameEn || "",
          fatherNameBn: parsedApplicationData?.deceasedWorkerInfo?.fatherNameBn || "",
          motherNameEn: parsedApplicationData?.deceasedWorkerInfo?.motherNameEn || "",
          motherNameBn: parsedApplicationData?.deceasedWorkerInfo?.motherNameBn || "",
          spouseNameEn: parsedApplicationData?.deceasedWorkerInfo?.spouseNameEn || "",
          spouseNameBn: parsedApplicationData?.deceasedWorkerInfo?.spouseNameBn || "",
          phoneNumber: parsedApplicationData?.deceasedWorkerInfo?.phoneNumber || "",
          birthDate: parsedApplicationData?.deceasedWorkerInfo?.birthDate,
          gender: parsedApplicationData?.deceasedWorkerInfo?.gender,
          citizenship: parsedApplicationData?.deceasedWorkerInfo?.citizenship,
          citizenship: parsedApplicationData?.deceasedWorkerInfo?.citizenship,
          maritalStatus: parsedApplicationData?.deceasedWorkerInfo?.maritalStatus,
          nid: parsedApplicationData?.deceasedWorkerInfo?.nid,

          nid: parsedApplicationData?.deceasedWorkerInfo?.nid || "",
          birthCertificateNo: parsedApplicationData?.deceasedWorkerInfo?.birthCertificateNo || "",

          permanentAddress: parsedApplicationData?.deceasedWorkerInfo?.permanentAddress || "",
          permanentLocation: parsedApplicationData?.deceasedWorkerInfo?.permanentLocation || "",
          presentLocation: parsedApplicationData?.deceasedWorkerInfo?.presentLocation || "",
          presentAddress: parsedApplicationData?.deceasedWorkerInfo?.presentAddress || "",
          factory: formData?.factory,
        },
        company: employeeData?.company || formData?.workforceEmployee?.company?.id || null,
        factory:
          formData?.factory ||
          formData?.employeeFactory?.id ||
          employeeData?.factory ||
          formData?.workforceEmployee?.factory?.id ||
          parsedApplicationData?.employeeFactory ||
          workforceFactoryId ||
          selectedFactory ||
          null,
        applicationForSelf: applicationForSelf,
        workforceFactoryId: workforceFactoryId || "",
        organizationType: parsedApplicationData?.organizationType || organizationType,
        applicationType: parsedApplicationData?.applicationType || selectedApplicationType,
        grantAmount: parsedApplicationData?.grantAmount || parsedApplicationData?.employeeAccidentInfo.grantAmount,
        dependents: parsedApplicationData?.employeeDependentInfo || [{}],
        employeeBankInfo: parsedApplicationData?.employeeBankInfo || employeeData?.employeeBankInfo || [{}],
        employeeAccidentInfo: parsedApplicationData?.employeeAccidentInfo || employeeData?.employeeAccidentInfo || {},
        metadata: parsedApplicationData?.metadata || employeeData?.metadata || {},
        applicantInfo: parsedApplicationData?.applicantInfo || employeeData?.metadata || {},
        deceasedWorkerInfo: parsedApplicationData?.deceasedWorkerInfo || {},
      });
    }
    // if (parsedApplicationData?.id) {
    //   applicationId=parsedApplicationData?.id
    // }
  }, [employeeData?.id, parsedApplicationData]);

  // Handle form input changes
  const handleChange = (key, value, parent = null) => {
    setFormData((prev) => {
      if (parent) {
        return {
          ...prev,
          [parent]: {
            ...prev[parent],
            [key]: value,
          },
        };
      }

      return { ...prev, [key]: value };
    });
  };

  const handleNext = async () => {
    console.log({ formData });
    const newErrors = validateRequiredFields(stepRef, formatMessage, formData);

    const isApplicantStep = activeStep === 1;
    const isEmployeeStep = activeStep === 2;
    const isDependentStep = activeStep === 5;
    const isBankStep = activeStep === 6;
    const shouldValidateDocuments = isApplicantStep || isEmployeeStep || isDependentStep || isBankStep;
    let documentValidation = { isValid: true, errors: null };

    if (!shouldValidateDocuments) {
      delete newErrors?.documents;
    } else {
      const BANK_DOC = "applicants bank check copy";

      if (isDependentStep) {
        // Specialized validation for the Dependent Step
        documentValidation = validateMandatoryDocumentsForDependents(documentType, uploadDependentFile || [], formData.dependents || []);
      } else if (isBankStep) {
        // Filter only for Bank Documents
        const bankDocsConfig = (documentType || []).filter((doc) => doc.documentType === BANK_DOC);
        documentValidation = validateMandatoryBankDocumentsForAccounts(bankDocsConfig, uploadBankFile || [], formData.employeeBankInfo || []);
      } else if (isApplicantStep || isEmployeeStep) {
        // Filter out Bank Documents for general info steps
        const generalDocsConfig = (documentType || []).filter((doc) => doc.documentType !== BANK_DOC);
        documentValidation = validateMandatoryDocuments(generalDocsConfig, uploadFile || []);
      }

      if (!documentValidation.isValid) {
        newErrors.documents = documentValidation.errors;
      }
    }
    setErrors(newErrors);
    console.log({ newErrors });
    console.log({ documentValidation });
    if (Object.keys(newErrors).length > 0 && !newErrors?.documents) {
      setShowErrorSnackbar(true);
    } else {
      setShowErrorSnackbar(false);
    }

    if (Object.keys(newErrors).length === 0) {
      const nextStep = activeStep + 1;
      if (
        (nextStep === 3 && !isAtLeast18YearsOld(formData?.workforceEmployee?.birthDate) && !isNotFutureDate(formData?.workforceEmployee?.deathDate)) ||
        (nextStep === 1 && !isNotFutureDate(formData?.metadata?.deathDate))
      ) {
        let fakeErrors = { ...newErrors, rdmp: "core.error.workerAge" };
        if (
          (nextStep === 1 || nextStep === 3) &&
          (!isNotFutureDate(formData?.workforceEmployee?.deathDate) || !isNotFutureDate(formData?.metadata?.deathDate))
        ) {
          fakeErrors = { ...fakeErrors, deathDate: "core.error.deathTime" };
        }
        setErrors(fakeErrors);
        console.log({ fakeErrors });
        return false
      } else {
        if (nextStep < steps.length) {
          setActiveStep(nextStep);
        }
        if (nextStep === 3 || nextStep === 4) {
          // Duplicacy check
          const duplicacyFilters = [
            `nid: "${formData?.deceasedWorkerInfo?.nid || formData?.workforceEmployee?.nid}"`,
            `organizationType: "${organizationType}"`,
            `getOtherApplicationList: false`,
            `applicationTypeIn: ["financialAssistance","deadlyGrant"]`,
          ];
          const duplicacyResponse = await dispatch(fetchPrevApplicationHistory(duplicacyFilters));
          const duplicacyData = duplicacyResponse?.payload?.data?.workforceCheckApplicationDuplicacy;
          if (duplicacyData && duplicacyData.length > 0) {
            setIsNavigationBlocked(true);
            setShowDuplicateError(true);
            setTimeout(() => {
              history.push("/home");
              window.location.reload();
            }, 5000);
            return;
          }

          const workforceEmployeeData = {
            nameEn: formData?.workforceEmployee?.nameEn,
            nameBn: formData?.workforceEmployee?.nameBn,
            lastNameEn: "",
            phoneNumber: formData?.workforceEmployee?.phoneNumber,
            email: formData?.workforceEmployee?.email,
            gender: formData?.workforceEmployee?.gender?.name,
            birthDate: formData?.workforceEmployee?.birthDate,
            deathDate: formData?.workforceEmployee?.deathDate,
            lifeStatus: formData?.workforceEmployee?.lifeStatus,
            permanentAddress: formData?.workforceEmployee?.permanentAddress,
            presentAddress: formData?.workforceEmployee?.presentAddress,
            position: formData?.workforceEmployee?.position,
            monthlyEarning: formData?.workforceEmployee?.monthlyEarning,
            insuranceNumber: " ",
            fatherNameBn: formData?.workforceEmployee?.fatherNameBn,
            fatherNameEn: formData?.workforceEmployee?.fatherNameEn,
            motherNameBn: formData?.workforceEmployee?.motherNameBn,
            motherNameEn: formData?.workforceEmployee?.motherNameEn,
            spouseNameBn: formData?.workforceEmployee?.spouseNameBn,
            spouseNameEn: formData?.workforceEmployee?.spouseNameEn,
            citizenship: formData?.workforceEmployee?.citizenship,
            maritalStatus: formData?.workforceEmployee?.maritalStatus,
            presentLocation: formData?.workforceEmployee?.presentLocation,
            permanentLocation: formData?.workforceEmployee?.permanentLocation,

            id: formData?.workforceEmployee?.id || reduxState.core.user.id,
          };
          console.log("Update Submitting formData:", formData);
          // await dispatch(updateWorkforceEmployee(workforceEmployeeData, `Update Workforce Employee ${workforceEmployeeData.nameEn}`));
          const updateApplicationData = {
            // id: decodeId(applicationId[0]?.id) || parsedApplicationData?.id,
            id: safeApplicationId(applicationId, parsedApplicationData),
            workforceEmployeeId: employeeData?.id || reduxState.core.user.id,
            company: formData?.workforceEmployee?.company?.id,
            factory:
              formData?.workforceEmployee?.factory?.id || formData?.deceasedWorkerInfo?.factory?.id
                ? decodeId(formData?.workforceEmployee?.factory?.id || formData?.deceasedWorkerInfo?.factory?.id)
                : null,
            organizationType: organizationType || parsedApplicationData?.organizationType,
            applicationType: selectedApplicationType || parsedApplicationData?.applicationType,
            grantAmount: formData?.employeeAccidentInfo.grantAmount,
            employeeBankInfo: JSON.stringify(formData.employeeBankInfo) || JSON.stringify(parsedApplicationData?.employeeBankInfo),
            // employeeDependentInfo: JSON.stringify(formData.dependents) || JSON.stringify(parsedApplicationData?.employeeDependentInfo),
            employeeDependentInfo:
              JSON.stringify(formData.dependents).replace(/\\/g, "").replace(/"{/g, "{").replace(/}"/g, "}") ||
              JSON.stringify(parsedApplicationData?.employeeDependentInfo).replace(/\\/g, "").replace(/"{/g, "{").replace(/}"/g, "}"),
            employeeAccidentInfo: JSON.stringify(formData?.employeeAccidentInfo) || JSON.stringify(parsedApplicationData?.employeeAccidentInfo),
            metadata: JSON.stringify(formData.metadata),
            deceasedWorkerInfo: JSON.stringify(formData.workforceEmployee)
              .replace(/\\/g, "")
              .replace(/"{/g, "{")
              .replace(/}"/g, "}")
              .replace(/\\\\\\/g, "\\\\"),
            status: WORKFORCE_STATUS.DRAFT,
            applicationFor: applicationForSelf === "yes" ? "self" : applicationForSelf === "" ? "" : "dependent",
          };
          dispatch(updateApplication(updateApplicationData, `update workforce application`));
        } else if (nextStep === 1) {
          const createApplicationData = {
            workforceEmployeeId: employeeData?.id || reduxState.core.user.id || "",
            company: formData?.workforceEmployee?.company?.id,
            factory:
              formData?.workforceEmployee?.factory?.id || formData?.deceasedWorkerInfo?.factory?.id || formData?.factory
                ? decodeId(formData?.workforceEmployee?.factory?.id || formData?.deceasedWorkerInfo?.factory?.id || formData?.factory?.id)
                : null,
            organizationType: formData.organizationType,
            applicationType: formData.applicationType,
            grantAmount: formData?.employeeAccidentInfo.grantAmount,
            employeeDesignationInfo: JSON.stringify(formData?.employeeDesignationInfo),
            employeeBankInfo: JSON.stringify(formData?.employeeBankInfo),
            employeeApplicantInfo:
              JSON.stringify(formData.workforceApplicant).replace(/\\/g, "").replace(/"{/g, "{").replace(/}"/g, "}") ||
              JSON.stringify(parsedApplicationData?.workforceApplicant).replace(/\\/g, "").replace(/"{/g, "{").replace(/}"/g, "}"),
            employeeDependentInfo:
              JSON.stringify(formData.dependents).replace(/\\/g, "").replace(/"{/g, "{").replace(/}"/g, "}") ||
              JSON.stringify(parsedApplicationData?.employeeDependentInfo).replace(/\\/g, "").replace(/"{/g, "{").replace(/}"/g, "}"),
            employeeAccidentInfo: JSON.stringify(formData?.employeeAccidentInfo),
            metadata: JSON.stringify(formData?.metadata),
            status: WORKFORCE_STATUS.DRAFT,
            applicationFor: applicationForSelf === "yes" ? "self" : applicationForSelf === "" ? "" : "dependent",
          };

          console.log({ createApplicationData });
          if (!parsedApplicationData) {
            const applicationMutation = await formatMutation(
              "createWorkforceApplication",
              formatApplicationeGQL(createApplicationData),
              `Created application `,
            );
            const applicationClientMutationId = applicationMutation.clientMutationId;
            console.log("applicationClientMutationId", applicationClientMutationId);
            await dispatch(createApplication(applicationMutation, `Created workforce application `));

            // await dispatch(fetchApplicationId(modulesManager, applicationClientMutationId));
            const fetchRes = await dispatch(
              fetchInfoIdByClientMutationId(modulesManager, "workforceApplication", applicationClientMutationId, "WORKFORCE_APPLICATION_BY_CLIENT_MUTATION_ID"),
            );
            let applicationgetId = getInfoId(fetchRes, "workforceApplication");
            console.log("hello there", applicationgetId);
            if (!applicationgetId && applicationId) {
              applicationgetId = applicationId;
            }
          } else {
            const updateApplicationData = { id: parsedApplicationData?.id, ...createApplicationData };
            console.log("i am from update", updateApplicationData);
            dispatch(updateApplication(updateApplicationData, `update workforce application `));
          }
        } else if (nextStep === 6) {
          const updateApplicationData = {
            // id: decodeId(applicationId[0]?.id) || parsedApplicationData?.id,
            id: safeApplicationId(applicationId, parsedApplicationData),
            workforceEmployeeId: employeeData?.id || reduxState.core.user.id,
            company: formData?.workforceEmployee?.company?.id,
            factory:
              formData?.workforceEmployee?.factory?.id || formData?.deceasedWorkerInfo?.factory?.id || formData?.factory
                ? decodeId(formData?.workforceEmployee?.factory?.id || formData?.deceasedWorkerInfo?.factory?.id || formData?.factory?.id)
                : null,
            organizationType: organizationType || parsedApplicationData?.organizationType,
            applicationType: selectedApplicationType || parsedApplicationData?.applicationType,
            grantAmount: formData?.employeeAccidentInfo.grantAmount,
            employeeApplicantInfo:
              JSON.stringify(formData.workforceApplicant).replace(/\\/g, "").replace(/"{/g, "{").replace(/}"/g, "}") ||
              JSON.stringify(parsedApplicationData?.workforceApplicant).replace(/\\/g, "").replace(/"{/g, "{").replace(/}"/g, "}"),
            employeeBankInfo: JSON.stringify(formData.employeeBankInfo) || JSON.stringify(parsedApplicationData?.employeeBankInfo),
            employeeDependentInfo:
              JSON.stringify(formData.dependents).replace(/\\/g, "").replace(/"{/g, "{").replace(/}"/g, "}") ||
              JSON.stringify(parsedApplicationData?.employeeDependentInfo).replace(/\\/g, "").replace(/"{/g, "{").replace(/}"/g, "}"),
            employeeAccidentInfo: JSON.stringify(formData?.employeeAccidentInfo) || JSON.stringify(parsedApplicationData?.employeeAccidentInfo),
            institutionInfo: JSON.stringify(formData.institutionInfo),
            metadata: JSON.stringify(formData.metadata),
            status: WORKFORCE_STATUS.DRAFT,
            applicationFor: applicationForSelf === "yes" ? "self" : applicationForSelf === "" ? "" : "dependent",
          };
          if (uploadDependentFile) {
            await uploadDependentFile.map((file) => {
              const appId = applicationId || formData?.id;
              return dispatch(
                createWorkforceDocument(
                  { ...file, workforceApplicationId: safeApplicationId(applicationId, parsedApplicationData) },
                  `Created workforce document`,
                ),
              );
            });
          }
          await dispatch(updateApplication(updateApplicationData, `update workforce application`)).then((res) => setIsDependentSaved(true));
          if (parsedApplicationData?.id) {
            await dispatch(fetchEmployeeDependent(modulesManager, [`workforceApplication_Id:"${parsedApplicationData?.id}"`]));
          } else {
            await dispatch(fetchEmployeeDependent(modulesManager, [`workforceApplication_Id:"${safeApplicationId(applicationId, parsedApplicationData)}"`]));
          }
        } else {
          const updateApplicationData = {
            // id: decodeId(applicationId[0]?.id) || parsedApplicationData?.id,
            id: safeApplicationId(applicationId, parsedApplicationData),
            workforceEmployeeId: employeeData?.id || reduxState.core.user.id,
            company: formData?.workforceEmployee?.company?.id,
            factory:
              formData?.workforceEmployee?.factory?.id || formData?.deceasedWorkerInfo?.factory?.id || formData?.factory
                ? decodeId(formData?.workforceEmployee?.factory?.id || formData?.deceasedWorkerInfo?.factory?.id || formData?.factory?.id)
                : null,
            organizationType: organizationType || parsedApplicationData?.organizationType,
            applicationType: selectedApplicationType || parsedApplicationData?.applicationType,
            grantAmount: formData?.employeeAccidentInfo.grantAmount,
            employeeBankInfo: JSON.stringify(formData.employeeBankInfo) || JSON.stringify(parsedApplicationData?.employeeBankInfo),
            employeeDependentInfo:
              JSON.stringify(formData.dependents).replace(/\\/g, "").replace(/"{/g, "{").replace(/}"/g, "}") ||
              JSON.stringify(parsedApplicationData?.employeeDependentInfo).replace(/\\/g, "").replace(/"{/g, "{").replace(/}"/g, "}"),
            employeeAccidentInfo: JSON.stringify(formData?.employeeAccidentInfo) || JSON.stringify(parsedApplicationData?.employeeAccidentInfo),
            employeeApplicantInfo:
              JSON.stringify(formData.workforceApplicant).replace(/\\/g, "").replace(/"{/g, "{").replace(/}"/g, "}") ||
              JSON.stringify(parsedApplicationData?.workforceApplicant).replace(/\\/g, "").replace(/"{/g, "{").replace(/}"/g, "}"),
            institutionInfo: JSON.stringify(formData.institutionInfo),
            metadata: JSON.stringify(formData.metadata),
            deceasedWorkerInfo: JSON.stringify(formData.deceasedWorkerInfo)
              .replace(/\\/g, "")
              .replace(/"{/g, "{")
              .replace(/}"/g, "}")
              .replace(/\\\\\\/g, "\\\\"),
            status: WORKFORCE_STATUS.DRAFT,
            applicationFor: applicationForSelf === "yes" ? "self" : applicationForSelf === "" ? "" : "dependent",
          };
          // if (uploadBankFile) {
          //   await uploadBankFile.map((file) => {
          //     const appId = applicationId || formData?.id;
          //     return dispatch(
          //       createWorkforceDocument(
          //         { ...file, workforceApplicationId: safeApplicationId(applicationId, parsedApplicationData) },
          //         `Created workforce document`,
          //       ),
          //     );
          //   });
          // }
          dispatch(updateApplication(updateApplicationData, `update workforce application`));
        }
        return true
      }
    }
    return false
  };

  const handleBack = () => setActiveStep((prevStep) => prevStep - 1);

  const handleArrayFieldChange = (fieldKey, index, key, value) => {
    setFormData((prev) => {
      const items = Array.isArray(prev[fieldKey]) ? [...prev[fieldKey]] : [];
      const currentItem = items[index] || {};
      const nextValue = typeof value === "function" ? value(currentItem[key]) : value;
      items[index] = { ...currentItem, [key]: nextValue };
      return { ...prev, [fieldKey]: items };
    });
  };

  const addArrayFieldItem = (fieldKey, defaultItem = {}) => {
    setFormData((prev) => {
      const items = Array.isArray(prev[fieldKey]) ? [...prev[fieldKey]] : [{}];
      const updated = [...items, defaultItem];
      setExpanded?.(updated.length - 1); // optional chaining
      return { ...prev, [fieldKey]: updated };
    });
  };

  const removeArrayFieldItem = (fieldKey, index) => {
    setFormData((prev) => {
      const items = Array.isArray(prev[fieldKey]) ? [...prev[fieldKey]] : [];
      const updated = items.filter((_, i) => i !== index);
      return { ...prev, [fieldKey]: updated };
    });
  };

  const handleSubmit = async () => {
    if (uploadDependentFile && uploadDependentFile.length > 0) {
      await Promise.all(
        uploadDependentFile.map((file) =>
          dispatch(
            createWorkforceDocument({ ...file, workforceApplicationId: safeApplicationId(applicationId, parsedApplicationData) }, `Created workforce document`),
          ),
        ),
      );
    }
    if (uploadBankFile) {
      await Promise.all( uploadBankFile.map((file) => {
        return dispatch(
          createWorkforceDocument({ ...file, workforceApplicationId: safeApplicationId(applicationId, parsedApplicationData) }, `Created workforce document`),
        );
      }))
    }
    await Promise.all(
      (uploadFile || []).map((file) =>
        dispatch(
          createWorkforceDocument({ ...file, workforceApplicationId: safeApplicationId(applicationId, parsedApplicationData) }, `Created workforce document `),
        ),
      ),
    );
    const submittedBy =
      user_type === WORKFORCE_USER_TYPE.APPLICANT ? "applicant" : user_type === WORKFORCE_USER_TYPE.FACTORY_ADMIN ? "factory_admin" : "UNKNOWN";
    const updateApplicationData = {
      // id: decodeId(applicationId[0]?.id) || parsedApplicationData?.id,
      id: safeApplicationId(applicationId, parsedApplicationData),
      workforceEmployeeId: safeDecodeId(formData?.workforceEmployee.id) || safeDecodeId(parsedApplicationData?.workforceEmployee?.id),
      company: formData?.workforceEmployee?.company?.id,
      factory:
        formData?.workforceEmployee?.factory?.id || formData?.deceasedWorkerInfo?.factory?.id || formData?.factory
          ? decodeId(formData?.workforceEmployee?.factory?.id || formData?.deceasedWorkerInfo?.factory?.id || formData?.factory?.id)
          : null,
      organizationType: organizationType || parsedApplicationData?.organizationType,
      applicationType: selectedApplicationType || parsedApplicationData?.applicationType,
      grantAmount: formData?.employeeAccidentInfo.grantAmount,
      employeeBankInfo: JSON.stringify(formData.employeeBankInfo) || JSON.stringify(parsedApplicationData?.employeeBankInfo),
      employeeApplicantInfo:
        JSON.stringify(formData.workforceApplicant).replace(/\\/g, "").replace(/"{/g, "{").replace(/}"/g, "}") ||
        JSON.stringify(parsedApplicationData?.workforceApplicant).replace(/\\/g, "").replace(/"{/g, "{").replace(/}"/g, "}"),
      employeeDependentInfo:
        JSON.stringify(formData.dependents).replace(/\\/g, "").replace(/"{/g, "{").replace(/}"/g, "}") ||
        JSON.stringify(parsedApplicationData?.employeeDependentInfo).replace(/\\/g, "").replace(/"{/g, "{").replace(/}"/g, "}"),
      employeeAccidentInfo: JSON.stringify(formData?.employeeAccidentInfo) || JSON.stringify(parsedApplicationData?.employeeAccidentInfo),
      institutionInfo: JSON.stringify(formData.institutionInfo),
      metadata: JSON.stringify(formData.metadata),
      deceasedWorkerInfo: JSON.stringify(formData.workforceEmployee)
        .replace(/\\/g, "")
        .replace(/"{/g, "{")
        .replace(/}"/g, "}")
        .replace(/\\\\\\/g, "\\\\"),
      status: WORKFORCE_STATUS.NEW,
      applicationFor: applicationForSelf === "yes" ? "self" : applicationForSelf === "" ? "" : "dependent",

      submittedBy,
    };
    console.log("hello i am from submit", updateApplicationData);
    await dispatch(updateApplication(updateApplicationData, `update workforce application `));
    dispatch(resetAllUploadState());
    // dispatch(createApplicationMovement(createApplicationMovementData, `create workforce movement`));
  };

  if (showPreview) {
    return (
      <div>
        <ApplicationViewPage application={formData} language={"fr"} />
        <div className={classes.buttonContainer}>
          <Button
            variant="outlined"
            color="error"
            onClick={() => {
              setShowPreview(false);
            }}
          >
            <FormattedMessage module="workforce" id="workforce.back" />
          </Button>
          <Button
            variant="contained"
            color="primary"
            onClick={() => {
              setShowPreview(false);
              setShowVerifyNid(true);
            }}
          >
            <FormattedMessage module="workforce" id="workforce.submit" />
          </Button>
        </div>
      </div>
    );
  }

  if (showVerifyNid) {
    return (
      <div className={classes.container}>
        <Paper className={classes.paper} elevation={0}>
          <NidVerification formData={formData} nidOrBcn={nidOrBcn} setDisableConfirmSubmit={setDisableConfirmSubmit} />
          <div className={classes.buttonContainer}>
            <Button
              variant="contained"
              color="primary"
              // disabled={disableConfirmSubmit}
              onClick={async() => {
                // setIsSubmitted(true);
                await handleSubmit();
                setShowVerifyNid(false);
                setIsSubmitted(true)
              }}
            >
              <FormattedMessage module="workforce" id="workforce.confirm.submit" />
            </Button>
          </div>
        </Paper>
      </div>
    );
  }

  if (isSubmitted) {
    return <ApplicationFormSubmitted />;
  }

  console.log({ tazwer: formData });
  console.log({ fahimTazwer: uploadFile });

  return (
    <div className={classes.container}>
      <Paper className={classes.paper} elevation={0}>
        <Stepper activeStep={activeStep} alternativeLabel style={{ padding: "0px" }}>
          {steps.map((label) => (
            <Step key={label}>
              <StepLabel>
                <FormattedMessage module="workforce" id={label} />
              </StepLabel>
            </Step>
          ))}
        </Stepper>
        <Box mt={0} ref={stepRef}>
          {activeStep === 0 ? (
            <ApplicationReason
              modulesManager={modulesManager}
              handleChange={(key, value) => handleChange(key, value, "metadata")}
              formData={formData}
              setDeathType={setDeathType}
              deathType={deathType}
              errors={errors}
            />
          ) : activeStep === 1 ? (
            <Box mt={0}>
              <ApplicantDetailsForm
                handleChange={(key, value) => handleChange(key, value, "workforceApplicant")}
                formData={formData}
                setNidOrBcn={setNidOrBcn}
                nidOrBcn={nidOrBcn}
                errors={errors}
              />
            </Box>
          ) : activeStep === 2 ? (
            <Box mt={0}>
              <EmployeeDetailsForm
                handleChange={(key, value) => handleChange(key, value, "workforceEmployee")}
                formData={formData}
                setNidOrBcn={setNidOrBcn}
                nidOrBcn={nidOrBcn}
                errors={errors}
              />
            </Box>
          ) : activeStep === 3 ? (
            <Box mt={0}>
              <EmployeeLocationForm handleChange={(key, value) => handleChange(key, value, "workforceEmployee")} formData={formData} />
            </Box>
          ) : activeStep === 4 ? (
            <Box mt={0}>
              <WorkerExtraInfo handleChange={(key, value) => handleChange(key, value, "institutionInfo")} formData={formData} errors={errors} />
            </Box>
          ) : activeStep === 5 ? (
            <Box mt={0}>
              <EmployeeDependentForm
                applicationType={formData.applicationType}
                dependents={formData.dependents}
                handleChange={(index, key, value) => handleArrayFieldChange("dependents", index, key, value)}
                addItem={() => addArrayFieldItem("dependents", { fullName: "", relationship: "" })}
                removeItem={(index) => removeArrayFieldItem("dependents", index)}
                expanded={expanded}
                setExpanded={setExpanded}
                formdata={formData}
                errors={errors}
              />
            </Box>
          ) : (
            <Box mt={0}>
              {!isDependentSaved ? (
                <b>loading ...</b>
              ) : (
                <EmployeeAccountInfoForm
                  formdata={formData}
                  accounts={formData.employeeBankInfo}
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
                  applicationId={applicationId}
                  errors={errors}
                />
              )}
            </Box>
          )}
        </Box>
        <Box>
          {activeStep === steps.length - 1 && (
            <Box>
              <FormControlLabel
                control={<Checkbox checked={acknowledged} onChange={(e) => setAcknowledged(e.target.checked)} style={{ color: "blue" }} />}
                label={<Typography variant="body2">{<FormattedMessage id="workforce.application.acknowledgement.text" module="workforce" />}</Typography>}
              />
            </Box>
          )}
          <div className={classes.buttonContainer}>
            {activeStep > 0 && (
              <Button onClick={handleBack} variant="outlined">
                <FormattedMessage module="workforce" id="workforce.back" />{" "}
              </Button>
            )}
            {activeStep < steps.length - 1 ? (
              <Button variant="contained" color="primary" onClick={handleNext}>
                <FormattedMessage module="workforce" id="workforce.save.next" />
              </Button>
            ) : (
              <Button variant="contained" color="primary" disabled={!acknowledged} onClick={async () => {
                const isSuccess = await handleNext();
                if (isSuccess) setShowPreview(true);
              }}>
                <FormattedMessage module="workforce" id="workforce.submit" />
              </Button>
            )}
          </div>
        </Box>
      </Paper>
      <CustomSnackbar
        open={showErrorSnackbar} // Use the new state
        onClose={() => setShowErrorSnackbar(false)} // Allow it to close
        type="error"
        message={<FormattedMessage id="core.error.generel" module="workforce" />}
        duration={4000}
      />
      <CustomSnackbar
        open={showDuplicateError}
        onClose={() => setShowDuplicateError(false)}
        type="error"
        message={<FormattedMessage id="workforce.application.duplicate.found" module="workforce" />}
        duration={5000}
      />
      {/* Loading Modal */}
      <Dialog open={isNavigationBlocked} onClose={() => {}} disableBackdropClick disableEscapeKeyDown maxWidth="sm" fullWidth>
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
    </div>
  );
};

export default DeadlyGrantForm;
