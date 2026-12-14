import React, { Component, Fragment } from "react";
import { bindActionCreators } from "redux";
import { connect } from "react-redux";
import { withStyles, withTheme } from "@material-ui/core/styles";
import AccountBoxIcon from "@material-ui/icons/AccountBox";
import { IconButton, Tooltip, Button } from "@material-ui/core";
import {
  coreConfirm,
  formatMessageWithValues,
  journalize,
  Searcher,
  withHistory,
  withModulesManager,
  PublishedComponent,
  FormattedMessage,
  formatMessage,
  historyPush,
  decodeId,
  encodeId
} from "@openimis/fe-core";
import EditIcon from "@material-ui/icons/Edit";
import { MODULE_NAME } from "../../constants";
import { fetchFactoryEmployee, fetchWorkforceEmployeesSummary } from "../../actions";
import WorkforceEmployeeFilter from "./WorkforceEmployeeFilter";
import { safeDecodeId } from "../../utils/utils";

const styles = (theme) => ({
  paper: {
    ...theme.paper.paper,
    margin: 0,
  },
  paperHeader: {
    ...theme.paper.header,
    padding: 10,
  },
  tableTitle: theme.table.title,
  fab: theme.fab,
  button: {
    margin: theme.spacing(1),
  },
  item: {
    padding: theme.spacing(1),
  },
  horizontalButtonContainer: {
    ...theme.buttonContainer.horizontal,
    display: "flex",
    alignItems: "center",
    gap: theme.spacing(1),
  },
  compactButton: {
    maxHeight: "30px",
    minWidth: "80px",
    padding: "1px 4px",
    borderRadius: "6px",
    backgroundColor: "#006273",
    color: "white",
    fontSize: "0.7rem",
    textTransform: "none",
    marginRight: "2px",
    "&:hover": {
      backgroundColor: "#004a5e",
    },
  },
  buttonContainer: {
    display: "flex",
    gap: theme.spacing(1),
  },
});

class WorkforceEmployeeSearcher extends Component {
  constructor(props) {
    super(props);
    this.state = {
      chfid: null,
      confirmedAction: null,
      reset: 0,
      showHistoryFilter: false,
      displayVersion: false,
    };
    this.rowsPerPageOptions = [10, 20, 50, 100];
    this.defaultPageSize = 10;
  }

  componentDidUpdate(prevProps, prevState, snapshot) {
    if (prevProps.submittingMutation && !this.props.submittingMutation) {
      this.props.journalize(this.props.mutation);
      this.setState({ reset: prevState.reset + 1 });
    } else if (!prevProps.confirmed && this.props.confirmed) {
      this.state.confirmedAction();
    }
  }

  fetch =async (prms) => {
    const { showHistoryFilter } = this.state;
    const {loggedInUserId} = this.props
    this.setState({ displayVersion: showHistoryFilter });
    this.props.fetchFactoryEmployee(this.props.modulesManager, [`relatedUser_Id: "${safeDecodeId(loggedInUserId)}"`]).then((res) => {
            const edges = res?.payload?.data?.workforceEmployerEmployees?.edges || [];
            const node = edges[0]?.node;
            const factoryId = node?.workforceFactory || null;
            
            this.props.fetchWorkforceEmployeesSummary(this.props.modulesManager,  [`workforceFactoryId:"${factoryId?.id??""}"`]);
          })
  };

  rowIdentifier = (r) => r.uuid;

  isShowHistory = () => this.state.displayVersion;

  filtersToQueryParams = (state) => {
    const prms = Object.keys(state.filters)
      .filter((f) => !!state.filters[f].filter)
      .map((f) => state.filters[f].filter);
    prms.push(`first: ${state.pageSize}`);
    if (state.afterCursor) {
      prms.push(`after: "${state.afterCursor}"`);
    }
    if (state.beforeCursor) {
      prms.push(`before: "${state.beforeCursor}"`);
    }
    if (state.orderBy) {
      prms.push(`orderBy: ["${state.orderBy}"]`);
    }
    return prms;
  };

  headers = () => [
    "workforce.employee.first.name.en",
    "workforce.employee.first.name.bn",
    "workforce.employee.nid",
    "workforce.employee.phone",
    "workforce.employee.email",
    this.isShowHistory() ? "workforce.version" : "",
  ];

  sorts = () => [];

