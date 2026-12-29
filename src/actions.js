import { graphql, formatMutation, formatPageQueryWithCount, formatPageQuery, formatQuery, graphqlWithVariables } from "@openimis/fe-core";
import {
  formatOrganizationEmployeeGQL,
  formatOrganizationGQL,
  formatRepresentativeGQL,
  formatUnitDesignationGQL,
  formatUnitGQL,
  formatWorkforceOfficeGQL,
  formatWorkforceCompanyGQL,
  formatWorkforceFactoryGQL,
  formatEmployeeDesignationGQL,
  formatWorkforceEmployeeGQL,
  formatEmployeeAssignDesignationGQL,
  formatWorkforceCompanyStatusGql,
  formatBankGQL,
  formatEmployeeDependentGQL,
  formatWorkforceEmployeeAccountInfoGQL,
  formatWorkforceEmployeeAccidentInfoGQL,
  formatApplicationeGQL,
  formatWorkforceBeneficiaryGQL,
  formatWorkforceOtpGQL,
  formatApplicationMovementGQL,
  formatFactoryEmployeeAssignDesignationGQL,
  formatApplicationSummaryGQL,
  formatWorkforceDocumentGQL,
  formatWorkforceTempDocumentGQL,
  formatDeleteWorkforceTempDocumentGQL,
  formatEducationInfoGQL,
  formatEisPaymentProcessGQL,
  formatWorkforceDependentGQL,
  formatWorkforceOtherCompensationGQL,
  formatWorkforceAssociationGQL,
  formatWorkforceAssociationUserMapGQL,
  formatWorkforceCommitteeGQL,
  formatWorkforceCommitteeUserMapGQL,
  formatWorkforceDocumentMapGQL,
  formatWorkforceCommitteeUserGQL,
  formatWorkforceNotificationGQL,
  formatWorkforceCommitteeBankAdviceMapGQL,
  formatWebsiteLegalGuidelineGQL,
  formatWorkforceLiveCheckRequestGQL
} from "./utils/format_gql";
import { WORKFORCE_STATUS } from "./constants";
import { safeDecodeId } from "./utils/utils";

function escapeQuotes(data) {
  // Check if it's a string and needs escaping
  if (typeof data === "string") {
    return `"${data.replace(/"/g, '\\"')}"`;
  }
  // If it's not a string, stringify it properly
  return `"${JSON.stringify(data).replace(/"/g, '\\"')}"`;
}

export function fetchOrganizationsSummary(mm, filters) {
  const projections = [
    "id",
    "nameEn",
    "nameBn",
    "phoneNumber",
    "email",
    "workforceRepresentative { id,nameBn,nameEn,position,email,nid,address,phoneNumber}",
    "location{name,type,parent{name,type,parent{name,type,parent{name,type}}}}",
    "address",
    "type",
  ];
  const payload = formatPageQueryWithCount("workforceOrganizations", filters, projections);
  return graphql(payload, "WORKFORCE_ORGANIZATIONS");
}

export function fetchOrganizationsPick(filters) {
  const projections = ["id", "nameEn", "nameBn"];
  const payload = formatPageQueryWithCount("workforceOrganizations", filters, projections);
  return graphql(payload, "WORKFORCE_ORGANIZATIONS_PICKER");
}
export function fetchDocumentType(mm, filters) {
  const projections = [
    "id",
    "fieldId",
    "applicationType",
    "documentType",
    "applicationFor",
    "organizationType",
    "status",
    "nameEn",
    "nameBn",
    "mandatoryForApplicant",
  ];
  const payload = formatPageQueryWithCount("workforceDocumentTypes", filters, projections);
  return graphql(payload, "WORKFORCE_DOCUMENT_TYPE");
}

/// bank picker ///
export function fetchBanksPick(mm, filters) {
  const projections = ["id", "nameEn", "nameBn", "parent{id},bankCode,routingNumber"];
  const payload = formatPageQuery("workforceBanks", filters, projections);
  return graphql(payload, "WORKFORCE_BANKS_PICKER");
}

export function fetchWorkforceOtp(mm, filters) {
  const projections = ["status", "nameBn", "firstNameEn", "phoneNumber"];
  const payload = formatQuery("workforceOtp", filters, projections);
  return graphql(payload, "WORKFORCE_OTP");
}

export function fetchBranchPick(mm, filters) {
  const projections = ["id", "nameEn", "nameBn", "parent{id},bankCode,routingNumber", "districtCode", "districtNameEn", "districtNameBn"];
  const payload = formatPageQuery("workforceBanks", filters, projections);
  return graphql(payload, "WORKFORCE_BRANCH_PICKER");
}
export function fetchDistrictBanksPick(mm, filters) {
  const projections = ["id", "nameEn", "nameBn", "parent{id},bankCode,routingNumber", "districtCode", "districtNameEn", "districtNameBn"];
  const payload = formatPageQuery("workforceBanks", filters, projections);
  return graphql(payload, "WORKFORCE_DISTRICT_BANKS_PICKER");
}

export function fetchOrganizationUnitsPick(mm, filters) {
  const projections = ["id", "nameEn", "nameBn"];
  const payload = formatPageQueryWithCount("workforceOrganizationUnits", filters, projections);
  return graphql(payload, "WORKFORCE_ORGANIZATION_UNITS_PICKER");
}

export function fetchOrganizationUnitsSummary(mm, filters) {
  const projections = ["id", "nameEn", "nameBn", "unitLevel", "phoneNumber", "email"];
  const payload = formatPageQueryWithCount("workforceOrganizationUnits", filters, projections);
  return graphql(payload, "WORKFORCE_ORGANIZATION_UNITS");
}

///unit designation fetch summary///
export function fetchUnitDesignationSummary(mm, filters) {
  const projections = ["id", "nameEn", "nameBn", "designationLevel", "designationSequence", "organization{nameEn,nameBn}", "unit{nameEn,nameBn}"];
  const payload = formatPageQueryWithCount("workforceOrganizationUnitDesignations", filters, projections);
  return graphql(payload, "WORKFORCE_ORGANIZATION_UNIT_DESIGNATIONS");
}

export function fetchOrganizationEmployeesSummary(mm, filters) {
  const location_projection = "location" + mm.getProjection("location.Location.FlatProjection");
  const projections = [
    "id",
    "nameEn",
    "nameBn",
    "address",
    "phoneNumber",
    "email",
    "status",
    "gender",
    "firstJoiningDate",
    "birthCertificateNo",
    "nid",
    "passportNo",
    "designations{id,joiningDate,releaseDate,designation{unit{id,organization{id,nameBn}nameBn,unitDesignations{id,nameBn}}}}",
    location_projection,
  ];
  const payload = formatPageQueryWithCount("workforceOrganizationEmployees", filters, projections);
  return graphql(payload, "WORKFORCE_ORGANIZATION_EMPLOYEES");
}

export function fetchOrganizationEmployee(mm, filters) {
  const location_projection = "location" + mm.getProjection("location.Location.FlatProjection");
  const projections = [
    "id",
    "nameEn",
    "nameBn",
    "address",
    "phoneNumber",
    "email",
    "status",
    "gender",
    "firstJoiningDate",
    "birthCertificateNo",
    "nid",
    "passportNo",
    "designations{id,joiningDate,releaseDate,designation{unit{id,organization{id,nameBn}nameBn,unitDesignations{id,nameBn}}}}",
    location_projection,
  ];
  const payload = formatPageQueryWithCount("workforceOrganizationEmployees", filters, projections);
  return graphql(payload, "WORKFORCE_ORGANIZATION_EMPLOYEE");
}

export function fetchWorkforceOfficesSummary(mm, filters) {
  const location_projection = "location" + mm.getProjection("location.Location.FlatProjection");
  const projections = [
    "id",
    "nameEn",
    "nameBn",
    "address",
    "phoneNumber",
    "email",
    "status",
    "website",
    "workforceRepresentative { id,nameBn,nameEn,position,email,nid,address,phoneNumber}",
    location_projection,
  ];
  const payload = formatPageQueryWithCount("workforceEmployerOffices", filters, projections);
  return graphql(payload, "WORKFORCE_OFFICES");
}

export function fetchWorkforceOffice(mm, filters) {
  const location_projection = "location" + mm.getProjection("location.Location.FlatProjection");
  const projections = [
    "id",
    "nameEn",
    "nameBn",
    "address",
    "phoneNumber",
    "email",
    "status",
    location_projection,
    "website",
    "workforceEmployer{id}",
    "workforceRepresentative { id,nameBn,nameEn,position,email,phoneNumber,nid,birthDate, passportNo, address, " + location_projection + "}",
  ];
  const payload = formatPageQueryWithCount("workforceEmployerOffices", filters, projections);
  return graphql(payload, "WORKFORCE_OFFICE");
}

export function fetchWorkforceFactoriesSummary(mm, filters) {
  const location_projection = "location" + mm.getProjection("location.Location.FlatProjection");
  const office_location_projection = "officeLocation" + mm.getProjection("location.Location.FlatProjection");
  const projections = [
    "id",
    "nameEn",
    "nameBn",
    "address",
    "associationType",
    "phoneNumber",
    "email",
    "status",
    "website",
    "registrationExpiryDate",
    "registrationDate",
    "officeAddress",
    "approximateNumberOfEmployee",
    "limaRegistrationNumber",
    "licenseNo",
    "businessSector",
    "membershipNo",
    "dateOfFactoryEstablishment",
    "dateOfEisIncorporation",
    "futureDate",
    "licenseType",
    "groupName",
    "workforceRepresentative { id,nameBn,nameEn,position,email,nid,address,phoneNumber}",
    location_projection,
    office_location_projection
  ];
  const payload = formatPageQueryWithCount("workforceEmployerFactories", filters, projections);
  return graphql(payload, "WORKFORCE_ORGANIZATION_FACTORIES");
}

export function fetchWorkforceFactory(mm, filters) {
  const location_projection = "location" + mm.getProjection("location.Location.FlatProjection");
  const office_location_projection = "officeLocation" + mm.getProjection("location.Location.FlatProjection");
  const projections = [
    "id",
    "nameEn",
    "nameBn",
    "address",
    "associationType",
    "phoneNumber",
    "email",
    "status",
    "website",
    "registrationExpiryDate",
    "registrationDate",
    "officeAddress",
    "approximateNumberOfEmployee",
    "limaRegistrationNumber",
    "licenseNo",
    "businessSector",
    "membershipNo",
    "dateOfFactoryEstablishment",
    "dateOfEisIncorporation",
    "futureDate",
    "licenseType",
    "groupName",
    location_projection,
    office_location_projection,
    "workforceEmployer{id}",
    "workforceRepresentative { id,nameBn,nameEn,position,email,phoneNumber,nid,birthDate, passportNo, address, " +
    location_projection +
    "}",
  ];
  const payload = formatPageQueryWithCount("workforceEmployerFactories", filters, projections);
  return graphql(payload, "WORKFORCE_FACTORY");
}

export function fetchWorkforceCompaniesSummary(mm, filters) {
  const location_projection = "location" + mm.getProjection("location.Location.FlatProjection");
  const projections = [
    "id",
    "employerId",
    "employerIdLima",
    "nameEn",
    "nameBn",
    "address",
    "phoneNumber",
    "email",
    "status",
    "establishmentDate",
    "associationName",
    "associationMembershipNumber",
    "licenceType",
    "licenceNumber",
    "website",
    "businessSector",
    "foundationDate",
    "establishmentName",
    "officeCount",
    "factoryCount",
    "workforceRepresentative { id,nameBn,nameEn,position,email,nid,address,phoneNumber}",
    location_projection,
  ];
  const payload = formatPageQueryWithCount("workforceEmployers", filters, projections);
  return graphql(payload, "WORKFORCE_COMPANIES");
}

export function fetchCompaniesPick(filters) {
  const projections = ["id", "nameEn", "nameBn"];
  const payload = formatPageQueryWithCount("workforceEmployers", filters, projections);
  return graphql(payload, "WORKFORCE_COMPANIES_PICKER");
}

export function fetchDistrictOfficePick(mm, filters) {
  const projections = ["id", "nameEn", "nameBn"];
  const payload = formatPageQueryWithCount("workforceOrganizations", filters, projections);
  return graphql(payload, "WORKFORCE_DISTRICT_OFFICE_PICKER");
}

export function fetchEmployeePick(filters) {
  // const location_projection =
  // "location" + mm.getProjection("location.Location.FlatProjection");
  const projections = [
    "id",
    "nameEn",
    "nameBn",
    "address",
    "phoneNumber",
    "email",
    "status",
    "gender",
    "firstJoiningDate",
    "birthCertificateNo",
    "nid",
    "passportNo",
    // location_projection,
  ];
  const payload = formatPageQueryWithCount("workforceOrganizationEmployees", filters, projections);
  return graphql(payload, "WORKFORCE_EMPLOYEE_PICKER");
}

export function fetchOfficesPick(filters) {
  const projections = ["id", "nameEn", "nameBn"];
  const payload = formatPageQueryWithCount("workforceEmployerOffices", filters, projections);
  return graphql(payload, "WORKFORCE_OFFICES_PICKER");
}

export function fetchFactoriesPick(mm, filters) {
  const projections = ["id", "nameEn", "nameBn", "workforceEmployer{id}"];
  const payload = formatPageQueryWithCount("workforceEmployerFactories", filters, projections);
  return graphql(payload, "WORKFORCE_FACTORIES_PICKER");
}

export function fetchWorkforceCompany(mm, filters) {
  const location_projection = "location" + mm.getProjection("location.Location.FlatProjection");
  const projections = [
    "id",
    "employerId",
    "employerIdLima",
    "nameEn",
    "nameBn",
    "address",
    "phoneNumber",
    "email",
    "status",
    "establishmentDate",
    "associationName",
    "associationMembershipNumber",
    "licenceType",
    "licenceNumber",
    "website",
    "businessSector",
    "foundationDate",
    "establishmentName",
    location_projection,
    "workforceRepresentative { id,nameBn,nameEn,position,email,phoneNumber,nid,birthDate, passportNo, address, " + location_projection + "}",
  ];
  const payload = formatPageQueryWithCount("workforceEmployers", filters, projections);
  return graphql(payload, "WORKFORCE_COMPANY");
}

export function fetchWorkforceCompanyWithFactoriesAndOffices(mm, filters) {
  const location_projection = "location" + mm.getProjection("location.Location.FlatProjection");
  const projections = [
    "id",
    "employerId",
    "employerIdLima",
    "nameEn",
    "nameBn",
    "address",
    "phoneNumber",
    "email",
    "status",
    "establishmentDate",
    "associationName",
    "associationMembershipNumber",
    "licenceType",
    "licenceNumber",
    "website",
    "businessSector",
    "foundationDate",
    "establishmentName",
    location_projection,
    "workforceRepresentative { id,nameBn,nameEn,position,email,phoneNumber,nid,birthDate, passportNo, address, " + location_projection + "}",
    "factories {id,nameBn,nameEn,address,phoneNumber,email,website,status, " + location_projection + "}",
    "offices {id,nameBn,nameEn,address,phoneNumber,email,website,status, " + location_projection + "}",
  ];
  const payload = formatPageQueryWithCount("workforceEmployers", filters, projections);
  return graphql(payload, "WORKFORCE_COMPANY");
}

export function fetchWorkforceEmployeesSummary(mm, filters) {
  const present_location_projection = "presentLocation" + mm.getProjection("location.Location.FlatProjection");
  const permanent_location_projection = "permanentLocation" + mm.getProjection("location.Location.FlatProjection");
  const projections = [
    "id",
    "firstNameBn",
    "lastNameBn",
    "firstNameEn",
    "lastNameEn",
    "otherName",
    "phoneNumber",
    "email",
    "status",
    "gender",
    "birthCertificateNo",
    "nid",
    "passportNo",
    "permanentAddress",
    "presentAddress",
    "position",
    "monthlyEarning",
    "fatherNameBn",
    "fatherNameEn",
    "motherNameBn",
    "motherNameEn",
    "spouseNameBn",
    "spouseNameEn",
    "maritalStatus",
    "citizenship",
    "privacyLaw",
    "insuranceNumber",
    "birthDate",
    "employeeType",
    "lifeStatus",
    "deathDate",
    "relatedUser{id}",
    present_location_projection,
    permanent_location_projection,
  ];
  const payload = formatPageQueryWithCount("workforceEmployerEmployees", filters, projections);
  return graphql(payload, "WORKFORCE_EMPLOYEES");
}
export function fetchWorkforceAllAssociationSummary(filters = []) {
  filters.push(`status: "active"`);
  const projections = [
    "id",
    "nameEn",
    "nameBn",
    "shortNameEn",
    "shortNameBn",
    "phone",
    "email",
    "address",
    "webAddress",
    "startDate",
    "status",
    "minimumSalary",
  ];
  const payload = formatPageQueryWithCount("workforceAllAssociation", filters, projections);
  return graphql(payload, "WORKFORCE_ALL_ASSOCIATIONS");
}
export function fetchWorkforceAllAssociation(mm, filters = []) {
  filters.push(`status: "active"`);
  const projections = ["id", "nameEn", "nameBn", "shortNameEn", "shortNameBn", "phone", "email", "address", "webAddress", "status", "minimumSalary"];
  const payload = formatPageQueryWithCount("workforceAllAssociation", filters, projections);
  return graphql(payload, "WORKFORCE_ALL_ASSOCIATIONS");
}

