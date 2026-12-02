import React, { useState, useEffect } from "react";
import { Modal, Box, Typography, Button, Grid, Divider, Paper, FormControl, FormControlLabel, Radio, RadioGroup, Checkbox, Select, MenuItem } from "@material-ui/core";
import { useModulesManager, formatMutation, decodeId, FormattedMessage, useHistory, historyPush } from "@openimis/fe-core";
import { makeStyles } from "@material-ui/core/styles";
import DistrictOfficePicker from "../../../pickers/DistrictOfficePicker";
import EmployeePicker from "../../../pickers/EmployeePicker";
import { useSelector, useDispatch } from "react-redux";
import { fetchApplication, updateApplication, createApplicationMovement, fetchWorkforceDocument } from "../../../actions";
import { WORKFORCE_STATUS } from "../../../constants";
import { forwardToAssociation } from "../../../utils/workforceForwardRevertActions";

const useStyles = makeStyles((theme) => ({
  modalContainer: {
    position: "absolute",
    top: "50%",
    left: "50%",
    transform: "translate(-50%, -50%)",
    width: 700,
    maxHeight: "90vh",
    backgroundColor: theme.palette.background.paper,
    borderRadius: theme.spacing(1.5),
    boxShadow: theme.shadows[5],
    padding: theme.spacing(4),
    overflowY: "auto",
  },
  closeButton: {
    position: "absolute",
    top: theme.spacing(1),
    right: theme.spacing(1),
    minWidth: 0,
    padding: theme.spacing(0.5, 1),
    fontSize: "1.2rem",
  },
  sectionPaper: {
    padding: theme.spacing(3),
    marginBottom: theme.spacing(3),
    borderRadius: theme.spacing(1),
    backgroundColor: theme.palette.grey[50],
  },
  buttonGroup: {
    marginTop: theme.spacing(3),
    display: "flex",
    justifyContent: "flex-end",
    gap: theme.spacing(2),
  },
  responseMessage: {
    marginBottom: theme.spacing(2),
    fontWeight: 600,
  },
}));