  itemFormatters = () => {
    const formatters = [
      (workforceemployee) => workforceemployee.firstNameEn,
      (workforceemployee) => workforceemployee.firstNameBn,
      (workforceemployee) => workforceemployee.nid,
      (workforceemployee) => workforceemployee.phoneNumber,
      (workforceemployee) => workforceemployee.email,
      (workforceemployee) =>
        this.isShowHistory() ? workforceemployee?.version : null,
    ];
    formatters.push((workforceemployee) => (
      <div className={this.props.classes.horizontalButtonContainer}>
        <Tooltip title="Edit">
          <IconButton
            disabled={workforceemployee?.isHistory}
            onClick={() => {
              historyPush(
                this.props.modulesManager,
                this.props.history,
                "workforce.route.employees.employee",
                [decodeId(workforceemployee.id)],
                false
              );
            }}
          >
            <EditIcon />
          </IconButton>
        </Tooltip>

        <Tooltip title="Account Info">
          <IconButton
            disabled={workforceemployee?.isHistory}
            onClick={() => {
              historyPush(
                this.props.modulesManager,
                this.props.history,
                "workforce.route.employees.account.infos",
                [decodeId(workforceemployee.id)],
                false
              );
            }}
          >
            <AccountBoxIcon />
          </IconButton>
        </Tooltip>

        <Tooltip title="Accident Info">
          <Button
            className={this.props.classes.compactButton}
            disabled={workforceemployee?.isHistory}
            onClick={() => {
              historyPush(
                this.props.modulesManager,
                this.props.history,
                "workforce.route.employees.accident.infos",
                [decodeId(workforceemployee.id)],
                false
              );
            }}
          >
            Accident Info
          </Button>
        </Tooltip>

        <Tooltip title="Services">
          <Button
            className={this.props.classes.compactButton}
            disabled={workforceemployee?.isHistory}
            onClick={() => {
              historyPush(
                this.props.modulesManager,
                this.props.history,
                "workforce.route.employees.services",
                [decodeId(workforceemployee.id)],
                false
              );
            }}
          >
            Services
          </Button>
        </Tooltip>

        <Tooltip title="Dependent">
          <Button
            className={this.props.classes.compactButton}
            disabled={workforceemployee?.isHistory}
            onClick={() => {
              historyPush(
                this.props.modulesManager,
                this.props.history,
                "workforce.route.employees.dependents",
                [decodeId(workforceemployee.id)],
                false
              );
            }}
          >
            Dependent
          </Button>
        </Tooltip>
      </div>
    ));
    return formatters;
  };

  rowDisabled = (selection, i) => !!i.validityTo;

  rowLocked = (selection, i) => !!i.clientMutationId;

  render() {
    const {
      intl,
      workforceEmployees,
      workforceEmployeesPageInfo,
      fetchingWorkforceEmployees,
      fetchedWorkforceEmployees,
      errorWorkforceEmployees,
      filterPaneContributionsKey,
      cacheFiltersKey,
      onDoubleClick,
    } = this.props;

    console.log({ workforceEmployees });
    const count = workforceEmployeesPageInfo.totalCount;

    const filterPane = ({ filters, onChangeFilters }) => (
      <WorkforceEmployeeFilter
        filters={filters}
        onChangeFilters={onChangeFilters}
        setShowHistoryFilter={(showHistoryFilter) =>
          this.setState({ showHistoryFilter })
        }
      />
    );

    return (
      <>
        <Searcher
          module={MODULE_NAME}
          cacheFiltersKey={cacheFiltersKey}
          FilterPane={filterPane}
          filterPaneContributionsKey={filterPaneContributionsKey}
          items={workforceEmployees}
          itemsPageInfo={workforceEmployeesPageInfo}
          fetchingItems={fetchingWorkforceEmployees}
          fetchedItems={fetchedWorkforceEmployees}
          errorItems={errorWorkforceEmployees}
          tableTitle={
            <FormattedMessage
              module={MODULE_NAME}
              id="menu.workforce.employee"
            />
          }
          rowsPerPageOptions={this.rowsPerPageOptions}
          defaultPageSize={this.defaultPageSize}
          fetch={this.fetch}
          rowIdentifier={this.rowIdentifier}
          filtersToQueryParams={this.filtersToQueryParams}
          defaultOrderBy="-dateCreated"
          headers={this.headers}
          itemFormatters={this.itemFormatters}
          sorts={this.sorts}
          rowDisabled={this.rowDisabled}
          rowLocked={this.rowLocked}
          onDoubleClick={(i) => !i.clientMutationId && onDoubleClick(i)}
          reset={this.state.reset}
        />
      </>
    );
  }
}

const mapStateToProps = (state) => ({
  rights:
    !!state.core && !!state.core.user && !!state.core.user.i_user
      ? state.core.user.i_user.rights
      : [],
  workforceEmployees: state.workforce.workforceEmployees,
  workforceEmployeesPageInfo: state.workforce.workforceEmployeesPageInfo,
  fetchingWorkforceEmployees: state.workforce.fetchingWorkforceEmployees,
  fetchedWorkforceEmployees: state.workforce.fetchedWorkforceEmployees,
  errorWorkforceEmployees: state.workforce.errorWorkforceEmployees,
  submittingMutation: state.workforce.submittingMutation,
  mutation: state.workforce.mutation,
  confirmed: state.core.confirmed,
  loggedInUserId:state.core?.user?.i_user?.id
});

const mapDispatchToProps = (dispatch) =>
  bindActionCreators(
    {
      fetchFactoryEmployee,
      fetchWorkforceEmployeesSummary,
      journalize,
      coreConfirm,
    },
    dispatch
  );

export default withModulesManager(
  withHistory(
    connect(
      mapStateToProps,
      mapDispatchToProps
    )(withTheme(withStyles(styles)(WorkforceEmployeeSearcher)))
  )
);