export function fetchDependentsSummary(mm, filters) {
  const present_location_projection = "presentLocation" + mm.getProjection("location.Location.FlatProjection");
  const permanent_location_projection = "permanentLocation" + mm.getProjection("location.Location.FlatProjection");
  const projections = [
    "id",
    "firstNameBn",
    "lastNameBn",
    "firstNameEn",
    "lastNameEn",
    "phoneNumber",
    "email",
    "maritalStatus",
    "gender",
    "occupation",
    "birthDate",
    "nid",
    "lifeStatus",
    "relationType",
    "relationWithWorker",
    "status",
    // "permanentAddress",
    // "presentAddress",
    present_location_projection,
    permanent_location_projection,
  ];
  const payload = formatPageQueryWithCount("workforceEmployeeDependent", filters, projections);
  return graphql(payload, "WORKFORCE_EMPLOYEES_DEPENDENTS");
}

export function fetchServicesSummary(mm, filters) {
  const projections = [
    "id",
    "workforceCompany{id}",
    "workforceFactory{id}",
    "workforceOffice{id}",
    "position",
    "joinDate",
    "resignationDate",
    "resignationReason",
    "monthlySalary",
    "status",
    "workforceEmployee{id,firstNameEn,firstNameBn,lastNameEn,lastNameBn}",
  ];
  const payload = formatPageQueryWithCount("workforceEmployeeDesignation", filters, projections);
  return graphql(payload, "WORKFORCE_EMPLOYEES_SERVICES");
}

export function fetchAccidentInfosSummary(mm, filters) {
  const projections = ["id", "injuryType", "accidentDate", "accidentPlace", "accidentTime", "accidentType", "dutyStatus", "inOutsideFactory", "description"];
  const payload = formatPageQueryWithCount("workforceEmployeeAccident", filters, projections);
  return graphql(payload, "WORKFORCE_EMPLOYEES_ACCIDENTS");
}

export function fetchAccidentInfo(mm, filters) {
  const projections = ["id", "injuryType", "accidentDate", "accidentTime", "accidentType", "dutyStatus", "inOutsideFactory", "deathDate", "description"];
  const payload = formatPageQueryWithCount("workforceEmployeeAccident", filters, projections);
  return graphql(payload, "WORKFORCE_EMPLOYEES_ACCIDENT");
}

export function fetchAccountInfosSummary(mm, filters) {
  const present_location_projection = "presentLocation" + mm.getProjection("location.Location.FlatProjection");
  const permanent_location_projection = "permanentLocation" + mm.getProjection("location.Location.FlatProjection");

  const projections = [
    "id",
    "beneficiaryType",
    "beneficiaryId",
    "onBehalfOf",
    "accountHolderName",
    "accountNumber",
    "status",
    present_location_projection,
    permanent_location_projection,
  ];
  const payload = formatPageQueryWithCount("workforceEmployeeAccountInfo", filters, projections);
  return graphql(payload, "WORKFORCE_EMPLOYEES_ACCOUNTS");
}

export function fetchAccountInfo(mm, filters) {
  const present_location_projection = "presentLocation" + mm.getProjection("location.Location.FlatProjection");
  const permanent_location_projection = "permanentLocation" + mm.getProjection("location.Location.FlatProjection");

  const projections = [
    "id",
    "beneficiaryType",
    "beneficiaryId",
    "onBehalfOf",
    "accountHolderName",
    "accountNumber",
    "status",
    present_location_projection,
    permanent_location_projection,
  ];
  const payload = formatPageQueryWithCount("workforceEmployeeAccountInfo", filters, projections);
  return graphql(payload, "WORKFORCE_EMPLOYEES_ACCOUNT");
}

export function fetchApplicationsSummary(mm, filters) {
  const present_location_projection = "presentLocation" + mm.getProjection("location.Location.FlatProjection");
  const permanent_location_projection = "permanentLocation" + mm.getProjection("location.Location.FlatProjection");

  const projections = [
    "id",
    "workforceEmployee{" +
    present_location_projection +
    permanent_location_projection +
    "id,firstNameBn,lastNameBn,firstNameEn,lastNameEn,otherName,phoneNumber,email,status,gender,birthCertificateNo,nid,passportNo,permanentAddress,presentAddress,position,monthlyEarning,fatherNameBn,fatherNameEn,motherNameBn,motherNameEn,spouseNameBn,spouseNameEn,maritalStatus,citizenship,privacyLaw,insuranceNumber,birthDate,employeeType,lifeStatus,deathDate,relatedUser{id}}",
    "applicantInfo",
    "dateCreated",
    "dateUpdated",
    "organizationType",
    "applicationType",
    "status",
    "employeeFactory{id,nameEn,nameBn}",
    "trackingNumber",
    "employeeDependentInfo",
    "employeeBankInfo",
    "employeeAccidentInfo",
    "employeeChildrenInfo",
    "institutionInfo",
    "metadata",
    "educations{edges{node{id,childNameEn,childNameBn}}}",
    "cfApplicationSummary{id,applicationData,cfApplicationSummary {edges {node {id,status}}}}",
    "eisApplicationSummary{id,applicationData,eisApplicationSummary {edges {node {id,status}}}}",
    "blwfApplicationSummary{id,applicationData,blwfApplicationSummary {edges {node {id,status}}}}",
    "grantMoney {id,grantMoney,applicationTypeNameEn,applicationTypeNameBn}",
    "grantAmount",
    "submittedBy",
    "associationType",
    "applicationFor",
    "applicationReceiveDate",
    "applicationForwardDate",
    "deceasedWorkerInfo",
    "eisApprovedAmount",
    "eisCalculatedAmount",
    "eisPaymentType",
    "eisInitialMonthlyAmount",
    "eisMonthlyAmount",
    "initialReplacementRate",
    "pvFactor",
    "eisVerified",
    "deceasedWorkerInfo",
    "eisApprovalIds",
    "eisApprovedByIds",
    "lastMovementDate",
    "doctorsFlag",
    "doctorsRecommendedDonation",
    "doctorsDiagnosis",
    "committeeRemarks",
    "rejectedIds",
    "workforceApplicationMovements{id,dateCreated,status,applicationTo {id,loginName}}"
  ];
  const payload = formatPageQueryWithCount("workforceApplication", filters, projections);
  return graphql(payload, "WORKFORCE_APPLICATIONS");
}
export function fetchApplicationsSummaryDashboard(mm, filters) {
  const present_location_projection = "presentLocation" + mm.getProjection("location.Location.FlatProjection");
  const permanent_location_projection = "permanentLocation" + mm.getProjection("location.Location.FlatProjection");

  const projections = [
    "id",
    "workforceEmployee{" +
    present_location_projection +
    permanent_location_projection +
    "id,firstNameBn,lastNameBn,firstNameEn,lastNameEn,otherName,phoneNumber,email,status,gender,birthCertificateNo,nid,passportNo,permanentAddress,presentAddress,position,monthlyEarning,fatherNameBn,fatherNameEn,motherNameBn,motherNameEn,spouseNameBn,spouseNameEn,maritalStatus,citizenship,privacyLaw,insuranceNumber,birthDate,employeeType,lifeStatus,deathDate,relatedUser{id}}",
    "applicantInfo",
    "dateCreated",
    "dateUpdated",
    "organizationType",
    "applicationType",
    "status",
    "employeeFactory{id,nameEn,nameBn}",
    "trackingNumber",
    "employeeDependentInfo",
    "workforceEmployeeDependentApplication{edges{node{id,relationWithWorker}}}",
    "employeeBankInfo",
    "employeeAccidentInfo",
    "employeeChildrenInfo",
    "institutionInfo",
    "metadata",
    "educations{edges{node{id,childNameEn,childNameBn}}}",
    "cfApplicationSummary{id}",
    "eisApplicationSummary{id}",
    "blwfApplicationSummary{id}",
    "grantMoney {id,grantMoney,applicationTypeNameEn,applicationTypeNameBn}",
    "grantAmount",
    "submittedBy",
    "associationType",
    "applicationFor",
    "applicationReceiveDate",
    "applicationForwardDate",
    "deceasedWorkerInfo",
    "eisApprovedAmount",
    "eisCalculatedAmount",
    "eisPaymentType",
    "eisInitialMonthlyAmount",
    "eisMonthlyAmount",
    "initialReplacementRate",
    "pvFactor",
    "eisVerified",
    "deceasedWorkerInfo",
    "eisApprovalIds",
    "eisApprovedByIds",
    "rejectedIds"
  ];
  const payload = formatPageQueryWithCount("workforceApplication", filters, projections);
  return graphql(payload, "WORKFORCE_APPLICATIONS_DASHBOARD");
}

export function fetchEisCoordinatorDashboardApplications(filters) {
  const projections = [
    "id",
    "dateCreated",
    "associationType",
    "status",
    "applicationType",
    "eisVerified",
    "workforceEmployee{gender}",
    "deceasedWorkerInfo",
    "employeeAccidentInfo",
    "employeeDependentInfo",
    "workforceEmployeeDependentApplication{edges{node{id,relationWithWorker}}}",
  ];
  const countFilters = filters.filter((filterValue) => !filterValue.startsWith("orderBy"));
  const applicationFilterString = filters.length > 0 ? `(${filters.join(", ")})` : "";
  const countFilterString = (additionalFilters = []) => {
    const allFilters = [...countFilters, ...additionalFilters];
    return allFilters.length > 0 ? `(${allFilters.join(", ")})` : "";
  };
  const payload = `
    query {
      workforceApplication${applicationFilterString} {
        totalCount
        pageInfo { hasNextPage, hasPreviousPage, startCursor, endCursor }
        edges {
          node {
            ${projections.join(",")}
          }
        }
      }
      total: workforceApplication${countFilterString()} {
        totalCount
      }
      approved: workforceApplication${countFilterString(['statusIn: ["approved_by_committee"]'])} {
        totalCount
      }
      rejected: workforceApplication${countFilterString(['statusIn: ["rejected"]'])} {
        totalCount
      }
      factoryCount: workforceApplication${countFilterString(['statusIn: ["new"]'])} {
        totalCount
      }
      associationCount: workforceApplication${countFilterString(['statusIn: ["forward_to_association"]'])} {
        totalCount
      }
      eisLevelCount: workforceApplication${countFilterString(['statusNotIn: ["forward_to_association","new","draft","revert","revert_to_applicant"]'])} {
        totalCount
      }
    }
  `;
  return graphql(payload, "WORKFORCE_EIS_COORDINATOR_DASHBOARD_APPLICATIONS");
}

export function fetchApplicationStatusCounts(filters = []) {
  const filterString = filters.length > 0 ? `(${filters.join(", ")})` : "";
  const approvedFilterString = `(statusIn: ["approved_by_committee"]${filters.length > 0 ? `, ${filters.join(", ")}` : ""})`;
  const rejectedFilterString = `(statusIn: ["rejected"]${filters.length > 0 ? `, ${filters.join(", ")}` : ""})`;
  const payload = `
    query {
      total: workforceApplication${filterString} {
        totalCount
      }
      approved: workforceApplication${approvedFilterString} {
        totalCount
      }
      rejected: workforceApplication${rejectedFilterString} {
        totalCount
      }
    }
  `;
  return graphql(payload, "WORKFORCE_APPLICATION_STATUS_COUNTS");
}
export function fetchSummaryApplications(mm, filters) {
  const projections = ["id", "dateCreated", "organizationType", "applicationData", "status", "name", "meetingDate", "month", "year", "sectionType", "userIds"];
  const payload = formatPageQueryWithCount("workforceApplicationSummary", filters, projections);
  return graphql(payload, "WORKFORCE_APPLICATIONS_SUMMARY");
}

export function fetchApplication(mm, filters) {
  const present_location_projection = "presentLocation" + mm.getProjection("location.Location.FlatProjection");
  const permanent_location_projection = "permanentLocation" + mm.getProjection("location.Location.FlatProjection");

  const projections = [
    "id",
    "workforceEmployee{" +
    present_location_projection +
    permanent_location_projection +
    ",id,firstNameBn,lastNameBn,firstNameEn,lastNameEn,otherName,phoneNumber,email,status,gender,birthCertificateNo,nid,passportNo,permanentAddress,presentAddress,position,monthlyEarning,fatherNameBn,fatherNameEn,motherNameBn,motherNameEn,spouseNameBn,spouseNameEn,maritalStatus,citizenship,privacyLaw,insuranceNumber,birthDate,employeeType,lifeStatus,deathDate,relatedUser{id}}",
    "applicantInfo",
    "organizationType",
    "dateCreated",
    "applicationType",
    "status",
    "trackingNumber",
    "employeeDependentInfo",
    "employeeBankInfo",
    "employeeAccidentInfo",
    "employeeChildrenInfo",
    "workforceApplicationMovements{id,dateCreated,status}",
    "institutionInfo",
    "educations{edges{node{id,childNameEn,childNameBn,childBirthDate,childBirthCertificateNo,childNidNo,studyClass,institution,educationLevel,educationBoard,passingYear,rollNumber,registrationNumber,result}}}",
    // "workforceEmployeeDependentApplication{edges{node{id,nameBn,nameEn,fatherNameBn,fatherNameEn,motherNameBn,motherNameEn,nid,birthDate,percentageOfCfGrant,phoneNumber,presentLocation {id},presentAddress,permanentLocation {id},permanentAddress}}}",
    "workforceEmployeeDependentApplication{edges{node{id,dateCreated,nameBn,nameEn,fatherNameBn,fatherNameEn,maritalStatus,gender,percentageOfCfGrant,occupation,email,phoneNumber,birthDate,nid,birthCertificateNo,disabilityStatus,disabilityType,lastVerificationDate,relationWithWorker,attachments,isEligible,remarks,status,employeeBankingDependents{edges{node{id}}},presentAddress,permanentAddress," +
    present_location_projection +
    permanent_location_projection +
    ",bankingInfo{id}}}}",
    "employeeBankingInfoApplication{edges{node{id,dateCreated,nameBn,nameEn,accountNo,accountHolderName,accountHolderType,status, routingNumber, branch{id,nameBn,nameEn,bankCode,branchCode,routingNumber,districtNameEn,districtNameBn,parent{id,nameBn,nameEn}},dependant{id},relationWithDependent}}}",
    "metadata",
    "employeeFactory{id, nameBn, nameEn,membershipNo,registrationDate,registrationExpiryDate,allAssociation{id,nameBn,nameEn,startDate}}",
    "cfApplicationSummary{id}",
    "eisApplicationSummary{id}",
    "blwfApplicationSummary{id}",
    "grantAmount",
    "grantMoney {id,grantMoney,applicationTypeNameEn,applicationTypeNameBn}",
    "submittedBy",
    "associationType",
    "applicationFor",
    "deceasedWorkerInfo",
    "eisApprovedAmount",
    "eisCalculatedAmount",
    "eisPaymentType",
    "eisInitialMonthlyAmount",
    "eisMonthlyAmount",
    "initialReplacementRate",
    "pvFactor",
    "lastBaseSalary",
    "doctorsEntry",
    "applicantInfoVerification",
    "applicantInfoVerificationRemarks",
    "deceasedWorkerInfoVerification",
    "deceasedWorkerInfoVerificationRemarks",
    "doctorsEntryVerification",
    "doctorsEntryVerificationRemarks",
    "employeeAccidentInfoVerification",
    "employeeAccidentInfoVerificationRemarks",
    "employeeBankInfoVerification",
    "employeeBankInfoVerificationRemarks",
    "employeeChildrenInfoVerification",
    "employeeChildrenInfoVerificationRemarks",
    "employeeDependentInfoVerification",
    "employeeDependentInfoVerificationRemarks",
    "institutionInfoVerification",
    "institutionInfoVerificationRemarks",
    "metadataVerification",
    "metadataVerificationRemarks",
    "workforceEmployeeVerification",
    "workforceEmployeeVerificationRemarks",
    "eisApprovalIds",
    "eisApprovedByIds",
    "doctorsFlag",
    "doctorsRecommendedDonation",
    "doctorsDiagnosis",
    "committeeId",
    "committeeRemarks",
    "rejectedIds"
  ];
  // const filterArray = filters
  //   ? Object.entries(filters).map(([key, value]) => `${key}: "${value}"`)
  //   : [];

  const payload = formatPageQueryWithCount("workforceApplication", filters, projections);

  return graphql(payload, "WORKFORCE_APPLICATION");
}
export function fetchWorkforceUserRoleWiseUser(mm, variables) {
  return graphqlWithVariables(
    `
      query ($roleIds: [String!], $orderBy: [String]) {
        workforceUserRole(roleIdIn: $roleIds, orderBy: $orderBy) {
          id
          roleId
          userId
          lastName
          otherNames
        }
      }
    `,
    variables,
    ["ADMIN_WORKFORCE_ROLE_WISE_USERS_REQ", "ADMIN_WORKFORCE_ROLE_WISE_USERS_RESP", "ADMIN_WORKFORCE_ROLE_WISE_USERS_ERR"],
  );
}

export function fetchApplicationWiseMovementList(mm, variables) {
  return graphqlWithVariables(
    `
      query ($applicationId: String) {
        workforceApplicationMovement(applicationId: $applicationId) {
          edges {
            node {
              id
              status
              revertNote
              note
              dateCreated
              application {
                id
                eisApprovalIds
                eisApprovedByIds
                rejectedIds
              }
              applicationFrom {
                id
                lastName
                otherNames
                loginName
              }
              applicationTo {
                id
                lastName
                otherNames
                loginName
                userRoles {
                  role {
                    id
                    name
                  }
                }
              }
            }
          }
        }
      }
    `,
    variables,
    ["WORKFORCE_APPLICATIONS_MOVEMENT_REQ", "WORKFORCE_APPLICATIONS_MOVEMENT_RESP", "WORKFORCE_APPLICATIONS_MOVEMENT_ERR"],
  );
}

