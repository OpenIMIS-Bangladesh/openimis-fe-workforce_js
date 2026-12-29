import React, { useState, useEffect, useRef } from "react";
import { makeStyles } from "@material-ui/core/styles";
import { Button, Stepper, Step, StepLabel, Paper, Box, Checkbox, Grid, Typography, FormControlLabel } from "@material-ui/core";
import { useModulesManager, formatMutation, decodeId, FormattedMessage, useTranslations } from "@openimis/fe-core";
import { useSelector, useDispatch } from "react-redux";
import FileUploader from "../../../pickers/FileUploader";
import EmployeeDetailsForm from "../EmployeeDetailsForm";
import EmployeeDetailsForm2 from "../EmployeeDetailsForm2";
import EmployeeLocationForm from "../EmployeeLocationForm";
import EmployeeDependentForm from "../EmployeeDependentForm";
import EmployeeMaternalInfoForm from "../EmployeeMaternalInfoForm";
import {
  createApplication,
  createWorkforceDocument,
  createWorkforceEmployee,
  fetchApplicationId,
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
import PreviewDetails from "../../../components/application-forms/PreviewDetails";
import NidVerification from "../../../components/application-forms/NidVerification";
import { getParsedApplication, isAtLeast18YearsOld, safeApplicationId, safeDecodeId, validateMandatoryBankDocumentsForAccounts, validateMandatoryDocuments, validateRequiredFields } from "../../../utils/utils";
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
    padding: theme.spacing(1),
    width: 700,
  },
  buttonContainer: {
    marginTop: theme.spacing(2),
    display: "flex",
    justifyContent: "flex-end",
    gap: theme.spacing(1),
  },
}));

