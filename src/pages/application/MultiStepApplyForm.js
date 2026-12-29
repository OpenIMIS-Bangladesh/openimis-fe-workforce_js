import React, { useCallback, useEffect, useState } from "react";
import { useModulesManager, formatMutation, decodeId, FormattedMessage, useParams, encodeId } from "@openimis/fe-core";
import { Paper, Button, IconButton, Typography, FormControl, FormControlLabel, Radio, RadioGroup, Snackbar } from "@material-ui/core";
import { makeStyles } from "@material-ui/core/styles";
import MuiAlert from "@material-ui/lab/Alert";
import { useDispatch, useSelector } from "react-redux";
import ArrowBackIcon from "@material-ui/icons/ArrowBack";
import ApplicationTypeSelector from "./ApplicationTypeSelector";
import MedicalAssistanceForm from "./applicationForms/MedicalAssistanceForm";
import MaternalGrantForm from "./applicationForms/MaternalGrantForm";
import MedicalDonationForm from "./applicationForms/MedicalDonationForm";
import DisabilityForm from "./applicationForms/DisabilityForm";
import EducationGrantForm from "./applicationForms/EducationGrantForm";
import FinancialAssistanceForm from "./applicationForms/FinancialAssistanceForm";
import ScholarshipApplicationForm from "./applicationForms/ScholarshipApplicationForm";
import { getParsedApplication, getUserType, isBlwfPath, isEisPath, safeDecodeId } from "../../utils/utils";
import DeadlyGrantForm from "./applicationForms/DeadlyGrantForm";
import {
  fetchApplicationsSummary,
  fetchFactoryEmployee,
  fetchWorkforceEmployeesSummary,
  fetchWorkforceTempDocuments,
  hydrateTempDocuments,
  resetAllUploadState,
  setDraftApplicationId,
} from "../../actions";
import { buildHydrationPayloadFromTempDocs } from "../../utils/draftTempDocumentHelper";
import ConfirmModal from "../../components/application-process/modals/ConfirmModal";
import CustomSnackbar from "../../components/shared/CustomSnackbar";
import { WORKFORCE_USER_TYPE } from "../../constants";

const useStyles = makeStyles((theme) => ({
  container: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
  },
  subPaper: {
    padding: theme.spacing(1),
    width: "100%", // Ensures it doesn't overflow
    maxWidth: 650, // Restrict max width
    margin: "auto", // Centers the Paper component
    minHeight: "fit-content", // Ensures a minimum height
  },
  paper: {
    padding: theme.spacing(1),
    width: "100%",
    minHeight: "fit-content", // Ensures a minimum height
  },
  buttonContainer: {
    marginTop: theme.spacing(2),
    display: "flex",
    justifyContent: "flex-end",
    gap: theme.spacing(1),
  },
  backButtonContainer: {
    display: "flex",
    alignItems: "center",
    marginBottom: theme.spacing(0.5),
  },
  backText: {
    marginLeft: theme.spacing(1),
    fontWeight: "bold",
  },
  title: {
    fontWeight: 800,
  },
  section: {
    marginTop: theme.spacing(1),
  },
}));