export function fetchApplicationMovementsSummary(mm, filters) {
  const projections = [
    "id",
    "applicationId",
    "note",
    "action",
    "toEmployeeRecordId",
    "fromEmployeeRecordId",
    "toOfficeUnitOrganogramId",
    "fromOfficeUnitOrganogramId",
    "toOfficeId",
    "fromOfficeId",
    "toOfficeUnitId",
    "fromOfficeUnitId",
    "isCurrent",
    "isCc",
    "isCommitteeHead",
    "isCommitteeMember",
    "toEmployeeNameBng",
    "fromEmployeeNameBng",
    "toEmployeeNameEng",
    "fromEmployeeNameEng",
    "toEmployeeDesignationBng",
    "fromEmployeeDesignationBng",
    "toOfficeNameBng",
    "fromOfficeNameBng",
    "toEmployeeUnitNameBng",
    "fromEmployeeUnitNameBng",
    "fromEmployeeUsername",
    "deadlineDate",
    "status",
    "revertNote",
    "isReverted",
    "revertedById",
    "revertingDate",
    "applicationFromId",
    "applicationToId",
    "toRoleId",
    "fromRoleId",
    "fromOfficeDesignationId",
    "toOfficeDesignationId",
  ];
  const payload = formatPageQueryWithCount("workforceApplicationMovement", filters, projections);
  return graphql(payload, "WORKFORCE_APPLICATION_MOVEMENTS");
}

export function fetchApplicationMovement(mm, filters) {
  const projections = [
    "id",
    "applicationId",
    "note",
    "action",
    "toEmployeeRecordId",
    "fromEmployeeRecordId",
    "toOfficeUnitOrganogramId",
    "fromOfficeUnitOrganogramId",
    "toOfficeId",
    "fromOfficeId",
    "toOfficeUnitId",
    "fromOfficeUnitId",
    "isCurrent",
    "isCc",
    "isCommitteeHead",
    "isCommitteeMember",
    "toEmployeeNameBng",
    "fromEmployeeNameBng",
    "toEmployeeNameEng",
    "fromEmployeeNameEng",
    "toEmployeeDesignationBng",
    "fromEmployeeDesignationBng",
    "toOfficeNameBng",
    "fromOfficeNameBng",
    "toEmployeeUnitNameBng",
    "fromEmployeeUnitNameBng",
    "fromEmployeeUsername",
    "deadlineDate",
    "status",
    "revertNote",
    "isReverted",
    "revertedById",
    "revertingDate",
    "applicationFromId",
    "applicationToId",
  ];
  const payload = formatPageQueryWithCount("workforceApplicationMovement", filters, projections);
  return graphql(payload, "WORKFORCE_APPLICATION_MOVEMENT");
}

export function fetchApplicationPackage(mm, filters) {
  const projections = ["id", "applicationData", "meetingDate", "status", "name", "remarks", "year", "month", "organizationType", "sectionType", "userIds"];
  const payload = formatPageQueryWithCount("workforceApplicationSummary", filters, projections);
  return graphql(payload, "WORKFORCE_APPLICATION_SUMMARY");
}

export function fetchDiseases(mm, filters) {
  const projections = ["id", "grade", "diseaseType", "diseaseName", "diseaseNo", "minimumDonationAmount", "maximumDonationAmount", "status"];
  const payload = formatPageQueryWithCount("workforceDiseases", filters, projections);
  return graphql(payload, "WORKFORCE_DISEASES");
}

export function fetchWorkforceEmployee(mm, filters) {
  const present_location_projection = "presentLocation" + mm.getProjection("location.Location.FlatProjection");
  const permanent_location_projection = "permanentLocation" + mm.getProjection("location.Location.FlatProjection");
  const projections = [
    "id",
    "firstNameBn",
    "lastNameBn",
    "firstNameEn",
    "lastNameEn",
    "otherName",
    "phoneNumber",
    "email",
    "status",
    "gender",
    "birthCertificateNo",
    "nid",
    "passportNo",
    "permanentAddress",
    "presentAddress",
    "position",
    "monthlyEarning",
    "fatherNameBn",
    "fatherNameEn",
    "motherNameBn",
    "motherNameEn",
    "spouseNameBn",
    "spouseNameEn",
    "maritalStatus",
    "citizenship",
    "privacyLaw",
    "insuranceNumber",
    "birthDate",
    "employeeType",
    "lifeStatus",
    "deathDate",
    "relatedUser{id}",
    "workforceFactory{id,nameEn,nameBn}",
    present_location_projection,
    permanent_location_projection,
  ];
  const payload = formatPageQueryWithCount("workforceEmployerEmployees", filters, projections);
  return graphql(payload, "WORKFORCE_EMPLOYEE");
}

export function fetchDependent(mm, filters) {
  const present_location_projection = "presentLocation" + mm.getProjection("location.Location.FlatProjection");
  const permanent_location_projection = "permanentLocation" + mm.getProjection("location.Location.FlatProjection");
  const projections = [
    "id",
    "firstNameBn",
    "lastNameBn",
    "firstNameEn",
    "lastNameEn",
    "phoneNumber",
    "email",
    "maritalStatus",
    "gender",
    "occupation",
    "birthDate",
    "nid",
    "lifeStatus",
    "relationType",
    "relationWithWorker",
    "status",
    "percentageOfCfGrant",
    present_location_projection,
    permanent_location_projection,
  ];
  const payload = formatPageQueryWithCount("workforceEmployeeDependent", filters, projections);
  return graphql(payload, "WORKFORCE_EMPLOYEE_DEPENDENT");
}

export function fetchWorkforceEmployeeDependent(mm, filters) {
  const projections = [
    "id",
    "nameEn",
    "nameEn",
    "relationWithWorker",
    "status",
    "percentageOfCfGrant",
    "bankAccountNo",
    "nid",
    'phoneNumber',
    "bank{id,nameEn,nameBn,routingNumber,parent{id,nameBn}}",
    "bankAccountHolderName",
    "dateCreated",
  ];
  const payload = formatPageQueryWithCount("workforceEmployeeDependent", filters, projections);
  return graphql(payload, "WORKFORCE_EMPLOYEE_DEPENDENT");
}

export function fetchService(mm, filters) {
  const projections = [
    "id",
    "workforceCompany{id}",
    "workforceFactory{id}",
    "workforceOffice{id}",
    "position",
    "joinDate",
    "resignationDate",
    "resignationReason",
    "monthlySalary",
    "status",
    "workforceEmployee{id,firstNameEn,firstNameBn,lastNameEn,lastNameBn}",
  ];
  const payload = formatPageQueryWithCount("workforceEmployeeDesignation", filters, projections);
  return graphql(payload, "WORKFORCE_EMPLOYEES_SERVICE");
}

export function createRepresentative(mutation, clientMutationLabel) {
  console.log({ mutation });
  const requestedDateTime = new Date();
  return graphql(mutation.payload, ["REP_MUTATION_REQ", "REP_CREATE_REP_RESP", "REP_MUTATION_ERR"], {
    clientMutationId: mutation.clientMutationId,
    clientMutationLabel,
    requestedDateTime,
  });
}

export function updateRepresentative(representativeData, clientMutationLabel) {
  const mutation = formatMutation("updateWorkforceRepresentative", formatRepresentativeGQL(representativeData), clientMutationLabel);
  const requestedDateTime = new Date();
  return graphql(mutation.payload, ["ORG_MUTATION_REQ", "ORG_UPDATE_ORG_RESP", "ORG_MUTATION_ERR"], {
    clientMutationId: mutation.clientMutationId,
    clientMutationLabel,
    requestedDateTime,
  });
}

export function createWorkforceOrganization(organization, clientMutationLabel) {
  const mutation = formatMutation("createWorkforceOrganization", formatOrganizationGQL(organization), clientMutationLabel);
  const requestedDateTime = new Date();
  return graphql(mutation.payload, ["ORG_MUTATION_REQ", "ORG_CREATE_ORG_RESP", "ORG_MUTATION_ERR"], {
    clientMutationId: mutation.clientMutationId,
    clientMutationLabel,
    requestedDateTime,
  });
}

export function updateWorkforceOrganization(representative, clientMutationLabel) {
  const mutation = formatMutation("updateWorkforceOrganization", formatOrganizationGQL(representative), clientMutationLabel);
  const requestedDateTime = new Date();
  return graphql(mutation.payload, ["ORG_MUTATION_REQ", "ORG_UPDATE_ORG_RESP", "ORG_MUTATION_ERR"], {
    clientMutationId: mutation.clientMutationId,
    clientMutationLabel,
    requestedDateTime,
    id: representative.id,
  });
}
export function createWorkforceOtherCompensation(compensation, clientMutationLabel) {
  const mutation = formatMutation("createWorkforceOtherCompensationInfo", formatWorkforceOtherCompensationGQL(compensation), clientMutationLabel);
  const requestedDateTime = new Date();
  return graphql(mutation.payload, ["COMPENSATION_MUTATION_REQ", "COMPENSATION_CREATE_COMPENSATION_RESP", "COMPENSATION_MUTATION_ERR"], {
    clientMutationId: mutation.clientMutationId,
    clientMutationLabel,
    requestedDateTime,
  });
}

export function updateWorkforceOtherCompensation(compensation, clientMutationLabel) {
  const mutation = formatMutation("updateWorkforceOtherCompensationInfo", formatWorkforceOtherCompensationGQL(compensation), clientMutationLabel);
  const requestedDateTime = new Date();
  return graphql(mutation.payload, ["COMPENSATION_MUTATION_REQ", "COMPENSATION_UPDATE_COMPENSATION_RESP", "COMPENSATION_MUTATION_ERR"], {
    clientMutationId: mutation.clientMutationId,
    clientMutationLabel,
    requestedDateTime,
  });
}

///registration actions///
export function createWorkforceOtp(workforceOtp, clientMutationLabel) {
  const mutation = `mutation {
  createWorkforceOtp(
    nameBn: "${workforceOtp.firstNameBn}",
    firstNameEn: "${workforceOtp.firstNameEn}",
    lastNameEn: "",
    nid: "${workforceOtp?.NID}",
    birthCertificateNo: "${workforceOtp?.birthCertificateNo}",
    phoneNumber: "${workforceOtp.mobile}",
    status: "${WORKFORCE_STATUS.ACTIVE}"
  ) {
    internalId
    error
    message
    code
  }
}`;
  // const mutation = formatMutation(
  //   "createWorkforceOtp",
  //   formatWorkforceOtpGQL(workforceOtp),
  //   clientMutationLabel,
  // );
  const requestedDateTime = new Date();
  return graphql(mutation, ["OTP_MUTATION_REQ", "OTP_CREATE_OTP_RESP", "OTP_MUTATION_ERR"], {
    clientMutationId: mutation.clientMutationId,
    clientMutationLabel,
    requestedDateTime,
  });
}

export function createWorkforceUser(workforceUser, clientMutationLabel) {
  const mutation = `mutation {
  createWorkforceUser(
    nameBn: "${workforceUser.firstNameBn}",
    firstNameEn: "${workforceUser.firstNameEn}",
    lastNameEn: " ",
    nid: "${workforceUser?.NID || ""}",
    birthCertificateNo: "${workforceUser?.birthCertificateNo || ""}",
    phoneNumber: "${workforceUser.mobile}",
    status: "${WORKFORCE_STATUS.ACTIVE}",
    username: "",
    password: "${workforceUser?.password}",
  ) {
    internalId
  }
}`;
  const requestedDateTime = new Date();
  return graphql(mutation, ["USER_MUTATION_REQ", "USER_CREATE_USER_RESP", "USER_MUTATION_ERR"], {
    clientMutationId: mutation.clientMutationId,
    clientMutationLabel,
    requestedDateTime,
  });
}

export function fetchWorkforceDocument(mm, filters) {
  const projections = [
    "id",
    "path",
    "url",
    "status",
    "documentType",
    "holderType",
    "note",
    "workforceApplication{id}",
    "workforceDependent{id}",
    "workforceEmployeeBankingInfo{id}",
    "workforceDocumentType{id,nameBn,nameEn,documentType,mandatoryForApplicant,formStepNo,fieldId}",
    "workforceDocumentMapDocumentId{edges{node{workforceApplication{id},workforceDocument{id},verifiedBy{id},verifiedByRole{id},verificationDate,note,status}}}",
    "isVerifyRequest",
    "verifyRequestReason",
  ];
  const payload = formatPageQueryWithCount("workforceDocuments", filters, projections);
  return graphql(payload, "WORKFORCE_DOCUMENT");
}
export function fetchWorkforceLiveCheckRequest(mm, filters) {
  const projections = [
    "id",
    "status",
    "workforceApplication{id}",
    "workforceApplicationSummary{id}",
    "workforceEmployeeDependent{id}",
    "workforceDocument{id,path,url}",
    "processedBy{id}",
    "isApproved",
    "processingDate",
    "approvalDate",
    "beneficiaryId",
    "beneficiaryNameEn",
    "beneficiaryNameBn",
    "reason",
    "phoneNumber",
    "path",
    "url"
  ];
  const payload = formatPageQueryWithCount("workforceLiveCheckRequests", filters, projections);
  return graphql(payload, "WORKFORCE_DOCUMENT");
}

export function fetchWorkforceDocumentMap(mm, filters) {
  const projections = [
    "id",
    "workforceApplicationId{id}",
    "workforceDocumentId{id}",
    "verifiedById{id}",
    "verifiedByRoleId{id}",
    "verificationDate",
    "note",
    "status",
  ];
  const payload = formatPageQueryWithCount("workforceDocumentMap", filters, projections);
  return graphql(payload, "WORKFORCE_DOCUMENT");
}

export function fetchWorkforceOtherCompensation(mm, filters) {
  const projections = [
    "id",
    "entryBy",
    "dateOfCompensation",
    "amount",
    "statusOfPayment",
    "isEisBenefitAdjustmentEligible",
    "receivedFromOrganization",
    "remarks",
    "paymentType",
  ];
  const payload = formatPageQueryWithCount("workforceOtherCompensationInfo", filters, projections);
  return graphql(payload, "WORKFORCE_OTHER_COMPENSATION");
}

export function createWorkforceDocument(workforceDocumentType, clientMutationLabel) {
  const mutation = formatMutation("createWorkforceDocument", formatWorkforceDocumentGQL(workforceDocumentType), clientMutationLabel);
  const requestedDateTime = new Date();
  return graphql(mutation.payload, ["DOCUMENT_MUTATION_REQ", "DOCUMENT_CREATE_DOCUMENT_RESP", "DOCUMENT_MUTATION_ERR"], {
    clientMutationId: mutation.clientMutationId,
    clientMutationLabel,
    requestedDateTime,
  });
}

export function fetchWorkforceTempDocuments(mm, filters) {
  const projections = [
    "id",
    "formStepNo",
    "fieldKey",
    "documentType",
    "uploadCategory",
    "itemIndex",
    "fileName",
    "path",
    "url",
    "workforceApplication{id}",
    "workforceDocumentType{id,fieldId,documentType,formStepNo,nameEn,nameBn,mandatoryForApplicant}",
  ];
  const payload = formatPageQueryWithCount("workforceTempDocuments", filters, projections);
  return graphql(payload, "WORKFORCE_TEMP_DOCUMENT");
}

export function upsertWorkforceTempDocument(tempDoc, clientMutationLabel) {
  const mutation = formatMutation("upsertWorkforceTempDocument", formatWorkforceTempDocumentGQL(tempDoc), clientMutationLabel);
  const requestedDateTime = new Date();
  return graphql(mutation.payload, ["TEMP_DOCUMENT_MUTATION_REQ", "TEMP_DOCUMENT_UPSERT_RESP", "TEMP_DOCUMENT_MUTATION_ERR"], {
    clientMutationId: mutation.clientMutationId,
    clientMutationLabel,
    requestedDateTime,
  });
}

export function deleteWorkforceTempDocument(tempDoc, clientMutationLabel) {
  const mutation = formatMutation("deleteWorkforceTempDocument", formatDeleteWorkforceTempDocumentGQL(tempDoc), clientMutationLabel);
  const requestedDateTime = new Date();
  return graphql(mutation.payload, ["TEMP_DOCUMENT_MUTATION_REQ", "TEMP_DOCUMENT_DELETE_RESP", "TEMP_DOCUMENT_MUTATION_ERR"], {
    clientMutationId: mutation.clientMutationId,
    clientMutationLabel,
    requestedDateTime,
  });
}

export const setDraftApplicationId = (applicationId) => ({
  type: "SET_DRAFT_APPLICATION_ID",
  payload: applicationId,
});

export const hydrateTempDocuments = (payload) => ({
  type: "HYDRATE_TEMP_DOCUMENTS",
  payload,
});

export const resetAllUploadState = () => ({
  type: "RESET_ALL_UPLOAD_STATE",
});

export function updateWorkforceDocument(workforceDocumentType, clientMutationLabel) {
  const mutation = formatMutation("updateWorkforceDocument", formatWorkforceDocumentGQL(workforceDocumentType), clientMutationLabel);
  const requestedDateTime = new Date();
  return graphql(mutation.payload, ["DOCUMENT_MUTATION_REQ", "DOCUMENT_UPDATE_DOCUMENT_RESP", "DOCUMENT_MUTATION_ERR"], {
    clientMutationId: mutation.clientMutationId,
    clientMutationLabel,
    requestedDateTime,
  });
}