const MaternalGrantForm = ({ workforceFactoryId, organizationType, selectedApplicationType, applicationForSelf, selectedFactory, parsedApplicationData }) => {
  const employeeData = useSelector((state) => state.workforce["workforceEmployee"]);

  const modulesManager = useModulesManager();
  const { formatMessage } = useTranslations("workforce");
  const stepRef = useRef(null);
  const [errors, setErrors] = useState({});
  const [acknowledged, setAcknowledged] = useState(false);
  const applicationId = useSelector((state) => state.workforce["fetchedApplicationIdByClientMutationId"] ?? []);
  const classes = useStyles();
  const dispatch = useDispatch();
  const [activeStep, setActiveStep] = useState(0);
  const [expanded, setExpanded] = useState(0);

  const [isSubmitted, setIsSubmitted] = useState(false);
  const [showVerifyNid, setShowVerifyNid] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [showErrorSnackbar, setShowErrorSnackbar] = useState(false);
  const reduxState = useSelector((state) => state);
  const [disableConfirmSubmit, setDisableConfirmSubmit] = useState(false);
  const documentType = useSelector((state) => state.workforce.documentType);
  const uploadFile = useSelector((state) => state.workforce.uploadFile);
  const uploadBankFile = useSelector((state) => state.workforce.uploadBankFile);
  useDraftTempDocumentSync(applicationId, parsedApplicationData);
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
    company: null,
    factory: selectedFactory || null,
    workforceFactoryId: workforceFactoryId || "",
    isSubmitted: "no",
    organizationType: "",
    applicationType: "",
    applicationForSelf: applicationForSelf,

    employeeBankInfo: [{}],
    employeeAccidentInfo: {},
    id: "",
  });

  const [nidOrBcn, setNidOrBcn] = useState({
    nid: formData?.workforceEmployee?.nid || "",
    birthCertificateNo: formData?.workforceEmployee?.birthCertificateNo,
  });

  useEffect(() => {
    if (applicationId && applicationId.length > 0 && applicationId[0]?.id) {
      setFormData((prev) => ({
        ...prev,
        applicationId: applicationId[0].id,
      }));
    }
  }, [applicationId]);
  // Fetch employee data based on username
  const fetchEmployeeWithUser = () => {
    if (reduxState.workforce.selectedEmployee) {
      dispatch(fetchWorkforceEmployee(modulesManager, [`id: "${decodeId(reduxState.workforce.selectedEmployee.id)}"`]));
    } else {
      dispatch(fetchWorkforceEmployee(modulesManager, [`relatedUser_LoginName_Iexact: "${reduxState.core.user.username}"`]));
    }
  };

  useEffect(() => {
    if (reduxState.core.user.username) {
      fetchEmployeeWithUser();
    }
  }, [reduxState.core.user.username]);

  useEffect(() => {
    if (!employeeData?.id) return
      // When employeeData is fetched, set it into the form state
      setFormData({
        id: parsedApplicationData?.id || "",
        workforceEmployee: {
          id: employeeData?.id || reduxState.core.user.id || "",
          organization: employeeData?.organization||"",
          nameEn: employeeData?.firstNameEn || "",
          nameBn: employeeData?.firstNameBn || "",
          lastNameEn: " ",
          position: employeeData?.position || "",
          fatherNameEn: employeeData?.fatherNameEn || "",
          fatherNameBn: employeeData?.fatherNameBn || "",
          motherNameEn: employeeData?.motherNameEn || "",
          motherNameBn: employeeData?.motherNameBn || "",
          spouseNameEn: employeeData?.spouseNameEn || "",
          spouseNameBn: employeeData?.spouseNameBn || "",
          phoneNumber: employeeData?.phoneNumber || "",
          email: employeeData?.email || "",
          citizenship: employeeData?.citizenship || "",
          birthDate: employeeData?.birthDate || "",
          deathDate: employeeData?.deathDate || "",
          joinDate: employeeData?.joinDate || "",
          nid: employeeData?.nid || "",
          birthCertificateNo: employeeData?.birthCertificateNo || "",
          insuranceNumber: employeeData?.insuranceNumber || "",
          lifeStatus: employeeData?.lifeStatus || "",
          gender: employeeData?.gender || "",
          maritalStatus: employeeData?.maritalStatus || "",
          monthlyEarning: employeeData?.monthlyEarning || "",
          uploadedNidFile: employeeData?.uploadedNidFile || [],
          uploadedBirthCertificateFile: employeeData?.uploadedBirthCertificateFile || [],
          permanentAddress: employeeData?.permanentAddress || "",
          permanentLocation: employeeData?.permanentLocation || "",
          presentLocation: employeeData?.presentLocation || "",
          presentAddress: employeeData?.presentAddress || "",
        },
        company: employeeData?.company || formData?.workforceEmployee?.company?.id || null,
        factory:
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
        institutionInfo: parsedApplicationData?.institutionInfo || employeeData?.institutionInfo || {},
        dependents: parsedApplicationData?.employeeDependentInfo || employeeData?.dependents || [{}],
        employeeBankInfo: parsedApplicationData?.employeeBankInfo || employeeData?.employeeBankInfo || [{}],
        employeeAccidentInfo: parsedApplicationData?.employeeAccidentInfo || employeeData?.employeeAccidentInfo || {},
        metadata: parsedApplicationData?.metadata || employeeData?.metadata || {},
      });
    // }
  }, [employeeData?.id, parsedApplicationData,user_type]); // Trigger this useEffect when `employeeData` changes.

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
    console.log(activeStep);
    const newErrors = validateRequiredFields(stepRef, formatMessage, formData);
    delete newErrors?.documents;
    const isBankStep = (organizationType === "eis" && activeStep === 2) || (organizationType !== "eis" && activeStep === 3);
    const isDetailsStep = activeStep === 0;
    const isTreatmentStep = (organizationType === "eis" && activeStep === 3) || (organizationType !== "eis" && activeStep === 4);
    const isDocumentStep = isDetailsStep || isBankStep || isTreatmentStep;

    let documentValidation = { isValid: true, errors: null };
    const BANK_DOC = "applicants bank check copy";

    if (isBankStep) {
      const bankDocsConfig = (documentType || []).filter((doc) => doc.documentType === BANK_DOC);
      documentValidation = validateMandatoryBankDocumentsForAccounts(bankDocsConfig, uploadBankFile || [], formData.employeeBankInfo || []);
    } else if (isDetailsStep || isTreatmentStep) {
      const generalDocsConfig = (documentType || []).filter((doc) => doc.documentType !== BANK_DOC);
      documentValidation = validateMandatoryDocuments(generalDocsConfig, uploadFile || []);
    }

    if (isDocumentStep && !documentValidation.isValid) {
      newErrors.documents = documentValidation.errors;
    }

    const hasErrors = Object.keys(newErrors).length > 0;
    setShowErrorSnackbar(hasErrors);
    console.log({ newErrors });
    setErrors(newErrors);

    if (Object.keys(newErrors).length === 0) {
      const nextStep = activeStep + 1;
      if (nextStep === 1 && !isAtLeast18YearsOld(formData?.workforceEmployee?.birthDate)&& !isAtLeast18YearsOld(formData?.metadata?.spouseBirthDate)) {
        let fakeErrors = { ...newErrors, rdmp: "core.error.workerAge" };
        setErrors(fakeErrors);
        console.log({ fakeErrors });
        return false
      } else {
        if (nextStep < steps.length) {
          setActiveStep(nextStep);
        }
        if (nextStep === 1 || nextStep === 2) {
          // const nidValue = formData?.workforceEmployee?.nid;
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
          console.log("Update Submitting formData:", workforceEmployeeData);
          await dispatch(updateWorkforceEmployee(workforceEmployeeData, `Update Workforce Employee ${workforceEmployeeData.nameEn}`));
        } else if ((nextStep === 3 && formData.organizationType === "cf") || (nextStep === 4 && formData.organizationType === "blwf")) {
          console.log("Create application formData:", formData);
          const createApplicationData = {
            workforceEmployeeId: formData?.workforceEmployee?.id || parsedApplicationData?.workforceEmployee?.id,
            company: formData?.workforceEmployee?.company?.id,
            factory: formData?.factory?.id ? safeDecodeId(formData?.factory?.id) : null,
            organizationType: formData.organizationType,
            applicationType: formData.applicationType,
            grantAmount: formData?.employeeAccidentInfo.grantAmount,
            institutionInfo: JSON.stringify(formData.institutionInfo),
            employeeDesignationInfo: JSON.stringify(formData.employeeDesignationInfo),
            employeeBankInfo: JSON.stringify(formData.employeeBankInfo),
            employeeDependentInfo: JSON.stringify(formData?.dependents),
            employeeAccidentInfo: JSON.stringify(formData?.employeeAccidentInfo),
            metadata: JSON.stringify(formData.metadata),
            status: WORKFORCE_STATUS.DRAFT,
            applicationFor: applicationForSelf === "yes" ? "self" : "dependent",
          };

          console.log({ createApplicationData });
          if (!parsedApplicationData) {
            const applicationMutation = formatMutation("createWorkforceApplication", formatApplicationeGQL(createApplicationData), `Created application`);
            const applicationClientMutationId = applicationMutation.clientMutationId;
            console.log("applicationClientMutationId", applicationClientMutationId);
            await dispatch(createApplication(applicationMutation, `Created workforce application `));

            await dispatch(fetchApplicationId(modulesManager, applicationClientMutationId));
          } else {
            const updateApplicationData = {
              id: parsedApplicationData?.id,
              ...createApplicationData,
            };
            console.log("i am from update", updateApplicationData);
            dispatch(updateApplication(updateApplicationData, `update workforce application ${formData.firstNameEn}`));
          }
        } else {
          // console.clear();
          console.log(applicationId);
          const updateApplicationData = {
            id: safeApplicationId(applicationId, parsedApplicationData),
            workforceEmployeeId: formData?.workforceEmployee.id || parsedApplicationData?.workforceEmployee?.id,
            company: formData?.workforceEmployee?.company?.id,
            factory: formData?.factory?.id ? safeDecodeId(formData?.factory?.id) : null,
            organizationType: organizationType || parsedApplicationData?.organizationType,
            applicationType: selectedApplicationType || parsedApplicationData?.applicationType,
            grantAmount: formData?.employeeAccidentInfo.grantAmount,
            employeeBankInfo: JSON.stringify(formData.employeeBankInfo) || JSON.stringify(parsedApplicationData?.employeeBankInfo),
            employeeDependentInfo:
              JSON.stringify(formData?.dependents).replace(/\\/g, "").replace(/"{/g, "{").replace(/}"/g, "}") ||
              JSON.stringify(parsedApplicationData?.employeeDependentInfo).replace(/\\/g, "").replace(/"{/g, "{").replace(/}"/g, "}"),
            employeeAccidentInfo: JSON.stringify(formData?.employeeAccidentInfo) || JSON.stringify(parsedApplicationData?.employeeAccidentInfo),
            metadata: JSON.stringify(formData.metadata),
            institutionInfo: JSON.stringify(formData.institutionInfo),
            status: WORKFORCE_STATUS.DRAFT,
            applicationFor: applicationForSelf === "yes" ? "self" : "dependent",
          };

          console.log("i am from accident info", updateApplicationData);
          dispatch(updateApplication(updateApplicationData, `update workforce application ${formData.firstNameEn}`));
        }
      }
      return true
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
    console.log({ tazwer: formData });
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
      id: safeApplicationId(applicationId, parsedApplicationData),
      workforceEmployeeId: formData?.workforceEmployee.id || parsedApplicationData?.workforceEmployee?.id,
      company: formData?.workforceEmployee?.company?.id,
      factory: formData?.factory?.id ? safeDecodeId(formData?.factory?.id) : null,
      organizationType: organizationType || parsedApplicationData?.organizationType,
      applicationType: selectedApplicationType || parsedApplicationData?.applicationType,
      grantAmount: formData?.employeeAccidentInfo.grantAmount,
      institutionInfo: JSON.stringify(formData.institutionInfo),
      employeeBankInfo: JSON.stringify(formData.employeeBankInfo) || JSON.stringify(parsedApplicationData?.employeeBankInfo),
      employeeDependentInfo:
        JSON.stringify(formData?.dependents).replace(/\\/g, "").replace(/"{/g, "{").replace(/}"/g, "}") ||
        JSON.stringify(parsedApplicationData?.employeeDependentInfo).replace(/\\/g, "").replace(/"{/g, "{").replace(/}"/g, "}"),
      employeeAccidentInfo: JSON.stringify(formData?.employeeAccidentInfo) || JSON.stringify(parsedApplicationData?.employeeAccidentInfo),
      metadata: JSON.stringify(formData.metadata),
      applicationFor: applicationForSelf === "yes" ? "self" : "dependent",
      status: WORKFORCE_STATUS.NEW,
      submittedBy,
    };

    // const createApplicationMovementData = {
    //   applicationId: safeApplicationId(applicationId, parsedApplicationData),
    //   status: WORKFORCE_STATUS.NEW,
    //   note: "একটি নতুন আবেদন করা হয়েছে",
    //   applicationFromId: reduxState.core?.user?.i_user?.id,
    //   applicationToId: 165,
    //   toRoleId: 25,
    // applicationToId: user_type === WORKFORCE_USER_TYPE.FACTORY_ADMIN ? 165 : user_type === WORKFORCE_USER_TYPE.BLWF_DOL_DIFE ? 210 : null,
    // toRoleId: user_type === WORKFORCE_USER_TYPE.FACTORY_ADMIN ? 25 : user_type === WORKFORCE_USER_TYPE.BLWF_DOL_DIFE ? 51 : null,
    // };
    console.log("hello i am from submit", updateApplicationData);
    await dispatch(updateApplication(updateApplicationData, `update workforce application `));
    dispatch(resetAllUploadState());
    // dispatch(createApplicationMovement(createApplicationMovementData, `create workforce movement`));
  };

  const steps = [
    {
      label: "workforce.application.steps.employeeDetails",
      content: (
        <EmployeeDetailsForm
          handleChange={(key, value) => handleChange(key, value, "workforceEmployee")}
          setFormData={handleChange}
          setNidOrBcn={setNidOrBcn}
          nidOrBcn={nidOrBcn}
          formData={formData}
          errors={errors}
        />
      ),
    },
    {
      label: "workforce.application.steps.location",
      content: <EmployeeLocationForm handleChange={(key, value) => handleChange(key, value, "workforceEmployee")} formData={formData} />,
    },
    ...(formData.organizationType === "blwf"
      ? [
          {
            label: "workforce.application.steps.worker.extraInfo",
            content: <WorkerExtraInfo errors={errors} handleChange={(key, value) => handleChange(key, value, "institutionInfo")} formData={formData} />,
          },
        ]
      : []),
    {
      label: "workforce.application.steps.account.info",
      content: (
        <EmployeeAccountInfoForm
          accounts={formData.employeeBankInfo}
          formdata={formData}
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
          errors={errors}
        />
      ),
    },
    {
      label: "workforce.application.steps.treatment.info",
      content: (
        <EmployeeMaternalInfoForm
          handleChange={(key, value) => handleChange(key, value, "employeeAccidentInfo")}
          formData={formData}
          setFormData={setFormData}
          errors={errors}
        />
      ),
    },
    // {
    //   label: "workforce.application.steps.upload.documents",
    //   content: (
    //     <EmployeeDetailsForm2 handleChange={handleChange} formData={formData} selectedApplicationType={selectedApplicationType}  formStepNo={"workforceDocument"}/>
    //   ),
    // },
  ];

  console.log({ tazwer: reduxState.core.user.id });
  console.log({ fahimTazwer: formData });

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

  return (
    <div className={classes.container}>
      <Paper className={classes.paper} elevation={0}>
        <Stepper activeStep={activeStep} alternativeLabel style={{ padding: "0px" }}>
          {steps.map((step, index) => (
            <Step key={index}>
              <StepLabel>
                <FormattedMessage module="workforce" id={step.label} />
              </StepLabel>
            </Step>
          ))}
        </Stepper>

        <Box mt={0} ref={stepRef}>
          {steps[activeStep].content}
        </Box>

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
              <FormattedMessage module="workforce" id="workforce.back" />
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
              }}
              >
              <FormattedMessage module="workforce" id="workforce.submit" />
            </Button>
          )}
        </div>
      </Paper>
      <CustomSnackbar
        open={showErrorSnackbar} // Use the new state
        onClose={() => setShowErrorSnackbar(false)} // Allow it to close
        type="error"
        message={<FormattedMessage id="core.error.generel" module="workforce" />}
        duration={4000}
      />
    </div>
  );
};

export default MaternalGrantForm;