const MultiStepApplyForm = ({ workforceFactoryId }) => {
  const classes = useStyles();
  const modulesManager = useModulesManager();
  const { application_uuid } = useParams();
  const dispatch = useDispatch();
  const [parsedApplicationData, setParsedApplicationData] = useState();
  const loggedInUserId = useSelector((state) => state.core?.user?.i_user?.id);
  const user_type = getUserType();
  const [showForm, setShowForm] = useState(false);
  const [applicationForSelf, setApplicationForSelf] = useState("");
  const [organizationType, setOrganizationType] = useState("" || parsedApplicationData?.organizationType);
  const [selectedApplicationType, setSelectedApplicationType] = useState("" || parsedApplicationData?.applicationType);
  const [isApplicationForSelfSelected, setIsApplicationForSelfSelected] = useState(true);
  const [openErrorModal, setOpenErrorModal] = useState(false);
  const [selectedFactory, setSelectedFactory] = useState(null);
  const [factoryId, setFactoryId] = useState(null);
  const reduxState = useSelector((state) => state);
  const userName = reduxState.core.user.username;

  useEffect(() => {
    let cancelled = false;

    const fetchData = async () => {
      dispatch(resetAllUploadState());

      if (!application_uuid) {
        setParsedApplicationData(undefined);
        return;
      }

      const filters = [`id: "${application_uuid}"`];
      const parsedData = await dispatch(getParsedApplication(modulesManager, filters));
      if (cancelled) return;

      setParsedApplicationData(parsedData);

      const decodedAppId = safeDecodeId(parsedData?.id || application_uuid);
      if (decodedAppId) {
        dispatch(setDraftApplicationId(decodedAppId));
        const tempRes = await dispatch(
          fetchWorkforceTempDocuments(modulesManager, [`workforceApplicationId: "${decodedAppId}"`]),
        );
        if (cancelled) return;

        const edges = tempRes?.payload?.data?.workforceTempDocuments?.edges || [];
        const tempDocs = edges.map((edge) => edge?.node).filter(Boolean);
        dispatch(hydrateTempDocuments(buildHydrationPayloadFromTempDocs(tempDocs)));
      }
    };

    fetchData();

    return () => {
      cancelled = true;
    };
  }, [application_uuid, dispatch, modulesManager]);

  useEffect(() => {
    return () => {
      dispatch(resetAllUploadState());
    };
  }, [dispatch]);

  useEffect(() => {
    if (!workforceFactoryId && loggedInUserId && user_type === WORKFORCE_USER_TYPE.FACTORY_ADMIN) {
      const filters = [`relatedUser_Id: "${encodeId(modulesManager, "InteractiveUserGQLType", loggedInUserId)}"`];
      dispatch(fetchFactoryEmployee(modulesManager, filters)).then((res) => {
        const edges = res?.payload?.data?.workforceEmployerEmployees?.edges || [];
        const node = edges[0]?.node;
        const factoryId = node?.workforceFactory?.id || null;
        setFactoryId(factoryId);
        dispatch(fetchWorkforceEmployeesSummary(modulesManager, [`workforceFactoryId:"${factoryId?.id}"`]));
      });
    }
  }, []);

  useEffect(() => {
    if (!parsedApplicationData?.employeeDependentInfo) return;

    const isEmptyDependent = Object.keys(parsedApplicationData.employeeDependentInfo).length === 0;

    setApplicationForSelf(parsedApplicationData?.applicationFor === "dependent" ? "no" : parsedApplicationData?.applicationFor === "self" ? "yes" : "");
    setSelectedApplicationType(parsedApplicationData?.applicationType);
    setOrganizationType(parsedApplicationData?.organizationType);
    setSelectedFactory(parsedApplicationData?.workforceFactory || null);
  }, [parsedApplicationData]);

  const handleSelection = useCallback((applicationType, exportStatus) => {
    setSelectedApplicationType(applicationType);
    if (exportStatus === "yes") {
      setOrganizationType("cf");
    } else if (exportStatus === "no") {
      setOrganizationType("blwf");
    }
  }, []);

  const handleBack = () => {
    setShowForm(false);
    setApplicationForSelf("");
  };

  const handleApplicationFor = (event) => {
    const value = event.target.value;
    setApplicationForSelf(value);
    // setIsApplicationForSelfSelected(false)
    // onSelect(selectedApplicationType, value); // Pass both selections
  };

  const handleNextButtonClicked = () => {
    if (selectedApplicationType === "financialAssistance") {
      // dispatch(
      //   fetchApplicationsSummary(modulesManager, [
      //     `applicationType: "financialAssistance",workforceEmployee_Nid: "${userName}",status:"new",organizationType:"${organizationType}"`,
      //   ]),
      // ).then((res) => {
      //   const data = res?.payload?.data?.workforceApplication?.edges;
      //   if (data && data.length > 0) {
      //     setOpenErrorModal(true);
      //     return;
      //   }
      //   setShowForm(true);
      // });
      setShowForm(true);
    } else {
      setShowForm(true);
    }
  };

  console.log({ selectedFactory });
  console.log({ parsedApplicationData });

  return (
    <div className={classes.container}>
      <Paper className={classes.paper} elevation={3}>
        <CustomSnackbar
          open={openErrorModal}
          onClose={() => setOpenErrorModal(false)}
          type="error"
          message={<FormattedMessage id="workforce.financialAssistance.error.message" module="workforce" />}
        />
        {!showForm ? (
          <>
            {!isEisPath() && !isBlwfPath() && (
              <Typography style={{ color: "#990F02", textAlign: "center", fontWeight: 800, fontSize: "large" }}>
                <FormattedMessage id="workforce.application.company.type" module="workforce" />
              </Typography>
            )}
            <ApplicationTypeSelector
              workforceFactoryId={workforceFactoryId || factoryId}
              modulesManager={modulesManager}
              onSelect={handleSelection}
              selectedApplicationType={selectedApplicationType}
              parsedApplicationData={parsedApplicationData}
              setSelectedFactory={setSelectedFactory}
              selectedFactory={selectedFactory}
            />
            <div className={classes.buttonContainer}>
              <Button
                variant="contained"
                color="primary"
                onClick={() => handleNextButtonClicked()}
                disabled={!selectedApplicationType || !organizationType} // Ensures both are selected
              >
                <FormattedMessage module="workforce" id="workforce.next" />
              </Button>
            </div>
          </>
        ) : selectedApplicationType === "medicalDonation" ? (
          <>
            <div className={classes.backButtonContainer}>
              <IconButton onClick={handleBack} color="primary">
                <ArrowBackIcon />
              </IconButton>
              <Typography variant="body1" className={classes.backText}>
                {/* Back to Application Type */}
                <FormattedMessage module="workforce" id="workforce.back.application.type" />
              </Typography>
            </div>
            {applicationForSelf === "" || isApplicationForSelfSelected ? (
              <Paper className={classes.subPaper} elevation={0}>
                <FormControl component="fieldset">
                  <Typography variant="h6" className={`${classes.title} ${classes.section}`}>
                    {<FormattedMessage id="workforce.application.for" module="workforce" />}
                  </Typography>
                  <RadioGroup value={applicationForSelf} onChange={handleApplicationFor}>
                    <FormControlLabel
                      value="yes"
                      control={<Radio color="primary" />}
                      label={<FormattedMessage id="workforce.application.for.type.self" module="workforce" />}
                    />
                    <FormControlLabel
                      value="no"
                      control={<Radio color="primary" />}
                      label={<FormattedMessage id="workforce.application.for.type.dependent" module="workforce" />}
                    />
                  </RadioGroup>
                </FormControl>
                <div className={classes.buttonContainer}>
                  <Button variant="contained" color="primary" onClick={() => setIsApplicationForSelfSelected(false)}>
                    <FormattedMessage module="workforce" id="workforce.next" />
                  </Button>
                </div>
              </Paper>
            ) : (
              <MedicalDonationForm
                workforceFactoryId={workforceFactoryId}
                modulesManager={modulesManager}
                organizationType={organizationType}
                selectedApplicationType={selectedApplicationType}
                applicationForSelf={applicationForSelf}
                parsedApplicationData={parsedApplicationData}
                selectedFactory={selectedFactory}
              />
            )}
          </>
        ) : selectedApplicationType === "medicalAssistance" ? (
          <>
            <div className={classes.backButtonContainer}>
              <IconButton onClick={handleBack} color="primary">
                <ArrowBackIcon />
              </IconButton>
              <Typography variant="body1" className={classes.backText}>
                {/* Back to Application Type */}
                <FormattedMessage module="workforce" id="workforce.back.application.type" />
              </Typography>
            </div>
            {applicationForSelf === "" || isApplicationForSelfSelected ? (
              <Paper className={classes.subPaper} elevation={0}>
                <FormControl component="fieldset">
                  <Typography variant="h6" className={`${classes.title} ${classes.section}`}>
                    {<FormattedMessage id="workforce.application.for" module="workforce" />}
                  </Typography>
                  <RadioGroup value={applicationForSelf} onChange={handleApplicationFor}>
                    <FormControlLabel
                      value="yes"
                      control={<Radio color="primary" />}
                      label={<FormattedMessage id="workforce.application.for.type.self" module="workforce" />}
                    />
                    <FormControlLabel
                      value="no"
                      control={<Radio color="primary" />}
                      label={<FormattedMessage id="workforce.application.for.type.dependent" module="workforce" />}
                    />
                  </RadioGroup>
                </FormControl>
                <div className={classes.buttonContainer}>
                  <Button variant="contained" color="primary" onClick={() => setIsApplicationForSelfSelected(false)}>
                    <FormattedMessage module="workforce" id="workforce.next" />
                  </Button>
                </div>
              </Paper>
            ) : (
              <MedicalAssistanceForm
                workforceFactoryId={workforceFactoryId}
                modulesManager={modulesManager}
                organizationType={organizationType}
                parsedApplicationData={parsedApplicationData}
                selectedApplicationType={selectedApplicationType}
                applicationForSelf={applicationForSelf}
                selectedFactory={selectedFactory}
              />
            )}
          </>
        ) : selectedApplicationType === "maternityGrant" ? (
          <>
            <div className={classes.backButtonContainer}>
              <IconButton onClick={handleBack} color="primary">
                <ArrowBackIcon />
              </IconButton>
              <Typography variant="body1" className={classes.backText}>
                {/* Back to Application Type */}
                <FormattedMessage module="workforce" id="workforce.back.application.type" />
              </Typography>
            </div>
            {applicationForSelf === "" || isApplicationForSelfSelected ? (
              <Paper className={classes.subPaper} elevation={0}>
                <FormControl component="fieldset">
                  <Typography variant="h6" className={`${classes.title} ${classes.section}`}>
                    {<FormattedMessage id="workforce.application.for" module="workforce" />}
                  </Typography>
                  <RadioGroup value={applicationForSelf} onChange={handleApplicationFor}>
                    <FormControlLabel
                      value="yes"
                      control={<Radio color="primary" />}
                      label={<FormattedMessage id="workforce.application.for.type.self" module="workforce" />}
                    />
                    <FormControlLabel
                      value="no"
                      control={<Radio color="primary" />}
                      label={<FormattedMessage id="workforce.application.for.type.dependent.mother" module="workforce" />}
                    />
                  </RadioGroup>
                </FormControl>
                <div className={classes.buttonContainer}>
                  <Button variant="contained" color="primary" onClick={() => setIsApplicationForSelfSelected(false)}>
                    <FormattedMessage module="workforce" id="workforce.next" />
                  </Button>
                </div>
              </Paper>
            ) : (
              <MaternalGrantForm
                workforceFactoryId={workforceFactoryId}
                modulesManager={modulesManager}
                organizationType={organizationType}
                parsedApplicationData={parsedApplicationData}
                selectedApplicationType={selectedApplicationType}
                applicationForSelf={applicationForSelf}
                selectedFactory={selectedFactory}
              />
            )}
          </>
        ) : selectedApplicationType === "disabilityAssistance" ? (
          <>
            <div className={classes.backButtonContainer}>
              <IconButton onClick={handleBack} color="primary">
                <ArrowBackIcon />
              </IconButton>
              <Typography variant="body1" className={classes.backText}>
                {/* Back to Application Type */}
                <FormattedMessage module="workforce" id="workforce.back.application.type" />
              </Typography>
            </div>
            <DisabilityForm
              workforceFactoryId={workforceFactoryId}
              modulesManager={modulesManager}
              organizationType={organizationType}
              selectedApplicationType={selectedApplicationType}
              parsedApplicationData={parsedApplicationData}
              applicationForSelf={applicationForSelf}
              selectedFactory={selectedFactory}
            />
          </>
        ) : selectedApplicationType === "educationGrant" ? (
          <>
            <div className={classes.backButtonContainer}>
              <IconButton onClick={handleBack} color="primary">
                <ArrowBackIcon />
              </IconButton>
              <Typography variant="body1" className={classes.backText}>
                {/* Back to Application Type */}
                <FormattedMessage module="workforce" id="workforce.back.application.type" />
              </Typography>
            </div>
            {/* {applicationForSelf === "" ? (
              <Paper className={classes.subPaper} elevation={0}>
                <FormControl component="fieldset">
                  <Typography variant="h6" className={`${classes.title} ${classes.section}`}>
                    {<FormattedMessage id="workforce.application.for" module="workforce" />}
                  </Typography>
                  <RadioGroup value={applicationForSelf} onChange={handleApplicationFor}>
                    <FormControlLabel
                      value="yes"
                      control={<Radio color="primary" />}
                      label={<FormattedMessage id="workforce.application.for.type.self" module="workforce" />}
                    />
                    <FormControlLabel
                      value="no"
                      control={<Radio color="primary" />}
                      label={<FormattedMessage id="workforce.application.for.type.dependent.children" module="workforce" />}
                    />
                  </RadioGroup>
                </FormControl>
                <div className={classes.buttonContainer}>
                  <Button variant="contained" color="primary" onClick={() => setIsApplicationForSelfSelected(false)}>
                    <FormattedMessage module="workforce" id="workforce.next" />
                  </Button>
                </div>
              </Paper>
            ) : ( */}
            <EducationGrantForm
              workforceFactoryId={workforceFactoryId}
              modulesManager={modulesManager}
              organizationType={organizationType}
              selectedApplicationType={selectedApplicationType}
              applicationForSelf={applicationForSelf}
              parsedApplicationData={parsedApplicationData}
              selectedFactory={selectedFactory}
            />
            {/* )} */}
          </>
        ) : selectedApplicationType === "financialAssistance" ? (
          <>
            <div className={classes.backButtonContainer}>
              <IconButton onClick={handleBack} color="primary">
                <ArrowBackIcon />
              </IconButton>
              <Typography variant="body1" className={classes.backText}>
                {/* Back to Application Type */}
                <FormattedMessage module="workforce" id="workforce.back.application.type" />
              </Typography>
            </div>
            <FinancialAssistanceForm
              workforceFactoryId={workforceFactoryId}
              modulesManager={modulesManager}
              organizationType={organizationType}
              parsedApplicationData={parsedApplicationData}
              selectedApplicationType={selectedApplicationType}
              applicationForSelf={applicationForSelf}
              selectedFactory={selectedFactory}
            />
          </>
        ) : selectedApplicationType === "scholarship" ? (
          <>
            <div className={classes.backButtonContainer}>
              <IconButton onClick={handleBack} color="primary">
                <ArrowBackIcon />
              </IconButton>
              <Typography variant="body1" className={classes.backText}>
                {/* Back to Application Type */}
                <FormattedMessage module="workforce" id="workforce.back.application.type" />
              </Typography>
            </div>
            {applicationForSelf === "" || isApplicationForSelfSelected ? (
              <Paper className={classes.subPaper} elevation={0}>
                <FormControl component="fieldset">
                  <Typography variant="h6" className={`${classes.title} ${classes.section}`}>
                    {<FormattedMessage id="workforce.application.for" module="workforce" />}
                  </Typography>
                  <RadioGroup value={applicationForSelf} onChange={handleApplicationFor}>
                    <FormControlLabel
                      value="yes"
                      control={<Radio color="primary" />}
                      label={<FormattedMessage id="workforce.application.for.type.self" module="workforce" />}
                    />
                    <FormControlLabel
                      value="no"
                      control={<Radio color="primary" />}
                      label={<FormattedMessage id="workforce.application.for.type.dependent.children" module="workforce" />}
                    />
                  </RadioGroup>
                </FormControl>
                <div className={classes.buttonContainer}>
                  <Button variant="contained" color="primary" onClick={() => setIsApplicationForSelfSelected(false)}>
                    <FormattedMessage module="workforce" id="workforce.next" />
                  </Button>
                </div>
              </Paper>
            ) : (
              <ScholarshipApplicationForm
                workforceFactoryId={workforceFactoryId}
                modulesManager={modulesManager}
                organizationType={organizationType}
                selectedApplicationType={selectedApplicationType}
                applicationForSelf={applicationForSelf}
                parsedApplicationData={parsedApplicationData}
                selectedFactory={selectedFactory}
              />
            )}
          </>
        ) : selectedApplicationType === "deadlyGrant" ? (
          <>
            <div className={classes.backButtonContainer}>
              <IconButton onClick={handleBack} color="primary">
                <ArrowBackIcon />
              </IconButton>
              <Typography variant="body1" className={classes.backText}>
                {/* Back to Application Type */}
                <FormattedMessage module="workforce" id="workforce.back.application.type" />
              </Typography>
            </div>
            <DeadlyGrantForm
              workforceFactoryId={workforceFactoryId}
              modulesManager={modulesManager}
              organizationType={organizationType}
              parsedApplicationData={parsedApplicationData}
              selectedApplicationType={selectedApplicationType}
              applicationForSelf={applicationForSelf}
              selectedFactory={selectedFactory}
            />
          </>
        ) : (
          <div>Please select an application type</div>
        )}
      </Paper>
    </div>
  );
};

export default MultiStepApplyForm;