export function updateTrainedWorkforceDocument(workforceDocumentType, clientMutationLabel) {
  const mutation = formatMutation("updateTrainBeneficiaryPhoto", formatWorkforceDocumentGQL(workforceDocumentType), clientMutationLabel);
  const requestedDateTime = new Date();
  return graphql(mutation.payload, ["DOCUMENT_MUTATION_REQ", "DOCUMENT_UPDATE_DOCUMENT_RESP", "DOCUMENT_MUTATION_ERR"], {
    clientMutationId: mutation.clientMutationId,
    clientMutationLabel,
    requestedDateTime,
  });
}


export function createWorkforceDocumentMap(workforceDocumentType, clientMutationLabel) {
  const mutation = formatMutation("createWorkforceDocumentMap", formatWorkforceDocumentMapGQL(workforceDocumentType), clientMutationLabel);
  const requestedDateTime = new Date();
  return graphql(mutation.payload, ["DOCUMENT_MUTATION_MAP_REQ", "DOCUMENT_MAP_CREATE_DOCUMENT_RESP", "DOCUMENT_MUTATION_MAP_ERR"], {
    clientMutationId: mutation.clientMutationId,
    clientMutationLabel,
    requestedDateTime,
  });
}

export function updateWorkforceDocumentMap(workforceDocumentType, clientMutationLabel) {
  const mutation = formatMutation("updateWorkforceDocumentMap", formatWorkforceDocumentMapGQL(workforceDocumentType), clientMutationLabel);
  const requestedDateTime = new Date();
  return graphql(mutation.payload, ["DOCUMENT_MUTATION_MAP_REQ", "DOCUMENT_MAP_UPDATE_DOCUMENT_RESP", "DOCUMENT_MUTATION_MAP_ERR"], {
    clientMutationId: mutation.clientMutationId,
    clientMutationLabel,
    requestedDateTime,
  });
}

export function createWorkforceOrganizationUnit(unit, clientMutationLabel) {
  const mutation = formatMutation("createWorkforceOrganizationUnit", formatUnitGQL(unit), clientMutationLabel);
  const requestedDateTime = new Date();
  return graphql(mutation.payload, ["ORG_UNIT_MUTATION_REQ", "ORG_UNIT_CREATE_RESP", "ORG_MUTATION_ERR"], {
    clientMutationId: mutation.clientMutationId,
    clientMutationLabel,
    requestedDateTime,
  });
}

export function updateWorkforceOrganizationUnit(unit, clientMutationLabel) {
  const mutation = formatMutation("updateWorkforceOrganizationUnit", formatUnitGQL(unit), clientMutationLabel);
  const requestedDateTime = new Date();
  return graphql(mutation.payload, ["ORG_UNIT_MUTATION_REQ", "ORG_UNIT_CREATE_RESP", "ORG_MUTATION_ERR"], {
    clientMutationId: mutation.clientMutationId,
    clientMutationLabel,
    requestedDateTime,
    id: unit.id,
  });
}

export function createOrganizationEmployee(employee, clientMutationLabel) {
  const mutation = formatMutation("createWorkforceOrganizationEmployee", formatOrganizationEmployeeGQL(employee), clientMutationLabel);
  const requestedDateTime = new Date();
  return graphql(mutation.payload, ["WORKFORCE_ORGANIZATION_EMPLOYEES_REQ", "WORKFORCE_ORGANIZATION_EMPLOYEES_RESP", "WORKFORCE_ORGANIZATION_EMPLOYEES_ERR"], {
    clientMutationId: mutation.clientMutationId,
    clientMutationLabel,
    requestedDateTime,
  });
}

export function updateOrganizationEmployee(employee, clientMutationLabel) {
  const mutation = formatMutation("updateWorkforceOrganizationEmployee", formatOrganizationEmployeeGQL(employee), clientMutationLabel);
  const requestedDateTime = new Date();
  return graphql(mutation.payload, ["WORKFORCE_ORGANIZATION_EMPLOYEES_REQ", "WORKFORCE_ORGANIZATION_EMPLOYEES_RESP", "WORKFORCE_ORGANIZATION_EMPLOYEES_ERR"], {
    clientMutationId: mutation.clientMutationId,
    clientMutationLabel,
    requestedDateTime,
    id: employee.id,
  });
}

export function createWorkforceOffice(office, clientMutationLabel) {
  const mutation = formatMutation("createWorkforceEmployerOffice", formatWorkforceOfficeGQL(office), clientMutationLabel);
  const requestedDateTime = new Date();
  return graphql(mutation.payload, ["WORKFORCE_OFFICES_REQ", "WORKFORCE_OFFICES_RESP", "WORKFORCE_OFFICES_ERR"], {
    clientMutationId: mutation.clientMutationId,
    clientMutationLabel,
    requestedDateTime,
  });
}

export function updateWorkforceOffice(office, clientMutationLabel) {
  const mutation = formatMutation("updateWorkforceEmployerOffice", formatWorkforceOfficeGQL(office), clientMutationLabel);
  const requestedDateTime = new Date();
  return graphql(mutation.payload, ["WORKFORCE_OFFICES_REQ", "WORKFORCE_OFFICES_RESP", "WORKFORCE_OFFICES_ERR"], {
    clientMutationId: mutation.clientMutationId,
    clientMutationLabel,
    requestedDateTime,
  });
}

export function createWorkforceCompany(company, clientMutationLabel) {
  const mutation = formatMutation("createWorkforceEmployer", formatWorkforceCompanyGQL(company), clientMutationLabel);

  console.log({ mutation });
  const requestedDateTime = new Date();
  return graphql(mutation.payload, ["WORKFORCE_COMPANIES_REQ", "WORKFORCE_COMPANIES_RESP", "WORKFORCE_COMPANIES_ERR"], {
    clientMutationId: mutation.clientMutationId,
    clientMutationLabel,
    requestedDateTime,
  });
}

export function createWorkforceFactory(factory, clientMutationLabel) {
  const mutation = formatMutation("createWorkforceEmployerFactory", formatWorkforceFactoryGQL(factory), clientMutationLabel);
  const requestedDateTime = new Date();
  return graphql(mutation.payload, ["WORKFORCE_FACTORIES_REQ", "WORKFORCE_FACTORIES_RESP", "WORKFORCE_FACTORIES_ERR"], {
    clientMutationId: mutation.clientMutationId,
    clientMutationLabel,
    requestedDateTime,
  });
}

export function updateWorkforceFactory(factory, clientMutationLabel) {
  const mutation = formatMutation("updateWorkforceEmployerFactory", formatWorkforceFactoryGQL(factory), clientMutationLabel);
  const requestedDateTime = new Date();
  return graphql(mutation.payload, ["WORKFORCE_FACTORY_REQ", "WORKFORCE_FACTORY_RESP", "WORKFORCE_FACTORY_ERR"], {
    clientMutationId: mutation.clientMutationId,
    clientMutationLabel,
    requestedDateTime,
    id: factory.id,
  });
}

export function createWorkforceBeneficiary(beneficiary, clientMutationLabel) {
  const mutation = formatMutation("createWorkforceBeneficiary", formatWorkforceBeneficiaryGQL(beneficiary), clientMutationLabel);
  return graphql(mutation.payload, ["WORKFORCE_EMPLOYEES_REQ", "WORKFORCE_EMPLOYEES_RESP", "WORKFORCE_EMPLOYEES_ERR"], {
    clientMutationId: mutation.clientMutationId,
    clientMutationLabel,
  });
}
export function createWorkforceAssociation(association, clientMutationLabel) {
  const mutation = formatMutation("createWorkforceAllAssociation", formatWorkforceAssociationGQL(association), clientMutationLabel);
  const requestedDateTime = new Date();
  return graphql(mutation.payload, ["WORKFORCE_ALL_ASSOCIATIONS_REQ", "WORKFORCE_ALL_ASSOCIATIONS_RESP", "WORKFORCE_ALL_ASSOCIATIONS_ERR"], {
    clientMutationId: mutation.clientMutationId,
    clientMutationLabel,
    requestedDateTime,
  });
}

export function updateWorkforceAssociation(association, clientMutationLabel) {
  const mutation = formatMutation("updateWorkforceAllAssociation", formatWorkforceAssociationGQL(association), clientMutationLabel);
  const requestedDateTime = new Date();
  return graphql(mutation.payload, ["WORKFORCE_ALL_ASSOCIATIONS_REQ", "WORKFORCE_ALL_ASSOCIATIONS_RESP", "WORKFORCE_ALL_ASSOCIATIONS_ERR"], {
    clientMutationId: mutation.clientMutationId,
    clientMutationLabel,
    requestedDateTime,
    id: association.id,
  });
}
export function createWorkforceEmployee(employee, clientMutationLabel) {
  const mutation = formatMutation("createWorkforceEmployerEmployee", formatWorkforceEmployeeGQL(employee), clientMutationLabel);
  const requestedDateTime = new Date();
  return graphql(mutation.payload, ["WORKFORCE_EMPLOYEES_REQ", "WORKFORCE_EMPLOYEES_RESP", "WORKFORCE_EMPLOYEES_ERR"], {
    clientMutationId: mutation.clientMutationId,
    clientMutationLabel,
    requestedDateTime,
  });
}

export function updateWorkforceEmployee(employee, clientMutationLabel) {
  const mutation = formatMutation("updateWorkforceEmployerEmployee", formatWorkforceEmployeeGQL(employee), clientMutationLabel);
  const requestedDateTime = new Date();
  return graphql(mutation.payload, ["WORKFORCE_EMPLOYEES_REQ", "WORKFORCE_EMPLOYEES_RESP", "WORKFORCE_EMPLOYEES_ERR"], {
    clientMutationId: mutation.clientMutationId,
    clientMutationLabel,
    requestedDateTime,
    id: employee.id,
  });
}

export function createAccidentInfo(employee, clientMutationLabel) {
  const mutation = formatMutation("createWorkforceEmployeeAccident", formatWorkforceEmployeeAccidentInfoGQL(employee), clientMutationLabel);
  const requestedDateTime = new Date();
  return graphql(mutation.payload, ["WORKFORCE_EMPLOYEES_ACCIDENT_REQ", "WORKFORCE_EMPLOYEES_ACCIDENT_RESP", "WORKFORCE_EMPLOYEES_ACCIDENT_ERR"], {
    clientMutationId: mutation.clientMutationId,
    clientMutationLabel,
    requestedDateTime,
  });
}

export function updateAccidentInfo(employee, clientMutationLabel) {
  const mutation = formatMutation("updateWorkforceEmployeeAccident", formatWorkforceEmployeeAccidentInfoGQL(employee), clientMutationLabel);
  const requestedDateTime = new Date();
  return graphql(mutation.payload, ["WORKFORCE_EMPLOYEES_ACCIDENT_REQ", "WORKFORCE_EMPLOYEES_ACCIDENT_RESP", "WORKFORCE_EMPLOYEES_ACCIDENT_ERR"], {
    clientMutationId: mutation.clientMutationId,
    clientMutationLabel,
    requestedDateTime,
    id: employee.id,
  });
}

export function createAccountInfo(employee, clientMutationLabel) {
  const mutation = formatMutation("createWorkforceEmployeeAccountInfo", formatWorkforceEmployeeAccountInfoGQL(employee), clientMutationLabel);
  const requestedDateTime = new Date();
  return graphql(mutation.payload, ["WORKFORCE_EMPLOYEES_ACCOUNT_REQ", "WORKFORCE_EMPLOYEES_ACCOUNT_RESP", "WORKFORCE_EMPLOYEES_ACCOUNT_ERR"], {
    clientMutationId: mutation.clientMutationId,
    clientMutationLabel,
    requestedDateTime,
  });
}

export function updateAccountInfo(employee, clientMutationLabel) {
  const mutation = formatMutation("updateWorkforceEmployeeAccountInfo", formatWorkforceEmployeeAccountInfoGQL(employee), clientMutationLabel);
  const requestedDateTime = new Date();
  return graphql(mutation.payload, ["WORKFORCE_EMPLOYEES_ACCOUNT_REQ", "WORKFORCE_EMPLOYEES_ACCOUNT_RESP", "WORKFORCE_EMPLOYEES_ACCOUNT_ERR"], {
    clientMutationId: mutation.clientMutationId,
    clientMutationLabel,
    requestedDateTime,
    id: employee.id,
  });
}

export function createEmployeeDependent(employee, clientMutationLabel) {
  const mutation = formatMutation("createWorkforceEmployeeDependent", formatWorkforceEmployeeGQL(employee), clientMutationLabel);
  const requestedDateTime = new Date();
  return graphql(
    mutation.payload,
    ["EMPLOYEE_DEPENDENT_MUTATION_REQ", "EMPLOYEE_DEPENDENT_CREATE_EMPLOYEE_DEPENDENT_RESP", "EMPLOYEE_DEPENDENT_MUTATION_ERR"],
    {
      clientMutationId: mutation.clientMutationId,
      clientMutationLabel,
      requestedDateTime,
    },
  );
}

export function updateEmployeeDependent(employee, clientMutationLabel) {
  const mutation = formatMutation("updateWorkforceEmployeeDependent", formatEmployeeDependentGQL(employee), clientMutationLabel);
  const requestedDateTime = new Date();
  return graphql(
    mutation.payload,
    ["EMPLOYEE_DEPENDENT_MUTATION_REQ", "EMPLOYEE_DEPENDENT_UPDATE_EMPLOYEE_DEPENDENT_RESP", "EMPLOYEE_DEPENDENT_MUTATION_ERR"],
    {
      clientMutationId: mutation.clientMutationId,
      clientMutationLabel,
      requestedDateTime,
      id: employee.id,
    },
  );
}

export function createEmployeeService(employee, clientMutationLabel) {
  const mutation = formatMutation("createWorkforceEmployeeService", formatWorkforceEmployeeGQL(employee), clientMutationLabel);
  const requestedDateTime = new Date();
  return graphql(mutation.payload, ["EMPLOYEE_SERVICE_MUTATION_REQ", "EMPLOYEE_SERVICE_CREATE_EMPLOYEE_SERVICE_RESP", "EMPLOYEE_SERVICE_MUTATION_ERR"], {
    clientMutationId: mutation.clientMutationId,
    clientMutationLabel,
    requestedDateTime,
  });
}

export function updateEmployeeService(employee, clientMutationLabel) {
  const mutation = formatMutation("updateWorkforceEmployeeService", formatEmployeeDependentGQL(employee), clientMutationLabel);
  const requestedDateTime = new Date();
  return graphql(mutation.payload, ["EMPLOYEE_SERVICE_MUTATION_REQ", "EMPLOYEE_SERVICE_UPDATE_EMPLOYEE_SERVICE_RESP", "EMPLOYEE_SERVICE_MUTATION_ERR"], {
    clientMutationId: mutation.clientMutationId,
    clientMutationLabel,
    requestedDateTime,
    id: employee.id,
  });
}

export function updateWorkforceCompany(company, clientMutationLabel) {
  const mutation = formatMutation("updateWorkforceEmployer", formatWorkforceCompanyGQL(company), clientMutationLabel);
  const requestedDateTime = new Date();
  return graphql(mutation.payload, ["WORKFORCE_COMPANIES_REQ", "WORKFORCE_COMPANIES_RESP", "WORKFORCE_COMPANIES_ERR"], {
    clientMutationId: mutation.clientMutationId,
    clientMutationLabel,
    requestedDateTime,
    id: company?.id,
  });
}

export function updateStatusOfWorkforceCompany(company, clientMutationLabel) {
  const mutation = formatMutation("updateWorkforceEmployerStatus", formatWorkforceCompanyStatusGql(company), clientMutationLabel);
  const requestedDateTime = new Date();
  return graphql(mutation.payload, ["COMPANY_STATUS_MUTATION_REQ", "COMPANY_STATUS_UPDATE_RESP", "COMPANY_STATUS_MUTATION_ERR"], {
    clientMutationId: mutation.clientMutationId,
    clientMutationLabel,
    requestedDateTime,
    id: company?.id,
  });
}

////unit designation update /////////
export function createUnitDesignation(unitDesignation, clientMutationLabel) {
  const mutation = formatMutation("createWorkforceOrganizationUnitDesignation", formatUnitDesignationGQL(unitDesignation), clientMutationLabel);
  const requestedDateTime = new Date();
  return graphql(mutation.payload, ["UNIT_DESIGNATION_MUTATION_REQ", "UNIT_DESIGNATION_CREATE_UNIT_DESIGNATION_RESP", "UNIT_DESIGNATION_MUTATION_ERR"], {
    clientMutationId: mutation.clientMutationId,
    clientMutationLabel,
    requestedDateTime,
  });
}

export function updateUnitDesignation(unitDesignation, clientMutationLabel) {
  const mutation = formatMutation("updateWorkforceOrganizationUnitDesignation", formatUnitDesignationGQL(unitDesignation), clientMutationLabel);
  const requestedDateTime = new Date();
  return graphql(mutation.payload, ["UNIT_DESIGNATION_MUTATION_REQ", "UNIT_DESIGNATION_UPDATE_UNIT_DESIGNATION_RESP", "UNIT_DESIGNATION_MUTATION_ERR"], {
    clientMutationId: mutation.clientMutationId,
    clientMutationLabel,
    requestedDateTime,
    id: unitDesignation.id,
  });
}