const ForwardApplicationFactoryAdminModal = ({ open, onClose, selectedApplication, selectedApplicationIds, onSubmitForward, organizationEmployee, roles }) => {
  const classes = useStyles();
  const dispatch = useDispatch();
  const modulesManager = useModulesManager();
  const history = useHistory();
  const [editorContent, setEditorContent] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [serverResponse, setServerResponse] = useState(null);
  const [officeType, setOfficeType] = useState("");
  const [formData, setFormData] = useState(null);
  const loggedInUserId = useSelector((state) => state.core?.user?.i_user?.id);
  const userRights = useSelector((state) => state.core.user.i_user.rights);
  console.log({ userRights });
  useEffect(() => {
    if (!open) {
      setEditorContent("");
      setSubmitting(false);
      setServerResponse(null);
      setFormData(null);
    }
    if (selectedApplication) {
      return dispatch(fetchApplication(modulesManager, [`id: "${decodeId(selectedApplication?.id)}"`]));
    }
  }, [open]);

  const data = useSelector((state) => state.workforce[`application`] ?? []);

  console.log({ selectedApplicationIds });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    const payload = {
      comment: editorContent,
      destinationOffice: formData,
    };
  };

  const handleForward = async () => {
    const forwarded = await forwardToAssociation({
      selectedApplicationIds,
      formData,
      loggedInUserId,
      updateApplication,
      createApplicationMovement,
      dispatch,
      setServerResponse,
      userRights,
      modulesManager,
      fetchWorkforceDocument,
      roles,
      history,
      historyPush,
    });
    if (forwarded) {
      onClose();
      historyPush(modulesManager, history, "route.home");
    }
    //     for (const encodedId of selectedApplicationIds) {

    //   const updateApplicationData = {
    //       id: decodeId(encodedId?.id),
    //       status:WORKFORCE_STATUS.FORWARD_TO_ASSOCIATION,
    //       associationType: formData?.association,
    //   };

    //   const createApplicationMovementData = {
    //       applicationId: decodeId(encodedId?.id),
    //       status: WORKFORCE_STATUS.FORWARD_TO_ASSOCIATION,
    //       note: "অ্যাসোসিয়েশনের কাছে প্রেরণ",
    //       action: "forward_to_association",
    //       applicationFromId: loggedInUserId,
    //       applicationToId: 93,
    //       toRoleId: 31,
    //   };

    //   await dispatch(
    //     updateApplication(updateApplicationData, `update workforce application`)
    //   );

    //   await dispatch(
    //     createApplicationMovement(
    //       createApplicationMovementData,
    //       `create workforce movement`
    //     )
    //   );
    // }
    //   setServerResponse({ status: "SUCCESS", message: "সাবমিশন সফল হয়েছে!" });
  };

  // useEffect(() => {
  //   if (serverResponse?.status === "SUCCESS") {
  //     setTimeout(() => {
  //       // window.location.reload();
  //       // historyPush(modulesManager, history, "/")
  //       history.push("/")
  //     }, 5000);
  //   }
  // }, [serverResponse]);

  // useEffect(() => {
  //   if (serverResponse?.status === "SUCCESS") {
  //     onClose();
  //     // historyPush(modulesManager, history, "/");
  //     history.push("/");
  //   }
  // }, [serverResponse, onClose, history, modulesManager]);

  console.log({ aha: selectedApplication });

  return (
    <Modal open={open} onClose={onClose}>
      <form className={classes.modalContainer}>
        {/* Close button */}
        <Button onClick={onClose} className={classes.closeButton}>
          ✕
        </Button>

        {/* Title */}
        <Typography variant="h5" gutterBottom style={{ fontWeight: "bold", marginTop: 3, textAlign: "center" }}>
          আপনি কি নির্বাচিত আবেদনসমূহ অ্যাসোসিয়েশনের কাছে ফরওয়ার্ড করতে চান?
        </Typography>

        <Typography variant="body1" color="textSecondary" gutterBottom style={{ fontWeight: 600, marginTop: 3, textAlign: "center" }}>
          {/* {selectedApplication
            ? `${selectedApplication.workforceEmployee?.firstNameBn ||
            "আবেদনকারী"
            } এর আবেদন ফরওয়ার্ড করতে চান?`
            : "একটি আবেদন বেছে নিন।"} */}
        </Typography>

        {/* Response message */}
        {serverResponse?.status && (
          <Typography
            className={classes.responseMessage}
            style={{
              color: serverResponse.status === "SUCCESS" ? "green" : "red",
            }}
          >
            {serverResponse.status === "SUCCESS" ? "✅" : "⚠️"} {serverResponse.message}
          </Typography>
        )}

        <Divider style={{ marginBottom: 24 }} />

        {/* Form Fields */}
        {/* <Paper className={classes.sectionPaper} elevation={1}>
          <Grid container spacing={3} style={{ marginTop: 3 }}>
            <Typography
              variant="subtitle1"
              gutterBottom
              style={{
                fontWeight: "bold",
                marginTop: 3,
                textAlign: "center",
              }}
            >
              অ্যাসোসিয়েশন নির্বাচন করুন
            </Typography>
                <Grid item xs={12} sm={12}>
              <FormControl fullWidth>
                <Select
                  labelId="association-label"
                  value={formData?.association || ""}
                  onChange={(e) => setFormData({ ...formData, association: e.target.value })}
                  required
                >
                  <MenuItem value="BGMEA">বিজিএমইএ</MenuItem>
                  <MenuItem value="BKMEA">বিকেএমইএ</MenuItem>
                  <MenuItem value="BEPZA">বেপজা</MenuItem>
                  <MenuItem value="LFMEAB">এলএফএমইএবি</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </Paper> */}

        {/* Action Buttons */}
        <div className={classes.buttonGroup}>
          <Button onClick={onClose} variant="contained" color="secondary">
            বাতিল করুন
          </Button>
          <Button type="button" variant="contained" color="primary" disabled={submitting} onClick={() => handleForward()}>
            {submitting ? "ফরওয়ার্ড করা হচ্ছে..." : "ফরওয়ার্ড করুন"}
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default ForwardApplicationFactoryAdminModal;
