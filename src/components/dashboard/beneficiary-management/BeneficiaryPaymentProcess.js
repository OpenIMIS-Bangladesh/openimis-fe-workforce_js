import React, { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import {
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  CircularProgress,
  Box,
  TextField,
  MenuItem,
  Grid,
  Button,
  Chip,
} from "@material-ui/core";
import ClearAllIcon from "@material-ui/icons/ClearAll";
import SearchIcon from "@material-ui/icons/Search";

import {
  fetchEisPaymentProcessWithFilters,
  createWorkforceEisPaymentStage,
  fetchWorkforceFactoriesSummary,
  fetchWorkforceAllAssociationSummary,
  fetchEisPaymentProcessWithoutFilters,
} from "../../../actions";
import { useModulesManager, PublishedComponent } from "@openimis/fe-core";
import { getPaymentTypeString, getRelationString, safeDecodeId, safeParse } from "../../../utils/utils";
import BeneficiaryManageModal from "../modals/BeneficiaryManageModal";

const BeneficiaryPaymentProcess = () => {
  const dispatch = useDispatch();
  // Generate years dynamically (previous year to 10 years back)
  const currentYear = new Date().getFullYear();
  const currentMonth = new Date().getMonth() + 1; // Months are 0-indexed
  const yearOptions = Array.from({ length: 11 }, (_, i) => currentYear - i);
  const monthOptions = Array.from({ length: 12 }, (_, i) => i + 1);
  const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

  const modulesManager = useModulesManager();

  const [loading, setLoading] = useState(false);
  const [data, setData] = useState([]);
  const [selectedIds, setSelectedIds] = useState([]);
  const [factories, setFactories] = useState([]);
  const [associations, setAssociations] = useState([]);

  const [filters, setFilters] = useState({
    month: currentMonth,
    year: currentYear,
    factory: "",
    association: "",
    allAssociationIds: [],
  });

  const [openModal, setOpenModal] = useState(false);
  const [selectedBeneficiary, setSelectedBeneficiary] = useState(null);

  function extractYearMonth(date) {
    const d = new Date(date);

    return {
      year: d.getFullYear(),
      month: d.getMonth() + 1,
    };
  }

  const handleOpenModal = (row) => {
    setSelectedBeneficiary(row);
    setOpenModal(true);
  };

  const handleCloseModal = () => {
    setOpenModal(false);
    setSelectedBeneficiary(null);
  };


  const fetchFieldData = async () => {
    try {
      // Pass the filter state directly to the backend action
      dispatch(fetchWorkforceFactoriesSummary(modulesManager, [])).then(factoryRes => {
        setFactories(factoryRes?.payload?.data?.workforceEmployerFactories?.edges || []);
      });
      dispatch(fetchWorkforceAllAssociationSummary([])).then(assocRes => {
        setAssociations(assocRes?.payload?.data?.workforceAllAssociation?.edges || []);
      });
    } catch (error) {
      console.error("Error fetching field data:", error);
    }
  };

  const loadData = async () => {
    setSelectedBeneficiary(null);
    setSelectedIds([]);
    setLoading(true);
    try {
      const [processRes] = await Promise.all([
        dispatch(
          fetchEisPaymentProcessWithoutFilters(
            {
              month: filters.month,
              year: filters.year,
              workforceFactoryId: safeDecodeId(filters.factory) ?? "",
              // allAssociationId: safeDecodeId(filters.association) ?? "",
              allAssociationIds: filters.allAssociationIds.map(safeDecodeId).filter(Boolean),
              status: "active",
              // beneficiaryStatus: "eligible",
              approved: "yes",
              notInStage: "yes",
            },
            modulesManager,
          ),
        ),
      ]);

      setData(processRes?.payload?.data?.workforceEisPaymentProcess || []);
    } catch (err) {
      console.error("Data Load Error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFieldData();
  }, [dispatch, modulesManager]);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const clearFilters = () => {
    setFilters({ month: currentMonth, year: currentYear, factory: "", association: "" });
  };

  const getStatusChip = (row) => {
    if (row?.beneficiaryStatus === "eligible") return <Chip label="Eligible" size="small" style={{ backgroundColor: "#e8f5e9", color: "#2e7d32" }} />;
    if (row?.beneficiaryStatus === "closed") return <Chip label="Closed" size="small" style={{ backgroundColor: "#f5e8e8ff", color: "#7d2e2eff" }} />;
    if (row?.beneficiaryStatus === "hold") return <Chip label="On Hold" size="small" style={{ backgroundColor: "#f5f4e8ff", color: "#787d2eff" }} />;
    return <Chip label={row?.beneficiaryStatus} size="small" variant="outlined" />;
  };

  const handleRowSelect = (id) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleSelectAll = (checked) => {
    if (checked) {
      setSelectedIds(data.map((row) => row.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleApprove = async (ids) => {
    if (!ids?.length) return;
    await dispatch(createWorkforceEisPaymentStage(ids, filters.month, filters.year));
    loadData();
  };

  const formatLastPaymentMonth = (value) => {
    if (!value || value === "-") return "N/A";

    const [year, month] = value.split("-").map(Number);

    if (!year || month < 1 || month > 12) return "N/A";

    return new Date(year, month - 1).toLocaleString("en-US", {
      month: "long",
      year: "numeric",
    });
  };

  return (
    <Box bgcolor="#fafafa" minHeight="100vh">
      <Box mb={2} display="flex" justifyContent="space-between" alignItems="flex-end">
        <Box>
          <Typography variant="h5" style={{ fontWeight: 700, marginBottom: 4 }}>
            Beneficiary Payment Processing
          </Typography>
          <Typography variant="body2" color="textSecondary">
            Beneficiary payment processing, and related details.
          </Typography>
        </Box>
      </Box>

      <Paper elevation={0} style={{ padding: "24px", marginBottom: "24px", borderRadius: "12px", border: "1px solid #eceff1" }}>
        <Grid container spacing={3} alignItems="center">
          <Grid item xs={12} sm={6} md={3}>
            <TextField fullWidth select label="Factory" name="factory" variant="outlined" size="small" value={filters.factory} onChange={handleFilterChange} disabled={loading}>
              <MenuItem value="">
                <em>All Factories</em>
              </MenuItem>
              {factories.map((f) => (
                <MenuItem key={f.node.id} value={f.node.id}>
                  {f.node.nameBn || f.node.nameEn}
                </MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <TextField
              fullWidth
              select
              label="Association"
              name="allAssociationIds"
              value={filters.allAssociationIds}
              variant="outlined"
              size="small"
              // value={filters.associationIds}
              onChange={handleFilterChange}
              SelectProps={{ multiple: true }}
            >
              {associations.map(({ node }) => (
                <MenuItem key={node.id} value={node.id}>
                  {node.shortNameBn || node.nameEn}
                </MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <TextField
              fullWidth
              select
              label="Month"
              name="month"
              variant="outlined"
              size="small"
              value={filters.month || currentMonth}
              onChange={handleFilterChange}
              disabled={loading}
            >
              <MenuItem value="">
                <em>All Months</em>
              </MenuItem>
              {monthOptions.map((month) => (
                <MenuItem key={month} value={month}>
                  {monthNames[month - 1]}
                </MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <TextField
              fullWidth
              select
              label="Year"
              name="year"
              variant="outlined"
              size="small"
              value={filters.year || currentYear}
              onChange={handleFilterChange}
              disabled={loading}
            >
              {yearOptions.map((year) => (
                <MenuItem key={year} value={year}>
                  {year}
                </MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid item xs={12} md={2}>
            <Box display="flex" gap="8px">
              <Button onClick={loadData} fullWidth variant="contained" color="primary" startIcon={<SearchIcon />}>
                Search
              </Button>
              <Button onClick={clearFilters} fullWidth variant="text" color="default" startIcon={<ClearAllIcon />}>
                Reset
              </Button>
            </Box>
          </Grid>
        </Grid>
      </Paper>

      {loading ? (
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="200px">
          <CircularProgress />
        </Box>
      ) : (
        <TableContainer component={Paper} elevation={0} style={{ borderRadius: "12px", border: "1px solid #e0e0e0" }}>
          <Table>
            <TableHead style={{ backgroundColor: "#f8fafd" }}>
              <TableRow>
                <TableCell padding="checkbox" align="center">
                  <input type="checkbox" checked={selectedIds.length === data.length && data.length > 0} onChange={(e) => handleSelectAll(e.target.checked)} />
                </TableCell>
                <TableCell style={{ fontWeight: 600 }}>Beneficiary Details</TableCell>
                <TableCell style={{ fontWeight: 600 }}>Worker, Factory & Association</TableCell>
                <TableCell style={{ fontWeight: 600 }}>Payment Method</TableCell>
                <TableCell align="right" style={{ fontWeight: 600 }}>
                  Amounts
                </TableCell>
                <TableCell align="right" style={{ fontWeight: 600 }}>
                  Last Payment & Other Details
                </TableCell>
                <TableCell align="center" style={{ fontWeight: 600 }}>
                  Status
                </TableCell>
                <TableCell align="center" style={{ fontWeight: 600 }}>
                  Action
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {data.map((row) => {
                const dep = row?.workforceEmployeeDependent?.[0] || {};
                const worker =
                  row?.workforceApplication?.applicationType === "financialAssistance" || row?.workforceApplication?.applicationType === "deadlyGrant"
                    ? safeParse(row?.workforceApplication?.deceasedWorkerInfo)?.nameEn
                    : row?.workforceApplication?.workforceEmployee?.firstNameEn;
                let incrementMonth = row?.incrementDate ? extractYearMonth(row?.incrementDate) : null;
                let decrementMonth = row?.decrementDate ? extractYearMonth(row?.decrementDate) : null;
                let incrementYearMonth = 0;
                let decrementYearMonth = 0;
                let payableAmount = Number(row?.payableAmount);
                let filterYearMonth = Number(filters.year.toString() + filters.month.toString().padStart(2, "0"));
                if (incrementMonth !== null) {
                  incrementYearMonth = Number(incrementMonth.year.toString() + incrementMonth.month.toString().padStart(2, "0"));
                }
                if (decrementMonth !== null) {
                  decrementYearMonth = Number(decrementMonth.year.toString() + decrementMonth.month.toString().padStart(2, "0"));
                }

                if (filterYearMonth < incrementYearMonth) {
                  payableAmount -= Number(row?.incrementAmount);
                }
                if (filterYearMonth < decrementYearMonth) {
                  payableAmount += Number(row?.decrementAmount);
                }
                return (
                  <TableRow key={row.id} hover>
                    <TableCell padding="checkbox" align="center">
                      {/* {row?.beneficiaryStatus !== "closed" && (
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(row.id)}
                          onChange={() => handleRowSelect(row.id)}
                        />
                      )} */}
                      <input type="checkbox" checked={selectedIds.includes(row.id)} onChange={() => handleRowSelect(row.id)} />
                    </TableCell>

                    <TableCell>
                      <Typography variant="subtitle2" style={{ fontWeight: 600 }}>
                        {dep?.nameEn || dep?.nameBn || row?.workforceApplication?.workforceEmployee?.firstNameEn || "—"}
                      </Typography>
                      <Typography variant="caption" color="primary">
                        {getRelationString(dep)}
                      </Typography>
                      <Box mt={0.5} mb={0.5}>
                        <Chip label={row.beneficiaryId} variant="outlined" style={{ height: 20 }} />
                      </Box>
                      <Typography variant="caption" display="block" color="textSecondary">
                        {"ATN: " + row?.workforceApplication?.trackingNumber || "N/A"}
                      </Typography>
                    </TableCell>

                    <TableCell>
                      <Typography variant="body2" style={{ fontWeight: 500 }}>
                        {worker}
                      </Typography>
                      <Typography variant="caption" display="block" color="textSecondary">
                        {row?.workforceApplication?.employeeFactory?.nameEn}
                      </Typography>
                      <Typography variant="caption" display="block" color="textSecondary">
                        {row?.workforceApplication?.employeeFactory?.allAssociation?.shortNameEn || row?.workforceApplication?.employeeFactory?.allAssociation?.nameEn || "N/A"}
                      </Typography>
                    </TableCell>

                    <TableCell>
                      <Typography variant="body2">{row.bank?.parent?.nameEn || "N/A"}</Typography>
                      <Typography variant="body2">
                        {row.bank?.nameEn +
                          " (Routing #" +
                          (row?.bank?.routingNumber == "0" || row?.bank?.routingNumber == null ? row?.routingNumber : row?.bank?.routingNumber) +
                          ")" || "N/A"}
                      </Typography>
                      <Typography variant="caption" color="textSecondary">
                        {"A/C: " + row.bankAccountNo}
                      </Typography>
                    </TableCell>

                    <TableCell align="right">
                      <Typography variant="body2" style={{ fontWeight: 700 }}>
                        {Number(payableAmount).toLocaleString("en-BD") ?? Number(payableAmount).toLocaleString("en-BD")}
                      </Typography>
                      <Typography variant="caption" color="textSecondary">
                        {"Total: " + (Number(row?.eisApprovedAmount).toLocaleString("en-BD") ?? "--")}
                      </Typography>
                      <Typography variant="body2" style={{ fontWeight: 700 }}>
                        {getPaymentTypeString(row.eisPaymentType)}
                      </Typography>
                    </TableCell>

                    <TableCell>
                      {
                        row?.lastPaymentMonth && row?.lastPaymentMonth !== "-" && (
                          <Typography variant="body2" style={{ fontWeight: 700 }}>
                            {row?.lastPaymentMonth ? formatLastPaymentMonth(row?.lastPaymentMonth) : "N/A"}
                          </Typography>
                        )
                      }
                      {Number(row?.incrementAmount) > 0 && (
                        <Typography variant="caption" display="block" color="textSecondary">
                          <strong>Last Increment: </strong> {Number(row?.incrementAmount ?? 0).toLocaleString("en-BD")} (
                          {row?.incrementDate ? new Date(row.incrementDate).toLocaleDateString("en-BD") : "N/A"})
                        </Typography>
                      )}
                      {Number(row?.decrementAmount) > 0 && (
                        <Typography variant="caption" display="block" color="textSecondary">
                          <strong>Last Decrement: </strong> {Number(row?.decrementAmount ?? 0).toLocaleString("en-BD")} (
                          {row?.decrementDate ? new Date(row.decrementDate).toLocaleDateString("en-BD") : "N/A"})
                        </Typography>
                      )}
                      {Number(row?.tempDecrementAmount) > 0 && row?.tempDecrementMonthHandled !== row?.tempDecrementMonthNeeded && (
                        <Typography variant="caption" display="block" color="textSecondary">
                          <strong>Temporary Decrement Due to Other Beneficiary Closing: </strong> {Number(row?.tempDecrementAmount ?? 0).toLocaleString("en-BD")} <br/>
                          {row?.decrementEndDate ? (
                            <>
                              <strong> Decrement From Date: </strong> {row?.tempDecrementDate ? new Date(row.tempDecrementDate).toLocaleDateString("en-BD") : "N/A"} <br />
                              <strong> Decrement End Date: </strong> {row?.decrementEndDate ? new Date(row.decrementEndDate).toLocaleDateString("en-BD") : "N/A"}<br />
                              <strong> Decrement Applied for: </strong>{row?.tempDecrementMonthHandled ? `${row?.tempDecrementMonthHandled} / ${row?.tempDecrementMonthNeeded} Month(s)` : "N/A"}
                            </>
                          ) : (<></>)}
                        </Typography>
                      )}
                    </TableCell>

                    <TableCell align="center">
                      {getStatusChip(row)}
                      {row?.beneficiaryStatus === "hold" && (
                        <Typography variant="caption" color="success">
                          {"Payment on hold From " + row?.lastLiveCheckDate}
                        </Typography>
                      )}
                      {row?.beneficiaryStatus === "closed" && (
                        <Typography variant="caption" color="success">
                          {"Payment closed From " + row?.remarriageOrDeathDate}
                        </Typography>
                      )}
                    </TableCell>
                    <TableCell align="center">
                      {/* {row?.beneficiaryStatus !== "closed" && (
                        <Button
                          variant="outlined"
                          size="small"
                          onClick={() => handleApprove([row.id])}
                          style={{ marginLeft: 6 }}
                        >
                          Process
                        </Button>
                      )} */}
                      <Button variant="outlined" size="small" onClick={() => handleApprove([row.id])} style={{ marginLeft: 6 }}>
                        Process
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
          {data.length === 0 && (
            <Box p={5} textAlign="center">
              <Typography color="textSecondary">No data found matching current filters.</Typography>
            </Box>
          )}
        </TableContainer>
      )}
      <Box mt={2} display="flex" justifyContent="flex-end" alignItems="center" gap="8px">
        {selectedIds.length > 0 && (
          <Button variant="contained" color="primary" disabled={!selectedIds.length} onClick={() => handleApprove(selectedIds)}>
            Approve Selected
          </Button>
        )}
      </Box>

      <BeneficiaryManageModal
        open={openModal}
        onClose={handleCloseModal}
        onSuccess={() => {
          handleCloseModal();
          loadData(); // Re-fetch table data after modal action
        }}
        beneficiary={selectedBeneficiary}
      />
    </Box>
  );
};

export default BeneficiaryPaymentProcess;