export function fetchOrganization(mm, filters) {
  const location_projection = "location" + mm.getProjection("location.Location.FlatProjection");
  const projections = [
    "id",
    "nameEn",
    "nameBn",
    "phoneNumber",
    "email",
    "website",
    "parent{id,nameEn,nameBn}",
    "workforceRepresentative { id,nameBn,nameEn,position,email,phoneNumber,nid,birthDate, passportNo, address, " + location_projection + "}",
    "address",
    location_projection,
  ];
  const payload = formatPageQueryWithCount("workforceOrganizations", filters, projections);
  return graphql(payload, "WORKFORCE_ORGANIZATION");
}

export function fetchOrganizationUnit(mm, filters) {
  const projections = ["id", "nameEn", "nameBn", "phoneNumber", "email", "unitLevel", "parent{id,nameBn,nameEn}", " organization{id,nameBn,nameEn}"];
  const payload = formatPageQueryWithCount("workforceOrganizationUnits", filters, projections);
  return graphql(payload, "WORKFORCE_ORGANIZATION_UNIT");
}

///fetching workforce organization unit designations////
export function fetchUnitDesignation(mm, filters) {
  const projections = ["id", "nameEn", "nameBn", "designationLevel", "designationSequence", "unit{id,nameBn,nameEn}", "organization{id,nameBn,nameEn}"];
  const payload = formatPageQueryWithCount("workforceOrganizationUnitDesignations", filters, projections);
  return graphql(payload, "WORKFORCE_ORGANIZATION_UNIT_DESIGNATION");
}

///fetching workforce factory employee////
export function fetchFactoryEmployee(mm, filters) {
  const projections = [
    "id",
    "employeeDesignationEmployeeId{edges{node{id,workforceFactory{id}}}}",
    "workforceFactory{id, nameBn, nameEn,membershipNo,registrationDate,status,registrationExpiryDate,allAssociation{id,nameBn,nameEn,startDate}}",
    "relatedUser{id}",
  ];
  const payload = formatPageQueryWithCount("workforceEmployerEmployees", filters, projections);
  return graphql(payload, "WORKFORCE_EMPLOYEE");
}

///fetching employee designation details

export function fetchEmployeeDesignations(filters) {
  const projections = [
    "id",
    "nameBn",
    "email",
    "nid",
    "phoneNumber",
    "designations {id,status,designation{id,nameBn, nameEn,unit{nameBn,nameEn},organization{nameBn,nameEn}}}",
    "relatedUser {id,loginName}",
  ];
  const payload = formatPageQueryWithCount("workforceOrganizationEmployees", filters, projections);
  return graphql(payload, "WORKFORCE_ORGANIZATIONS_EMPLOYEE_DESIGNATIONS");
}

export function updateWorkforceOrganizationEmployeeDesignation(employeeDesignation, clientMutationLabel) {
  const mutation = formatMutation("updateWorkforceOrganizationEmployeeDesignation", formatEmployeeDesignationGQL(employeeDesignation), clientMutationLabel);
  const requestedDateTime = new Date();
  return graphql(mutation.payload, ["EMPLOYEE_DESIGNATION_MUTATION_REQ", "EMPLOYEE_DESIGNATION_MUTATION_ERR", "EMPLOYEE_DESIGNATION_UPDATE_RELEASE_RESP"], {
    clientMutationId: mutation.clientMutationId,
    clientMutationLabel,
    requestedDateTime,
    id: employeeDesignation.id,
  });
}

export function updateWorkforceOrganizationEmployeeAssignDesignation(employeeAssignDesignation, clientMutationLabel) {
  const mutation = formatMutation(
    "createWorkforceOrganizationEmployeeDesignation",
    formatEmployeeAssignDesignationGQL(employeeAssignDesignation),
    clientMutationLabel,
  );
  const requestedDateTime = new Date();
  return graphql(
    mutation.payload,
    ["EMPLOYEE_ASSIGN_DESIGNATION_MUTATION_REQ", "EMPLOYEE_ASSIGN_DESIGNATION_MUTATION_ERR", "EMPLOYEE_DESIGNATION_UPDATE_ASSIGN_RESP"],
    {
      clientMutationId: mutation.clientMutationId,
      clientMutationLabel,
      requestedDateTime,
      id: employeeAssignDesignation.id,
    },
  );
}

export function updateWorkforceEmployeeAssignDesignation(employeeAssignDesignation, clientMutationLabel) {
  const mutation = formatMutation(
    "updateWorkforceEmployeeDesignation",
    formatFactoryEmployeeAssignDesignationGQL(employeeAssignDesignation),
    clientMutationLabel,
  );
  const requestedDateTime = new Date();
  return graphql(
    mutation.payload,
    [
      "WORKFORCE_ EMPLOYEE_ASSIGN_DESIGNATION_MUTATION_REQ",
      "WORKFORCE_ EMPLOYEE_ASSIGN_DESIGNATION_MUTATION_ERR",
      "WORKFORCE_ EMPLOYEE_DESIGNATION_UPDATE_ASSIGN_RESP",
    ],
    {
      clientMutationId: mutation.clientMutationId,
      clientMutationLabel,
      requestedDateTime,
      id: employeeAssignDesignation.id,
    },
  );
}

///workforce bank  actions////
export function fetchBanksSummary(mm, filters) {
  const location_projection = "location" + mm.getProjection("location.Location.FlatProjection");
  const projections = ["id", "nameEn", "nameBn", "headquarterAddress", "routingNumber", "contactNumber", "parent{id}", "status", location_projection];
  const payload = formatPageQueryWithCount("banks", filters, projections);
  return graphql(payload, "WORKFORCE_BANKS");
}

export function fetchBank(mm, filters) {
  const location_projection = "location" + mm.getProjection("location.Location.FlatProjection");
  const projections = ["id", "nameEn", "nameBn", "headquarterAddress", "routingNumber", "contactNumber", "parent{id}", "status", "type", location_projection];
  const payload = formatPageQueryWithCount("banks", filters, projections);
  return graphql(payload, "WORKFORCE_BANK");
}
export function fetchEmployeeDependent(mm, filters) {
  const location_projection = "location" + mm.getProjection("location.Location.FlatProjection");
  const projections = ["id", "nid", "nameBn", "nameEn"];
  const payload = formatPageQueryWithCount("workforceEmployeeDependent", filters, projections);
  return graphql(payload, "WORKFORCE_DEPENDENT");
}

export function fetchBanksBranchSummary(mm, filters) {
  const location_projection = "location" + mm.getProjection("location.Location.FlatProjection");
  const projections = [
    "id",
    "name",
    "parentId",
    "headquarterAddress",
    "status",
    "branchName",
    "routingNumber",
    "contactNumber",
    location_projection,
    // "workforceRepresentative { id,nameBn,nameEn,position,email,nid,address,phoneNumber}",
    // "location{name,type,parent{name,type,parent{name,type,parent{name,type}}}}",
    // "address",
  ];
  const payload = formatPageQueryWithCount("banks", filters, projections);
  return graphql(payload, "WORKFORCE_BANK");
}

export function createBank(bank, clientMutationLabel) {
  const mutation = formatMutation("createWorkforceBank", formatBankGQL(bank), clientMutationLabel);

  console.log({ mutation });
  const requestedDateTime = new Date();
  return graphql(mutation.payload, ["BANK_MUTATION_REQ", "BANK_CREATE_BANK_RESP", "BANK_MUTATION_ERR"], {
    clientMutationId: mutation.clientMutationId,
    clientMutationLabel,
    requestedDateTime,
  });
}

export function updateBank(bank, clientMutationLabel) {
  const mutation = formatMutation("updateBank", formatBankGQL(bank), clientMutationLabel);

  console.log({ mutation });
  const requestedDateTime = new Date();
  return graphql(mutation.payload, ["BANK_MUTATION_REQ", "BANK_UPDATE_BANK_RESP", "BANK_MUTATION_ERR"], {
    clientMutationId: mutation.clientMutationId,
    clientMutationLabel,
    requestedDateTime,
  });
}

export function createApplication(mutation, clientMutationLabel) {
  // const mutation = formatMutation(
  //   "createWorkforceApplication",
  //   formatApplicationeGQL(application),
  //   clientMutationLabel,
  // );

  // console.log({mutation})
  const requestedDateTime = new Date();
  return graphql(mutation.payload, ["APPLICATION_MUTATION_REQ", "APPLICATION_CREATE_APPLICATION_RESP", "APPLICATION_MUTATION_ERR"], {
    clientMutationId: mutation.clientMutationId,
    clientMutationLabel,
    requestedDateTime,
  });
}

export function updateApplication(application, clientMutationLabel) {
  const mutation = formatMutation("updateWorkforceApplication", formatApplicationeGQL(application), clientMutationLabel);

  console.log({ mutation });
  const requestedDateTime = new Date();
  return graphql(mutation.payload, ["APPLICATION_MUTATION_REQ", "APPLICATION_UPDATE_APPLICATION_RESP", "APPLICATION_MUTATION_ERR"], {
    clientMutationId: mutation.clientMutationId,
    clientMutationLabel,
    requestedDateTime,
  });
}
export function updateDependent(application, clientMutationLabel) {
  const mutation = formatMutation("updateWorkforceEmployeeDependent", formatWorkforceDependentGQL(application), clientMutationLabel);

  console.log({ mutation });
  const requestedDateTime = new Date();
  return graphql(mutation.payload, ["DEPENDENT_MUTATION_REQ", "DEPENDENT_UPDATE_DEPENDENT_RESP", "DEPENDENT_MUTATION_ERR"], {
    clientMutationId: mutation.clientMutationId,
    clientMutationLabel,
    requestedDateTime,
  });
}

export function eisPaymentProcess(eisPaymentData) {
  const mutation = `
    mutation {
      createWorkforceEisPaymentProcess(
        workforceApplicationId: "${eisPaymentData?.workforceApplicationId}"
        month: "${eisPaymentData?.month}"
        year: "${eisPaymentData?.year}"
      ) {
        success
        errors
      }
    }
  `;
  return graphql(mutation, "WORKFORCE_EIS_PAYMENT_PROCESS");
}

export function eisPaymentProcessWithoutDate(applicationIds, recall = "no") {
  const idsArray = Array.isArray(applicationIds) ? applicationIds : [applicationIds];
  const idsString = idsArray.map((id) => `"${id}"`).join(",");
  const mutation = `
    mutation {
      createWorkforceEisPaymentProcess(
        workforceApplicationIds: [${idsString}]
        recall: "${recall}"
      ) {
        success
        errors
      }
    }
  `;
  return graphql(mutation, "WORKFORCE_EIS_PAYMENT_PROCESS");
}
export function testWorkforcePayment(testPaymentData) {
  const mutation = `
    mutation {
      testWorkforcePayment(
        workforceApplicationId: "${testPaymentData?.id}"
      ) {
        success
        errors
      }
    }
  `;

  return graphql(mutation, "WORKFORCE_TEST_PAYMENT");
}

export function createDependentInfo(education, clientMutationLabel) {
  const mutation = formatMutation("createWorkforceDependentInfo", formatEducationInfoGQL(education), clientMutationLabel);

  console.log({ mutation });
  const requestedDateTime = new Date();
  return graphql(mutation.payload, ["EDUCATION_INFO_MUTATION_REQ", "EDUCATION_INFO_CREATE_EDUCATION_RESP", "EDUCATION_INFO_MUTATION_ERR"], {
    clientMutationId: mutation.clientMutationId,
    clientMutationLabel,
    requestedDateTime,
  });
}

export function createEducationInfo(education, clientMutationLabel) {
  const mutation = formatMutation("createWorkforceEducation", formatEducationInfoGQL(education), clientMutationLabel);

  console.log({ mutation });
  const requestedDateTime = new Date();
  return graphql(mutation.payload, ["EDUCATION_INFO_MUTATION_REQ", "EDUCATION_INFO_CREATE_EDUCATION_RESP", "EDUCATION_INFO_MUTATION_ERR"], {
    clientMutationId: mutation.clientMutationId,
    clientMutationLabel,
    requestedDateTime,
  });
}
export function createApplicationMovement(application, clientMutationLabel) {
  const mutation = formatMutation("createWorkforceApplicationMovement", formatApplicationMovementGQL(application), clientMutationLabel);

  console.log({ mutation });
  const requestedDateTime = new Date();
  return graphql(mutation.payload, ["APPLICATION_MOVEMENT_MUTATION_REQ", "APPLICATION_MOVEMENT_CREATE_APPLICATION_RESP", "APPLICATION_MOVEMENT_MUTATION_ERR"], {
    clientMutationId: mutation.clientMutationId,
    clientMutationLabel,
    requestedDateTime,
  });
}

export function createApplicationSummary(mutation, clientMutationLabel) {
  // const mutation = formatMutation(
  //   "createWorkforceApplicationSummary",
  //   formatApplicationSummaryGQL(applicationSummary),
  //   clientMutationLabel
  // );

  // console.log({ mutation });
  const requestedDateTime = new Date();
  return graphql(mutation.payload, ["APPLICATION_SUMMARY_MUTATION_REQ", "APPLICATION_SUMMARY_CREATE_APPLICATION_RESP", "APPLICATION_SUMMARY_MUTATION_ERR"], {
    clientMutationId: mutation.clientMutationId,
    clientMutationLabel,
    requestedDateTime,
  });
}
export function updateApplicationSummary(applicationSummary, clientMutationLabel) {
  const mutation = formatMutation("updateWorkforceApplicationSummary", formatApplicationSummaryGQL(applicationSummary), clientMutationLabel);

  // console.log({ mutation });
  const requestedDateTime = new Date();
  return graphql(mutation.payload, ["APPLICATION_SUMMARY_MUTATION_REQ", "APPLICATION_SUMMARY_CREATE_APPLICATION_RESP", "APPLICATION_SUMMARY_MUTATION_ERR"], {
    clientMutationId: mutation.clientMutationId,
    clientMutationLabel,
    requestedDateTime,
  });
}

export function fetchInfoIdByClientMutationId(mm, querySchema, clientMutationId, reduxKey) {
  const payload = `{
  ${querySchema}(
    clientMutationId: "${clientMutationId}"
  ) {
    edges {
      node {
        id
      }
    }
  }
}
`;
  return graphql(payload, reduxKey);
}

export function fetchFactoryPublicInfoIdByClientMutationId(clientMutationId, reduxKey) {
  const payload = `{
                      workforceEmployerFactoriesPublic(
                        clientMutationId: "${clientMutationId}"
                      ){
                        id
                      }
                    }
                    `;
  return graphql(payload, reduxKey);
}

export function fetchFactoryByClientMutationId(mm, clientMutationId) {
  const payload = `{
  workforceEmployerFactories(
    clientMutationId: "${clientMutationId}"
  ) {
    edges {
      node {
        id
      }
    }
  }
}
`;
  return graphql(payload, "WORKFORCE_FACTORY_BY_FACTORY_MUTATION_ID_RESP");
}
export function fetchRepresentativeByClientMutationId(mm, clientMutationId) {
  const payload = `{
  workforceRepresentatives(
    clientMutationId: "${clientMutationId}"
  ) {
    edges {
      node {
        id
      }
    }
  }
}
`;
  return graphql(payload, "WORKFORCE_REPRESENTATIVE_BY_CLIENT_MUTATION_ID");
}

export function fetchApplicationSummaryByClientMutationId(mm, clientMutationId) {
  const payload = `{
  workforceApplicationSummary(
    clientMutationId: "${clientMutationId}"
  ) {
    edges {
      node {
        id
      }
    }
  }
}
`;
  return graphql(payload, "WORKFORCE_APPLICATION_SUMMARY_BY_CLIENT_MUTATION_ID");
}

export function fetchWorkforceSignatures(roleIds) {
  const payload = `{
  workforceSignatures(relatedUsers: ${JSON.stringify(roleIds)})
}
`;
  return graphql(payload, "WORKFORCE_SIGNATURE");
}
export function fetchApplicationId(mm, clientMutationId) {
  const payload = `{
  workforceApplication(
    clientMutationId: "${clientMutationId}"
  ) {
    edges {
      node {
        id
      }
    }
  }
}
`;
  return graphql(payload, "WORKFORCE_APPLICATION_BY_CLIENT_MUTATION_ID");
}

export function fetchOrganizationEmployeeDesignation(mm, clientMutationId) {
  const payload = `{
  workforceOrganizationEmployeeDesignations(employee_Id:"${clientMutationId}") {
    edges {
      node {
        id
        designation {
          id
        }
      }
    }
  }
}
`;
  return graphql(payload, "WORKFORCE_ORGANIZATION_BY_DESIGNATION_MUTATION_ID");
}
export function fetchPostOfficesPick(mm, id) {
  const payload = `{
  workforcePostoffice(wCodeId: "${id}", orderBy: ["name_bn"]){
    id
    postCode
    postOffice
    nameEn
    nameBn
    wCode
    status
  }
}
`;
  return graphql(payload, "WORKFORCE_POST_OFFICE_PICKER");
}

export function fetchWorkforceEmployeeDesignation(mm, filters) {
  const projections = [
    "id",
    "joinDate",
    "resignationDate",
    "resignationReason",
    "position",
    "status",
    "workforceCompany {id,nameEn,nameBn}",
    "workforceFactory {id,nameEn,nameBn}",
    "workforceOffice {id}",
    "workforceEmployee{id,firstNameBn,firstNameEn,email,phoneNumber,birthDate,deathDate,joinDate,presentAddress,insuranceNumber,nid,birthCertificateNo,permanentAddress}",
    // "unitDesignations {id,nameBn,nameEn,activeEmployeeDesignation{id,status,joiningDate,employee{id,nameEn,nameBn,email,phoneNumber}}}",
  ];
  const payload = formatPageQueryWithCount("workforceEmployeeDesignation", filters, projections);
  return graphql(payload, "WORKFORCE_EMPLOYEE_DESIGNATIONS");
}
export function fetchWorkforceUnitsWithEmployeeDesignation(filters) {
  const projections = [
    "id",
    "nameBn",
    "nameEn",
    "unitDesignations {id,nameBn,nameEn,activeEmployeeDesignation{id,status,joiningDate,employee{id,nameEn,nameBn,email,phoneNumber}}}",
  ];
  const payload = formatPageQueryWithCount("workforceOrganizationUnits", filters, projections);
  return graphql(payload, "WORKFORCE_ORGANIZATIONS_UNITWISE_DESIGNATIONS");
}

export function verifyNid(mm, clientMutationId) {
  const payload = `{
  workforceNidVerification(nid:"8658556249")
}
`;
  return graphql(payload, "WORKFORCE_VERIFY_NID");
}

export function fetchWorkforceApplicationStatusCount() {
  const payload = `query{
  pending: workforceApplication(statusIn: ["${WORKFORCE_STATUS.FORWARD_TO_DIRECTOR}", "${WORKFORCE_STATUS.FORWARD_TO_DG}"]){
    totalCount
  }
  rejected:workforceApplication(statusIn: ["${WORKFORCE_STATUS.REJECTED}"]){
    totalCount
  }
  approved:workforceApplication(statusIn: ["${WORKFORCE_STATUS.APPROVED_BY_DG}"]){
    totalCount
  }
  pendingForDirector: workforceApplication(statusIn: ["${WORKFORCE_STATUS.FORWARD_TO_DIRECTOR}"]){
    totalCount
  }
  rejectedForDirector:workforceApplication(statusIn: ["${WORKFORCE_STATUS.REJECTED}"]){
    totalCount
  }
  approvedForDirector:workforceApplication(statusIn: ["${WORKFORCE_STATUS.APPROVED_BY_DIRECTOR}"]){
    totalCount
  }
  pendingForFactoryAdmin:workforceApplication(statusIn: ["${WORKFORCE_STATUS.NEW}"]){
    totalCount
  }
  rejectedForFactoryAdmin:workforceApplication(statusIn: ["${WORKFORCE_STATUS.REJECTED}"]){
    totalCount
  }
  revertedForFactoryAdmin:workforceApplication(statusIn: ["${WORKFORCE_STATUS.REVERT}"]){
    totalCount
  }
  pendingForBGMEAAssociation:workforceApplication(statusIn: ["${WORKFORCE_STATUS.FORWARD_TO_ASSOCIATION}"]){
    totalCount
  }
  rejectedForBGMEAAssociation:workforceApplication(statusIn: ["${WORKFORCE_STATUS.REJECTED}"]){
    totalCount
  }
  revertedForBGMEAAssociation:workforceApplication(statusIn: ["${WORKFORCE_STATUS.REVERT}"]){
    totalCount
  }
  pendingForBKMEAAssociation:workforceApplication(statusIn: ["${WORKFORCE_STATUS.FORWARD_TO_ASSOCIATION}"]){
    totalCount
  }
  rejectedForBKMEAAssociation:workforceApplication(statusIn: ["${WORKFORCE_STATUS.REJECTED}"]){
    totalCount
  }
  revertedForBKMEAAssociation:workforceApplication(statusIn: ["${WORKFORCE_STATUS.REVERT}"]){
    totalCount
  }
  pendingForSectionAdmin:workforceApplication(statusIn: ["${WORKFORCE_STATUS.FORWARD_TO_CF_SECTION}"]){
    totalCount
  }
  rejectedForSectionAdmin:workforceApplication(statusIn: ["${WORKFORCE_STATUS.REJECTED}"]){
    totalCount
  }
  revertedForSectionAdmin:workforceApplication(statusIn: ["${WORKFORCE_STATUS.REVERT}"]){
    totalCount
  }
    pendingForChecker:workforceApplication(statusIn: ["${WORKFORCE_STATUS.FORWARD_TO_CF_SECTION}"]){
    totalCount
  }
    pendingForCheckerTwo:workforceApplication(statusIn: ["${WORKFORCE_STATUS.FORWARD_TO_CF_SECTION}"]){
    totalCount
  }
    pendingForDoctor:workforceApplication(statusIn: ["${WORKFORCE_STATUS.FORWARD_TO_DOCTOR}"]){
    totalCount
  }
    pendingForApprover:workforceApplication(statusIn: ["${WORKFORCE_STATUS.FORWARD_TO_COMIITEE}"]){
    totalCount
  }
}`;
  return graphql(payload, "WORKFORCE_APPLICATION_STATUS_COUNT");
}

export function fetchApplicationByDate(months, fromDate, toDate, organizationType) {
  const APPLICATION_FIELDS = `
    applicationType
    applicationCount
    approvedCount
    rejectedCount
  `;
  const args = [];

  if (organizationType) {
    args.push(`organizationType: "${organizationType}"`);
  }

  if (months > 0) {
    args.push(`lastMonths: "${months}"`);
  } else if (fromDate && toDate) {
    args.push(`dateBetween: ["${fromDate}", "${toDate}"]`);
  }

  const argString = args.length > 0 ? `(${args.join(", ")})` : "";

  const payload = `
    query {
      workforceApplicationMatrix${argString} {
        ${APPLICATION_FIELDS}
      }
    }
  `;

  return graphql(payload, "WORKFORCE_APPLICATIONS_BY_DATE");
}

export function fetchApplicationMonthWise(months, organizationType) {
  const APPLICATION_FIELDS = `
    month
    medical
    educational
    death
    maternityGrant
    disabilityAssistance
  `;
  const args = [];

  if (organizationType) {
    args.push(`organizationType: "${organizationType}"`);
  }

  if (months > 0) {
    args.push(`monthsBetween: "${months}"`);
  }

  const argString = args.length > 0 ? `(${args.join(", ")})` : "";

  const payload = `
    query {
      workforceMonthwiseApplications${argString} {
        ${APPLICATION_FIELDS}
      }
    }
  `;

  return graphql(payload, "WORKFORCE_APPLICATIONS_MONTH_WISE");
}

export function fetchGenderWiseApplicationMatrixByDate(months, fromDate, toDate, organizationType) {
  const GENDER_FIELDS = `
    totalApplicant
    totalDependent
    maleApplicant
    femaleApplicant
    maleDependent
    femaleDependent
    totalBenefitAmount
  `;

  const args = [];

  if (organizationType) {
    args.push(`organizationType: "${organizationType}"`);
  }
  if (months > 0) {
    args.push(`lastMonths: "${months}"`);
  } else if (fromDate && toDate) {
    args.push(`dateBetween: ["${fromDate}", "${toDate}"]`);
  }

  const argString = args.length > 0 ? `(${args.join(", ")})` : "";

  const payload = `
    query {
      workforceGenderwiseMatrix${argString} {
        ${GENDER_FIELDS}
      }
    }
  `;

  return graphql(payload, "GENDER_WISE_APPLICATION_MATRIX_BY_DATE");
}

export function fetchApplicationTimeWiseMatrix(organizationType, applicationType, daycount) {
  const organization = organizationType == "সব" || organizationType == "All" || organizationType == "all" ? "" : `organizationType:"${organizationType}"`;
  console.log(organizationType);
  const typeList = applicationType.map((type) => `"${type}"`).join(", ");
  const dayWiseCount = daycount != null || daycount != "" ? `dayCount: "${daycount}"` : "";
  const payload = `
    query {
      workforceApplicationTimewiseMatrix(
        applicationTypeIn: [${typeList}]
        ${organization}
        ${dayWiseCount}
      ) {
        totalApplicationCount
        dayWiseCount {
          day1
          day3
          day7
          day10
          day15
          moreThan15
        }
        roleWiseCount {
          roleName
          userId
          lastName
          otherNames
          applicationCount
        }
      }
    }
  `;

  return graphql(payload, "WORKFORCE_APPLICATIONS_TIME_WISE_MATRIX");
}

export function fetchUserDistrictsUnauthorized() {
  let payload = formatQuery("userDistricts", null, ["id", "uuid", "code", "name", "parent{id, uuid, code, name}"]);
  return graphql(payload, "LOCATION_USER_DISTRICTS");
}

export function updateWorkforceEmployeeDependentEligibility(applicationId) {
  const mutation = `
      mutation {
        updateWorkforceEmployeeDependentEligibility(
        workforceApplicationId: "${applicationId}"
      ) {
        status
        data
        message
      }
    }
  `;
  return graphql(mutation, "WORKFORCE_EMPLOYEE_DEPENDENT_ELIGIBILITY_UPDATE");
}

export function fetchEisPaymentProcess(applicationIds, mm) {
  const idsArray = Array.isArray(applicationIds) ? applicationIds : [applicationIds];

  const idsString = idsArray.map((id) => `"${id}"`).join(",");
  const present_location_projection = "presentLocation" + mm.getProjection("location.Location.FlatProjection");
  const permanent_location_projection = "permanentLocation" + mm.getProjection("location.Location.FlatProjection");
  const payload = `
    {
      workforceEisPaymentProcess(
        workforceApplicationIdIn: [${idsString}]
      ) {
        id
        monthIndex
        year
        eisMonthlyAmount
        eisInitialMonthlyAmount
        eisPaymentType
        eisApprovedAmount
        eisCalculatedAmount
        eisInitialReplacementRate
        processingDate
        beneficiaryId
        isDisbursed
        approved
        paymentTypeRemarks
        onetimeAmount
        trimonthlyAmount
        payableAmount
        phoneNumber
        noaSmsSent
        noaConfirmed
        routingNumber
        remarks
        bank {
          id
          nameEn
          nameBn
          districtNameEn
          districtNameBn
          bankCode
          branchCode
          routingNumber
          parent
          {
            id
            nameEn
            nameBn
          }
        }
        bankAccountNo
        bankAccountHolderName
        workforceEmployeeDependent{
          status
          nameEn
          nameBn
          relationWithWorker
          disabilityStatus
          birthDate
          maritalStatus
          nid
          permanentAddress
          presentAddress
          ${present_location_projection + permanent_location_projection}
          bankAccountNo
          bank{
            nameBn
            districtNameBn
            bankCode
            routingNumber
            parent{
              nameBn
            }
          }
        }
        workforceApplication {
          id
          lastBaseSalary
          associationType
          applicationType
          organizationType
          employeeAccidentInfo
          deceasedWorkerInfo
          employeeBankInfo
          doctorsEntry
          dateCreated
          trackingNumber
          status
          eisApprovalIds
          eisApprovedByIds
          eisApplicationSummary{
            id
            name
          }
          deceasedWorkerInfo
          workforceEmployee {         
            id
            firstNameBn
            firstNameEn
            nid
            birthDate
            permanentAddress
            presentAddress
            ${present_location_projection + permanent_location_projection}

          }
          employeeFactory {
            id
            nameEn
            nameBn
            allAssociation{
              id
              nameEn
              nameBn
              shortNameBn
              shortNameEn
            }
          }
        }
      }
    }
  `;

  return graphql(payload, "EIS_PAYMENT_PROCESS", {
    applicationIds: idsArray,
  });
}

export const setUploadedFiles = (fieldKey, files) => ({
  type: "SET_UPLOADED_FILES",
  payload: { fieldKey, files },
});

export const removeUploadedFile = (fieldKey, fileName) => {
  return {
    type: "REMOVE_UPLOADED_FILE",
    payload: {
      fieldKey: fieldKey,
      fileName: fileName,
    }, // <-- This MUST be an object!
  };
};

export function updateWorkforceEisPaymentProcessPaymentType(eisPaymentData) {
  const mutation = `
    mutation {
      updateWorkforceEisPaymentProcessPaymentType(
        beneficiaryId: "${eisPaymentData?.beneficiaryId}"
        paymentType: "${eisPaymentData?.eisPaymentType}"
      ) {
        success
        errors
      }
    }
  `;
  return graphql(mutation, "UPDATE_WORKFORCE_EIS_PAYMENT_PROCESS_PAYMENT_TYPE");
}

export function updateWorkforceEisPaymentProcessApproval(eisPaymentData) {
  const mutation = `
    mutation {
      updateWorkforceEisPaymentProcessApproval(
        beneficiaryId: "${eisPaymentData?.beneficiaryId}"
        approved: "${eisPaymentData?.approved}"
      ) {
        success
        errors
      }
    }
  `;
  return graphql(mutation, "UPDATE_WORKFORCE_EIS_PAYMENT_PROCESS_APPROVAL");
}

export function fetchEisPaymentProcessWithFilters(filters, mm) {
  const present_location_projection = "presentLocation" + mm.getProjection("location.Location.FlatProjection");
  const permanent_location_projection = "permanentLocation" + mm.getProjection("location.Location.FlatProjection");
  const payload = `
    {
      workforceEisPaymentProcess(
        processId: "${filters?.processId ?? ""}"
        workforceApplicationId: "${filters?.workforceApplicationId ?? ""}"
        workforceApplicationTrackingNumber: "${filters?.workforceApplicationTrackingNumber ?? ""}"
        workforceFactoryId: "${filters?.workforceFactoryId ?? ""}"
        allAssociationId: "${filters?.allAssociationId ?? ""}"
        beneficiaryId: "${filters?.beneficiaryId ?? ""}"
        status: "${filters?.status ?? ""}"
        beneficiaryStatus: "${filters?.beneficiaryStatus ?? ""}"
        approved: "${filters?.approved ?? ""}"
        approvalDateFrom: "${filters?.approvalDateFrom ?? ""}"
        approvalDateTo: "${filters?.approvalDateTo ?? ""}"
        accidentDateFrom: "${filters?.accidentDateFrom ?? ""}"
        accidentDateTo: "${filters?.accidentDateTo ?? ""}"
        month: "${filters?.month ?? ""}"
        year: "${filters?.year ?? ""}"
        notInStage: "${filters?.notInStage ?? ""}"
      ) {
        id
        monthIndex
        year
        eisMonthlyAmount
        eisInitialMonthlyAmount
        eisPaymentType
        eisApprovedAmount
        eisCalculatedAmount
        eisInitialReplacementRate
        incrementAmount
        decrementAmount
        incrementDate
        decrementDate
        decrementEndDate
        totalAdjustmentAmount
        processingDate
        beneficiaryId
        beneficiaryStatus
        remarriageOrDeathDate
        reason
        remarks
        lastLiveCheckDate
        liveCheckRemarks
        isDisbursed
        isEligible
        approved
        paymentTypeRemarks
        onetimeAmount
        trimonthlyAmount
        payableAmount
        phoneNumber
        arrearAmount
        arrearPaymentMonth
        arrearPaymentYear
        noaSmsSent
        noaConfirmed
        noaBlocked
        routingNumber
        tempDecrementDate
        tempDecrementAmount
        tempDecrementMonthHandled
        tempDecrementMonthNeeded
        bank {
          id
          nameEn
          nameBn
          districtNameEn
          districtNameBn
          districtCode
          bankCode
          branchCode
          routingNumber
          parent
          {
            id
            bankCode
            districtCode
            districtNameEn
            districtNameBn
            nameEn
            nameBn
          }
        }
        bankAccountNo
        bankAccountHolderName
        workforceEmployeeDependent{
          id
          status
          nameEn
          nameBn
          relationWithWorker
          disabilityStatus
          birthDate
          maritalStatus
          nid
          permanentAddress
          presentAddress
          ${present_location_projection + permanent_location_projection}
          bankAccountNo
          bank{
            nameBn
            districtNameBn
            districtNameEn
            bankCode
            routingNumber
            parent{
              nameBn
              districtNameEn
              districtNameBn
            }
          }
        }
        workforceApplication {
          id
          lastBaseSalary
          associationType
          applicationType
          organizationType
          employeeAccidentInfo
          deceasedWorkerInfo
          employeeBankInfo
          doctorsEntry
          dateCreated
          trackingNumber
          status
          eisApprovalIds
          eisApprovedByIds
          workforceDocumentApplication {
            edges {
              node {
                id
                documentType
                workforceDependent {id}
                workforceEmployeeBankingInfo {id}
              }
            }
          }
          workforceEmployee {         
            id
            firstNameBn
            firstNameEn
            nid
            permanentAddress
            presentAddress
            ${present_location_projection + permanent_location_projection}

          }
          employeeFactory {
            id
            nameEn
            nameBn
            allAssociation{
              id
              nameEn
              nameBn
              shortNameBn
              shortNameEn
            }
          }
        }
      }
    }
  `;

  return graphql(payload, "EIS_PAYMENT_PROCESS");
}
export function fetchEisPaymentProcessWithoutFilters(filters, mm) {
  const present_location_projection = "presentLocation" + mm.getProjection("location.Location.FlatProjection");
  const permanent_location_projection = "permanentLocation" + mm.getProjection("location.Location.FlatProjection");
  const associationIds = (filters?.allAssociationIds ?? [])
  .map((id) => `"${id}"`)
  .join(", ");
  const associationFilter = associationIds
  ? `allAssociationIdIn: [${associationIds}]`
  : "";
  const payload = `
    {
      workforceEisPaymentProcess(
        processId: "${filters?.processId ?? ""}"
        workforceApplicationId: "${filters?.workforceApplicationId ?? ""}"
        workforceApplicationTrackingNumber: "${filters?.workforceApplicationTrackingNumber ?? ""}"
        workforceFactoryId: "${filters?.workforceFactoryId ?? ""}"
        allAssociationId: "${filters?.allAssociationId ?? ""}"
        beneficiaryId: "${filters?.beneficiaryId ?? ""}"
        status: "${filters?.status ?? ""}"
        beneficiaryStatus: "${filters?.beneficiaryStatus ?? ""}"
        approved: "${filters?.approved ?? ""}"
        approvalDateFrom: "${filters?.approvalDateFrom ?? ""}"
        approvalDateTo: "${filters?.approvalDateTo ?? ""}"
        accidentDateFrom: "${filters?.accidentDateFrom ?? ""}"
        accidentDateTo: "${filters?.accidentDateTo ?? ""}"
        ${associationFilter}
        month: "${filters?.month ?? ""}"
        year: "${filters?.year ?? ""}"
        notInStage: "${filters?.notInStage ?? ""}"
      ) {
          id
          beneficiaryId
          beneficiaryStatus
          payableAmount
          incrementAmount
          incrementDate
          decrementAmount
          decrementDate
          eisApprovedAmount
          eisPaymentType
          routingNumber
          bankAccountNo
          remarks
          decrementEndDate
          tempDecrementDate
          tempDecrementAmount
          remarriageOrDeathDate
          lastLiveCheckDate
          tempDecrementMonthHandled
          tempDecrementMonthNeeded
          lastPaymentMonth
          bank {
            nameEn
            routingNumber
            parent {
              nameEn
            }
          }
          workforceEmployeeDependent {
            nameEn
            nameBn
            birthDate
            relationWithWorker
            maritalStatus
            disabilityStatus
          }
          workforceApplication {
            trackingNumber
            applicationType
            deceasedWorkerInfo
            workforceEmployee {
              firstNameEn
            }
            employeeFactory {
              nameEn
              allAssociation {
                shortNameEn
                nameEn
              }
            }
          }
        }
    }
  `;

  return graphql(payload, "EIS_PAYMENT_PROCESS");
}

export function fetchEisPaymentProcessFiltersBeneficiary(filters, mm) {
  const present_location_projection = "presentLocation" + mm.getProjection("location.Location.FlatProjection");
  const permanent_location_projection = "permanentLocation" + mm.getProjection("location.Location.FlatProjection");
  const payload = `
    {
      workforceEisPaymentProcess(
        processId: "${filters?.processId ?? ""}"
        workforceApplicationId: "${filters?.workforceApplicationId ?? ""}"
        workforceApplicationTrackingNumber: "${filters?.workforceApplicationTrackingNumber ?? ""}"
        workforceFactoryId: "${filters?.workforceFactoryId ?? ""}"
        allAssociationId: "${filters?.allAssociationId ?? ""}"
        beneficiaryId: "${filters?.beneficiaryId ?? ""}"
        status: "${filters?.status ?? ""}"
        beneficiaryStatus: "${filters?.beneficiaryStatus ?? ""}"
        approved: "${filters?.approved ?? ""}"
        approvalDateFrom: "${filters?.approvalDateFrom ?? ""}"
        approvalDateTo: "${filters?.approvalDateTo ?? ""}"
        accidentDateFrom: "${filters?.accidentDateFrom ?? ""}"
        accidentDateTo: "${filters?.accidentDateTo ?? ""}"
        month: "${filters?.month ?? ""}"
        year: "${filters?.year ?? ""}"
        notInStage: "${filters?.notInStage ?? ""}"
      ) {
        id
        beneficiaryId
        beneficiaryStatus
        payableAmount
        eisApprovedAmount
        eisPaymentType
        arrearAmount
        arrearPaymentMonth
        arrearPaymentYear
        lastLiveCheckDate
        remarriageOrDeathDate
        routingNumber
        bankAccountNo
        remarks
        bank {
          nameEn
          routingNumber
          parent {
            nameEn
          }
        }
        workforceEmployeeDependent {
          nameEn
          nameBn
          birthDate
          relationWithWorker
          maritalStatus
          disabilityStatus
        }
        workforceApplication {
          applicationType
          deceasedWorkerInfo
          trackingNumber
          workforceEmployee {
            firstNameEn
          }
          employeeFactory {
            id
            allAssociation {
              id
            }
          }
        }
      }
    }
  `;

  return graphql(payload, "EIS_PAYMENT_PROCESS");
}

export function updateWorkforceEisBeneficiary(beneficiary) {
  const mutation = `
    mutation {
      updateWorkforceEisBeneficiary(
        beneficiaryId: "${beneficiary?.beneficiaryId ?? ""}"
        incrementAmount: "${beneficiary?.incrementAmount ?? ""}"
        incrementDate: "${beneficiary?.incrementDate ?? ""}"
        decrementAmount: "${beneficiary?.decrementAmount ?? ""}"
        decrementDate: "${beneficiary?.decrementDate ?? ""}"
        beneficiaryStatus: "${beneficiary?.beneficiaryStatus ?? ""}"
        reason: "${beneficiary?.reason ?? ""}"
        remarks: "${beneficiary?.remarks ?? ""}"
        remarriageOrDeathDate: "${beneficiary?.remarriageOrDeathDate ?? ""}"
        lastLiveCheckDate: "${beneficiary?.remarriageOrDeathDate ?? ""}"
        liveCheckRemarks: "${beneficiary?.remarks ?? ""}"
        otherBeneficiaryData: ${beneficiary?.otherBeneficiaryData ? escapeQuotes(beneficiary?.otherBeneficiaryData) : ""}
      ) {
        success
        errors
      }
    }
  `;
  return graphql(mutation, "UPDATE_WORKFORCE_EIS_BENEFICIARY");
}

export function createWorkforceEisPaymentStage(ids, month, year) {
  const idsString = ids.map((id) => `"${id}"`).join(",");
  const mutation = `
    mutation {
      createWorkforceEisPaymentStage(
        workforceEisPaymentProcessIdIn: [${idsString}]
        month: "${month}"
        year: "${year}"
      ) {
        success
        errors
      }
    }
  `;
  return graphql(mutation, "CREATE_WORKFORCE_EIS_PAYMENT_STAGE");
}

export function deleteWorkforceEisPaymentStage(ids) {
  const idsString = ids.map((id) => `"${id}"`).join(",");
  const mutation = `
    mutation {
      deleteWorkforceEisPaymentStage(
        workforceEisPaymentStageIdIn: [${idsString}]
      ) {
        success
        errors
      }
    }
  `;
  return graphql(mutation, "CREATE_WORKFORCE_EIS_PAYMENT_STAGE");
}

export function fetchWorkforceEisPaymentDisbursementStage(filters, mm) {
  const present_location_projection = "presentLocation" + mm.getProjection("location.Location.FlatProjection");
  const permanent_location_projection = "permanentLocation" + mm.getProjection("location.Location.FlatProjection");
  const associationIds = (filters?.allAssociationIds ?? [])
  .map((id) => `"${id}"`)
  .join(", ");

const associationFilter = associationIds
  ? `allAssociationIdIn: [${associationIds}]`
  : "";
  const payload = `
    {
      workforceEisPaymentDisbursementStage(
        month: "${filters?.month ?? ""}"
        year: "${filters?.year ?? ""}"
        isDisbursed: "${filters?.isDisbursed ?? ""}"
        notInDisburse: "${filters?.notInDisburse ?? ""}"
        workforceFactoryId: "${filters?.workforceFactoryId ?? ""}"
        allAssociationId: "${filters?.allAssociationId ?? ""}"
        ${associationFilter}
        workforceEisBankAdviceId: "${filters?.workforceEisBankAdviceId ?? ""}"
      ) {
        id
        monthIndex
        year
        eisMonthlyAmount
        paidAmount
        eisInitialMonthlyAmount
        eisPaymentType
        eisApprovedAmount
        eisCalculatedAmount
        eisInitialReplacementRate
        incrementAmount
        decrementAmount
        totalAdjustmentAmount
        processingDate
        disbursementDate
        beneficiaryId
        isDisbursed
        phoneNumber
        userConfirmed
        routingNumber
        payFromDate
        payToDate
        installmentNumber
        workforceEisBankAdvice{
        id
        isConfirmed
        confirmationDate
        }
        bank {
          id
          nameEn
          nameBn
          districtNameEn
          districtNameBn
          bankCode
          branchCode
          routingNumber
          parent
          {
            nameEn
            nameBn
          }
        }
        bankAccountNo
        bankAccountHolderName
        workforceEmployeeDependent{
          status
          nameEn
          nameBn
          relationWithWorker
          disabilityStatus
          birthDate
          maritalStatus
          nid
          permanentAddress
          presentAddress
          ${present_location_projection + permanent_location_projection}
          bankAccountNo
          bank{
            nameBn
            districtNameBn
            bankCode
            routingNumber
            parent{
              nameBn
            }
          }
        }
        workforceApplication {
          id
          lastBaseSalary
          associationType
          applicationType
          organizationType
          employeeAccidentInfo
          deceasedWorkerInfo
          employeeBankInfo
          doctorsEntry
          dateCreated
          trackingNumber
          committeeId
          eisApprovalIds
          eisApprovedByIds
          workforceEmployee {         
            id
            firstNameBn
            firstNameEn
            nid
            permanentAddress
            presentAddress
            ${present_location_projection + permanent_location_projection}

          }
          employeeFactory {
            id
            nameEn
            nameBn
            allAssociation{
              id
              nameEn
              nameBn
              shortNameBn
              shortNameEn
            }
          }
        }
      }
    }
  `;

  return graphql(payload, "EIS_PAYMENT_PROCESS");
}

export function createWorkforceEisPaymentDisbursement(ids) {
  const idsString = ids.map((id) => `"${id}"`).join(",");
  const mutation = `
    mutation {
      createWorkforceEisPaymentDisbursement(
        workforceEisPaymentStageIdIn: [${idsString}]
      ) {
        success
        errors
      }
    }
  `;
  return graphql(mutation, "CREATE_WORKFORCE_EIS_PAYMENT_DISBURSEMENT");
}

export function fetchApplicationFactoryAssociation(id) {
  const payload = `
    {
      workforceApplication(id: "${id}"){
        edges{
          node{
            id
            employeeFactory{
              id
              allAssociation
              {
                id
                shortNameBn
                shortNameEn
              }
            }
          }
        }
      }
    }
  `;

  return graphql(payload, "WORKFORCE_APPLICATION_FACTORY_ASSOCIATION");
}

export function updateWorkforceEisPaymentByAssociation(payload) {
  const paymentProcessIds = payload.selectedIds.map((id) => `"${id}"`).join(",");
  const mutation = `
    mutation {
      updateWorkforceEisPaymentByAssociation(
        associationId: "${payload?.associationId ?? ""}"
        paymentProcessIds: [${paymentProcessIds}]
        increment: "${payload?.increment ?? ""}"
        decrement: "${payload?.decrement ?? ""}"
        incrementDate: "${payload?.incrementDate ?? ""}"
        decrementDate: "${payload?.decrementDate ?? ""}"
      ) {
        success
        errors
      }
    }
  `;
  return graphql(mutation, "UPDATE_WORKFORCE_EIS_PAYMENT_BY_ASSOCIATION");
}

export function fetchInteractiveUsers(filters) {
  const projections = ["id", "loginName"];
  const payload = formatPageQueryWithCount("interactiveUsers", filters, projections);
  return graphql(payload, "INTERACTIVE_USERS_WORKFORCE");
}

export function fetchWorkforceAssociationUserMaps(filters) {
  const projections = ["id", "allAssociation {id,nameEn,nameBn, shortNameEn, shortNameBn}", "user {id,loginName}"];
  const payload = formatPageQueryWithCount("workforceAssociationUserMap", filters, projections);
  return graphql(payload, "WORKFORCE_ASSOCIATION_USER_MAPS");
}

export function fetchUsersByRoleId(roleIdsArray) {
  const roleIds = roleIdsArray.map((id) => `"${id}"`).join(",");
  const payload = `query
      {
        workforceUserRole(roleIdIn:[${roleIds}]) {
        userId
        }
      }`;
  return graphql(payload, "WORKFORCE_USERS_BY_ROLE_ID");
}

export function createWorkforceAssociationUserMap(map, clientMutationLabel) {
  const mutation = formatMutation("createWorkforceAssociationUserMap", formatWorkforceAssociationUserMapGQL(map), clientMutationLabel);
  const requestedDateTime = new Date();
  return graphql(mutation.payload, ["WORKFORCE_ASSOCIATION_USER_MAP_REQ", "WORKFORCE_ASSOCIATION_USER_MAP_RESP", "WORKFORCE_ASSOCIATION_USER_MAP_ERR"], {
    clientMutationId: mutation.clientMutationId,
    clientMutationLabel,
    requestedDateTime,
  });
}

export function deleteWorkforceAssociationUserMap(payload) {
  const mutation = `
    mutation {
      deleteWorkforceAssociationUserMap(
        mapId: "${payload?.id ?? ""}"
      ) {
        success
        errors
      }
    }
  `;
  return graphql(mutation, "DELETE_WORKFORCE_ASSOCIATION_USER_MAP");
}

export function fetchWorkforceInteractiveUsers(filters) {
  const payload = `
  query{
  workforceInteractiveUsers(
    loginName: "${filters?.loginName ?? ""}"
  ){
        id
        loginName
        lastName
        otherNames
      }
    }
  `;
  return graphql(payload, "WORKFORCE_INTERACTIVE_USERS");
}

export function fetchWorkforceEmployeeWithoutProjection(filters) {
  const projections = [
    "id",
    "firstNameBn",
    "lastNameBn",
    "firstNameEn",
    "lastNameEn",
    "otherName",
    "phoneNumber",
    "email",
    "status",
    "gender",
    "birthCertificateNo",
    "nid",
    "passportNo",
    "permanentAddress",
    "presentAddress",
    "position",
    "monthlyEarning",
    "fatherNameBn",
    "fatherNameEn",
    "motherNameBn",
    "motherNameEn",
    "spouseNameBn",
    "spouseNameEn",
    "maritalStatus",
    "citizenship",
    "privacyLaw",
    "insuranceNumber",
    "birthDate",
    "employeeType",
    "lifeStatus",
    "deathDate",
    "relatedUser{id}",
  ];
  const payload = formatPageQueryWithCount("workforceEmployerEmployees", filters, projections);
  return graphql(payload, "WORKFORCE_EMPLOYEE");
}

export function createWorkforceEisBankAdvice(stageIds, month, year) {
  const idsString = stageIds.map((id) => `"${id}"`).join(",");
  const mutation = `
    mutation {
      createWorkforceEisBankAdvice(
        paymentDisbursementStageIds: [${idsString}]
        month: "${month}"
        year: "${year}"
      ) {
        success
        errors
      }
    }
  `;
  return graphql(mutation, "CREATE_WORKFORCE_EIS_BANK_ADVICE");
}

export function updateWorkforceEisBankAdvice(advice_id) {
  const mutation = `
    mutation {
      updateWorkforceEisBankAdvice(
        id: "${advice_id}"
      ) {
        success
        errors
      }
    }
  `;
  return graphql(mutation, "UPDATE_WORKFORCE_EIS_BANK_ADVICE");
}

export function fetchWorkforceEisBankAdvice(filters) {
  const isConfirmString = filters.isConfirmed !== null ? `isConfirmed:` + filters.isConfirmed : ``;
  const payload =
    `
    {
      workforceEisBankAdvice(
        month: "${filters?.month ?? ""}"
        year: "${filters?.year ?? ""}"
        ` +
    isConfirmString +
    `
      ) {
        id
        adviceDate
        isConfirmed
        remarks
        month
        year
      }
    }
  `;

  return graphql(payload, "WORKFORCE_EIS_BANK_ADVICE");
}

export function updateWorkforceEisBeneficiaryBank(beneficiary) {
  const mutation = `
    mutation {
      updateWorkforceEisBeneficiaryBank(
        beneficiaryId: "${beneficiary?.beneficiaryId ?? ""}"
        bankId: "${beneficiary?.branch?.id ? safeDecodeId(beneficiary?.branch?.id) : ""}"
        bankAccountHolderName: "${beneficiary?.bankAccountHolderName ?? ""}"
        bankAccountNo: "${beneficiary?.bankAccountNo ?? ""}"
        phoneNumber: "${beneficiary?.phoneNumber ?? ""}"
      ) {
        success
        errors
      }
    }
  `;
  return graphql(mutation, "UPDATE_WORKFORCE_EIS_BENEFICIARY");
}

export function createWorkforceCommittee(payload, clientMutationLabel) {
  const mutation = formatMutation("createWorkforceCommittee", formatWorkforceCommitteeGQL(payload), clientMutationLabel);
  const requestedDateTime = new Date();
  return graphql(mutation.payload, ["WORKFORCE_COMMITTEES_REQ", "WORKFORCE_COMMITTEES_RESP", "WORKFORCE_COMMITTEES_ERR"], {
    clientMutationId: mutation.clientMutationId,
    clientMutationLabel,
    requestedDateTime,
  });
}

export function updateWorkforceCommittee(payload, clientMutationLabel) {
  const mutation = formatMutation("updateWorkforceCommittee", formatWorkforceCommitteeGQL(payload), clientMutationLabel);
  const requestedDateTime = new Date();
  return graphql(mutation.payload, ["WORKFORCE_COMMITTEES_REQ", "WORKFORCE_COMMITTEES_RESP", "WORKFORCE_COMMITTEES_ERR"], {
    clientMutationId: mutation.clientMutationId,
    clientMutationLabel,
    requestedDateTime,
  });
}

export function fetchWorkforceCommittees(filters=null) {
  let filterString = "";
  if(filters!==null && Object.keys(filters).length > 0) {
    filterString += "(";
    if (filters?.committeeId) {
      filterString += `id: "${filters.committeeId}", `;
    }
    if (filters?.organizationType) {
      filterString += `organizationType: "${filters.organizationType}", `;
    }
    filterString += ")";
  }
  const payload = `
    {
      workforceCommittees ${filterString} {
        id
        nameEn
        nameBn
        approvalType
        organizationType
        assignedRole{
        id
        name
        }
        }
    }
    `;

  return graphql(payload, "WORKFORCE_COMMITTEES");
}

export function createWorkforceCommitteeUserMap(payload, clientMutationLabel) {
  const mutation = formatMutation("createWorkforceCommitteeUserMap", formatWorkforceCommitteeUserMapGQL(payload), clientMutationLabel);
  const requestedDateTime = new Date();
  return graphql(mutation.payload, ["WORKFORCE_COMMITTEE_USER_MAP_REQ", "WORKFORCE_COMMITTEE_USER_MAP_RESP", "WORKFORCE_COMMITTEE_USER_MAP_ERR"], {
    clientMutationId: mutation.clientMutationId,
    clientMutationLabel,
    requestedDateTime,
  });
}
export function updateWorkforceCommitteeUserMap(payload, clientMutationLabel) {
  const mutation = formatMutation("updateWorkforceCommitteeUserMap", formatWorkforceCommitteeUserMapGQL(payload), clientMutationLabel);
  const requestedDateTime = new Date();
  return graphql(mutation.payload, ["WORKFORCE_COMMITTEE_USER_MAP_REQ", "WORKFORCE_COMMITTEE_USER_MAP_RESP", "WORKFORCE_COMMITTEE_USER_MAP_ERR"], {
    clientMutationId: mutation.clientMutationId,
    clientMutationLabel,
    requestedDateTime,
  });
}

export function fetchWorkforceCommitteeUserMap(filters) {
  const userIds = Array.isArray(filters?.userIds) ? filters.userIds.map((id) => `"${id}"`).join(",") : "";
  const payload = `
    {
      workforceCommitteeUserMaps(
        committeeId: "${filters?.committeeId ?? ""}"
        userIdIn: [${userIds}]
      ){
        id
        committee{
          id
          nameEn
          nameBn
          approvalType
          organizationType
          }
        user{
          id
          loginName
          lastName
          otherNames
          phone
          }
        isNoaSignatureUser
        roleInCommittee
        isRepresentative
        workforceCommitteeUser{
            representativeName
            representativeNameBn
            organizationName
            designation
            representativeType
            phoneNumber
            email
            officeAddress
            currentAddress
            }
        }
    }
    `;

  return graphql(payload, "WORKFORCE_COMMITTEE_USER_MAPS");
}

export function updateWorkforceCommitteeUserMapNoaSignature(
  committeeId,
  mapId,
  isNoaSignatureUser,
  clientMutationLabel = "updateWorkforceCommitteeUserMapNoaSignature",
) {
  const mutation = `
  mutation {
      updateWorkforceCommitteeUserMapNoaSignature(
        committeeId: "${committeeId}"
        mapId: "${mapId}"
        isNoaSignatureUser: ${isNoaSignatureUser}
      ) {
        success
        errors
      }
      }
  `;
  return graphql(mutation, "UPDATE_WORKFORCE_COMMITTEE_USER_MAP_NOA_SIGNATURE");
}

export function deleteWorkforceCommitteeUserMap(mappingId) {
  const mutation = `
    mutation {
      deleteWorkforceCommitteeUserMap(
        id: "${mappingId}"
      ) {
        success
        errors
      }
    }
  `;
  return graphql(mutation, "DELETE_WORKFORCE_COMMITTEE_USER_MAP");
}

export function deleteWorkforceCommittee(committeeId) {
  const mutation = `
    mutation {
      deleteWorkforceCommittee(
        id: "${committeeId}"
      ) {
        success
        errors
      }
    }
  `;
  return graphql(mutation, "DELETE_WORKFORCE_COMMITTEE");
}

export function fetchRoles(loggedInUserId) {
  const mutation = `
  {
  fetchUserRoleByUserId(userId:"${loggedInUserId}"){
    userId
    roleId
    }
  }`;
  return graphql(mutation, "WORKFORCE_USER_ROLES");
}

export function createWorkforceCommitteeUser(payload, clientMutationLabel) {
  const mutation = formatMutation(
    "createWorkforceCommitteeUser",
    formatWorkforceCommitteeUserGQL(payload),
    clientMutationLabel
  );
  const requestedDateTime = new Date();
  return graphql(
    mutation.payload,
    [
      "WORKFORCE_COMMITTEE_USER_REQ",
      "WORKFORCE_COMMITTEE_USER_RESP",
      "WORKFORCE_COMMITTEE_USER_ERR",
    ],
    {
      clientMutationId: mutation.clientMutationId,
      clientMutationLabel,
      requestedDateTime,
    }
  );
}



export function fetchWorkforceCommitteeUser(filters) {
  const payload = `
    {
      workforceCommitteeUsers{
        loginName
        representativeName
        representativeNameBn
        organizationName
        designation
        representativeType        
        phoneNumber
        email
        officeAddress
        currentAddress
        relatedUser{
          id
          loginName
          lastName
          otherNames
          phone
        }
      }
    }
    `;

  return graphql(payload, "WORKFORCE_COMMITTEE_USERS");
}


export function fetchWorkforceNoaSignatureByApprovers(userIds) {
  const passUserIds = Array.isArray(userIds) ? userIds.map((id) => `"${id}"`).join(",") : "";
  const payload = `
  {
    fetchNoaSignatureByApprovers(
      userIdIn: [${passUserIds}]
    )
      {
        id
        documentType
        url
      }
  
  }
    `;

  return graphql(payload, "WORKFORCE_NOA_SIGNATURE_BY_APPROVERS");
}


export function fetchWorkforceNoaSignerUserByApprovers(userIds) {
  const passUserIds = Array.isArray(userIds) ? userIds.map((id) => `"${id}"`).join(",") : "";
  const payload = `
  {
    fetchWorkforceNoaSignerUserByApprovers(
      userIdIn: [${passUserIds}]
    )
      {
        id
        roleInCommittee
        committee
        {
          id
          nameEn
          nameBn
        }
        workforceCommitteeUser{
          id
          representativeName
          representativeNameBn
          organizationName
          designation
          
        }
      }
  
  }
    `;

  return graphql(payload, "WORKFORCE_NOA_SIGNATURE_BY_APPROVERS");
}

export function fetchNotificationData(filters) {
  const projections = [
    "id",
    "isRead",
    "notification",
    "notificationBn",
    "dateCreated",
    "user{id, loginName}",
    "workforceApplication{id, trackingNumber}",
    "status"
  ];
  const payload = formatPageQueryWithCount("workforceNotifications", filters, projections);
  return graphql(payload, "WORKFORCE_NOTIFICATION_DATA");
}


export function updateNotification(payload, clientMutationLabel) {
  const mutation = formatMutation(
    "updateWorkforceNotification",
    formatWorkforceNotificationGQL(payload),
    clientMutationLabel
  );
  const requestedDateTime = new Date();
  return graphql(
    mutation.payload,
    [
      "WORKFORCE_WORKFORCE_NOTIFICATION_REQ",
      "WORKFORCE_WORKFORCE_NOTIFICATION_RESP",
      "WORKFORCE_WORKFORCE_NOTIFICATION_ERR",
    ],
    {
      clientMutationId: mutation.clientMutationId,
      clientMutationLabel,
      requestedDateTime,
    }
  );
}

export function fetchCommitteeBankAdviceMap(filters) {
  const projections = [
    "id",
    "adviceTemplate",
    "committee{id}"
  ];
  const payload = formatPageQueryWithCount("workforceCommitteeBankAdviceMaps", filters, projections);
  return graphql(payload, "WORKFORCE_COMMITTEE_BANK_ADVICE");
}

export function createWorkforceCommitteeBankAdviceMap(payload, clientMutationLabel) {
  const mutation = formatMutation(
    "createWorkforceCommitteeBankAdviceMap",
    formatWorkforceCommitteeBankAdviceMapGQL(payload),
    clientMutationLabel
  );
  const requestedDateTime = new Date();
  return graphql(
    mutation.payload,
    [
      "WORKFORCE_COMMITTEE_BANK_ADVICE_MAP_REQ",
      "WORKFORCE_COMMITTEE_BANK_ADVICE_MAP_RESP",
      "WORKFORCE_COMMITTEE_BANK_ADVICE_MAP_ERR",
    ],
    {
      clientMutationId: mutation.clientMutationId,
      clientMutationLabel,
      requestedDateTime,
    }
  );
}
export function updateWorkforceCommitteeBankAdviceMap(payload, clientMutationLabel) {
  const mutation = formatMutation(
    "updateWorkforceCommitteeBankAdviceMap",
    formatWorkforceCommitteeBankAdviceMapGQL(payload),
    clientMutationLabel
  );
  const requestedDateTime = new Date();
  return graphql(
    mutation.payload,
    [
      "WORKFORCE_COMMITTEE_BANK_ADVICE_MAP_REQ",
      "WORKFORCE_COMMITTEE_BANK_ADVICE_MAP_RESP",
      "WORKFORCE_COMMITTEE_BANK_ADVICE_MAP_ERR",
    ],
    {
      clientMutationId: mutation.clientMutationId,
      clientMutationLabel,
      requestedDateTime,
    }
  );
}

export function createWebsiteLegalGuideline(payload, clientMutationLabel) {
  const mutation = formatMutation(
    "createWebsiteLegalGuideline",
    formatWebsiteLegalGuidelineGQL(payload),
    clientMutationLabel
  );
  const requestedDateTime = new Date();
  return graphql(
    mutation.payload,
    [
      "WORKFORCE_WEBSITE_LEGAL_GUIDELINE_REQ",
      "WORKFORCE_WEBSITE_LEGAL_GUIDELINE_RESP",
      "WORKFORCE_WEBSITE_LEGAL_GUIDELINE_ERR",
    ],
    {
      clientMutationId: mutation.clientMutationId,
      clientMutationLabel,
      requestedDateTime,
    }
  );
}
export function updateWebsiteLegalGuideline(payload, clientMutationLabel) {
  const mutation = formatMutation(
    "updateWebsiteLegalGuideline",
    formatWebsiteLegalGuidelineGQL(payload),
    clientMutationLabel
  );
  const requestedDateTime = new Date();
  return graphql(
    mutation.payload,
    [
      "WORKFORCE_WEBSITE_LEGAL_GUIDELINE_REQ",
      "WORKFORCE_WEBSITE_LEGAL_GUIDELINE_RESP",
      "WORKFORCE_WEBSITE_LEGAL_GUIDELINE_ERR",
    ],
    {
      clientMutationId: mutation.clientMutationId,
      clientMutationLabel,
      requestedDateTime,
    }
  );
}



export function fetchWebsiteLegalGuidelines(userIds) {
  const payload = `
    {
      websiteLegalGuidelines
        {
          id
          description
          documentPath
          documentUrl
        }
    }
      `;

  return graphql(payload, "WORKFORCE_WEBSITE_LEGAL_GUIDELINES");
}


export function fetchWebsiteVisitorMessages() {
  const payload = `
    {
      websiteVisitorMessages
        {
          id
          visitorName
          visitorEmail
          visitorNumber
          visitorMessage
          dateCreated
        }
    
    }
      `;

  return graphql(payload, "WORKFORCE_WEBSITE_VISITOR_MESSAGES");
}



export function userPaymentConfirmation(disbursementId, isConfirmed) {
  const mutation = `
    mutation {
      userPaymentConfirmation(
        workforceEisPaymentDisbursementStageId: "${disbursementId}"
        confirmation: ${isConfirmed}
      ) {
        success
        errors
      }
    }
  `;
  return graphql(mutation, "USER_PAYMENT_CONFIRMATION");
}


export function sendSmsNotification(phoneNumber, message) {
  const mutation = `
  mutation {
      sendSmsNotification(
        phoneNumber: "${phoneNumber}"
        message: "${message}"
        ) {
        success
        errors
      }
      }
  `;
  return graphql(mutation, "SEND_SMS_NOTIFICATION");
}


export function confirmNoa(paymentProcessId, isSmsSent = false, isConfirmed = false) {
  const mutation = `
  mutation {
      confirmNoa(
        workforceEisPaymentProcessId: "${paymentProcessId}"
        confirmation: ${isConfirmed}
        isSmsSent: ${isSmsSent}
      ) {
        success
        errors
        }
    }
  `;
  return graphql(mutation, "CONFIRM_NOA");
}


export function blockNoa(paymentProcessId, isBlocked = false) {
  const mutation = `
  mutation {
      blockNoa(
        workforceEisPaymentProcessId: "${paymentProcessId}"
        isBlocked: ${isBlocked}
      ) {
        success
        errors
      }
    }
  `;
  return graphql(mutation, "BLOCK_NOA");
}


export function fetchWorkforceBankManagement(filters) {
  const payload = `
    {
      workforceBankManagement(
        districtsOnly: ${filters?.districtsOnly ?? false}
        banksOnly: ${filters?.banksOnly ?? false}
        bankId: "${filters?.bankId ?? ""}"
        districtCode: "${filters?.districtCode ?? ""}"
      ) {
          id
          nameBn
          nameEn
          bankCode
          branchCode
          districtCode
          districtNameEn
          districtNameBn
          routingNumber
          parent{
            id
          }
          contactNumber
          type
          status
        }
      }
    `;
  return graphql(payload, ["WORKFORCE_BANK_MANAGEMENT_REQ", "WORKFORCE_BANK_MANAGEMENT_RESP", "WORKFORCE_BANK_MANAGEMENT_ERR"], {
    banksOnly: filters?.banksOnly,
    districtsOnly: filters?.districtsOnly,
  });
}

export function fetchPrevApplicationHistory(filters){
  const queryParams = filters.join("\n");
  // const projections = [
  //   "id",
  //   "organizationType",
  //   "status",
  //   "dateCreated",
  //   // "user{id, loginName}",
  //   // "workforceApplication{id, trackingNumber}",
  //   "status"
  // ];
  const payload = `
    {
      workforceCheckApplicationDuplicacy(
        ${queryParams}
      ) {
          id
          organizationType
          status
          dateCreated
        }
      }
    `;
  // const payload = formatPageQueryWithCount("workforceCheckApplicationDuplicacy", filters, projections);
  return graphql(payload, "WORKFORCE_NOTIFICATION_DATA");
}



export function fetchWorkforceEisLastPaymentDate(filters) {
  const payload = `
    {
      workforceEisLastPaymentDate(
        beneficiaryId: "${filters?.beneficiaryId ?? ""}"
      ) {
        id
        monthIndex
        year
        eisMonthlyAmount
        eisInitialMonthlyAmount
        eisPaymentType
        eisApprovedAmount
        eisCalculatedAmount
        eisInitialReplacementRate
      }
    }
  `;

  return graphql(payload, "EIS_LAST_PAYMENT_DATE");
}



export function markAllNotificationAsRead(userId) {
  const mutation = `
  mutation {
      markAllNotificationAsRead(
        userId: "${userId}"
      ) {
        success
        errors
      }
    }
  `;
  return graphql(mutation, "MARK_ALL_NOTIFICATIONS_AS_READ");
}


export function fetchWorkforceEisBeneficiaries(filters) {
  const payload = `
    {
      workforceEisBeneficiaries(
        beneficiaryId: "${filters?.beneficiaryId ?? ""}"
      ) {
        id
        beneficiaryId
      }
    }
  `;

  return graphql(payload, "EIS_PAYMENT_PROCESS");
}

export function fetchWorkforceEisBeneficiaryPayments(filters) {
  const payload = `
    {
      workforceEisBeneficiaryPayments(
        monthIndex: "${filters?.month ?? ""}"
        year: "${filters?.year ?? ""}"
        beneficiaryId: "${filters?.beneficiaryId ?? ""}"
      ) {
        id
        monthIndex
        year
        eisMonthlyAmount
        paidAmount
        eisInitialMonthlyAmount
        eisPaymentType
        eisApprovedAmount
        eisCalculatedAmount
        eisInitialReplacementRate
        incrementAmount
        decrementAmount
        totalAdjustmentAmount
        processingDate
        disbursementDate
        beneficiaryId
        isDisbursed
        phoneNumber
        userConfirmed
        routingNumber
        payFromDate
        payToDate
        installmentNumber
      }
    }
  `;

  return graphql(payload, "EIS_PAYMENT_PROCESS");
}


export function createWorkforceLiveCheckRequest(workforceDocumentType, clientMutationLabel) {
  const mutation = formatMutation("createWorkforceDocumentVerify", formatWorkforceLiveCheckRequestGQL(workforceDocumentType), clientMutationLabel);
  const requestedDateTime = new Date();
  return graphql(mutation.payload, ["DOCUMENT_MUTATION_REQ", "DOCUMENT_CREATE_DOCUMENT_RESP", "DOCUMENT_MUTATION_ERR"], {
    clientMutationId: mutation.clientMutationId,
    clientMutationLabel,
    requestedDateTime,
  });
}
export function updateWorkforceLiveCheckRequest(workforceDocumentType, clientMutationLabel) {
  const mutation = formatMutation("updateWorkforceDocumentVerify", formatWorkforceLiveCheckRequestGQL(workforceDocumentType), clientMutationLabel);
  const requestedDateTime = new Date();
  return graphql(mutation.payload, ["DOCUMENT_MUTATION_REQ", "DOCUMENT_UPDATE_DOCUMENT_RESP", "DOCUMENT_MUTATION_ERR"], {
    clientMutationId: mutation.clientMutationId,
    clientMutationLabel,
    requestedDateTime,
  });
}