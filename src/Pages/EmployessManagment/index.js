import React from "react";
import { connect } from "react-redux";
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  Col,
  InputGroup,
  InputGroupAddon,
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  Row,
} from "reactstrap";
import { exportExcel, updateShowAlert } from "actions";
import {
  actionCreateEmployees,
  actionDeleteEmployees,
  actionGetEmployeesPerPage,
  actionSearchEmployeesV2,
  actionSearchEmployeesV2All,
  actionUpdateEmployees,
  getJobPosition,
  getTransportCompany,
} from "actions/employees";
import { fetchSetupDialogColumns } from "actions/setupDialogAction";
import { Drawer, Tooltip } from "antd";
import axios from "axios";
import { convertToNumber } from "commons/formatedNumber";
import { GetAllDataDowload } from "commons/GetAllDataDowload";
import { formatNumberToReadableString } from "commons/MathUtils";
import { getValue } from "commons/SelectUtils";

import {
  composeDriverName,
  formmatDateToDDMMYYYYY,
  formmatDateToYYYYMMDD,
  isNull,
} from "commons/utils";
import {
  BTN_SAVE_AND_CONTINUE,
  CUSTOMER_TYPE,
  EMPTY_PAGING_RESULT_MSG,
  EMPTY_SEARCH_RESULT_MSG,
  SCREEN_NAME,
  TIME_SHOW_ALERT_MESS,
} from "const/common";
import { headerPaging, styleWithCard } from "const/styleConstant";
import BaseInfoModalBtn from "containers/BaseInfoModalBtn";
import { createSelector } from "reselect";
import CommonsInfoModal from "views/CommonsInfoModal";
import DepartmentInfo from "views/CommonsInfoModal/DepartmentInfo";
import { OverlayWrapper } from "views/ConditionalWrapper";
import CustomizeTable from "views/CustomizeTable/CustomizeTableNew";
import { toastError } from "views/renderToast";
import { CustomBtn } from "views/UtitButton/CustomBtn";

import FileManagement from "./form/FileManagement";

const DeletePopConfirm = React.lazy(
  () => import("../../views/DeletePopConfirm/DeletePopConfirm"),
);
const HeaderCardTitleAndZoom = React.lazy(
  () => import("containers/HeaderCardTitleAndZoom"),
);
const CustomAlert = React.lazy(() => import("views/CustomAlert"));
const CustomizePaginationNew = React.lazy(
  () => import("views/CustomizePaginationNew"),
);
const SetupDialog = React.lazy(() => import("views/SetupDialog"));
const DetailForm = React.lazy(() => import("./form/detail"));
const MyForm = React.lazy(() => import("./form/form"));
const ShareInfo = React.lazy(() => import("./form/share"));
import { InfoCircleOutlined, EditOutlined, PlusOutlined, SettingOutlined, FileOutlined } from '@ant-design/icons';

const TITLE_EDIT_FORM = "Cập nhật thông tin nhân viên";
const TITLE_CREATE_FORM = "Thêm mới thông tin nhân viên";
const TITLE_CREATE_DETAIL = "Thông tin nhân viên";
class EmployeesManagement extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      renderAlert: false,
      isShowModalSetup: false,
      isShowModal: false,
      modalStatus: "create",
      modalData: [],
      modelDetail: {},
      isShowModelDetail: false,
      listPerPage: [],
      searchValue: "",
      disableExcel: false,
      isShowModalShareInfo: false,
      pageNo: 1,
    };

    this.table = React.createRef();
  }

  componentDidMount() {
    this.props
      .fetchSetupDialogColumns(SCREEN_NAME.EMPLOYEE.key)
      .then((res) => {
        // this.props.actionGetEmployeesPerPage(1, parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE));
        this.onSearch();
        this.props.getJobPosition();
        this.props.getTransportCompany(CUSTOMER_TYPE.TRANSPORT_COMPANY);
        // this.props.getSettingInfoByGroupId(2);
      })
      .catch((err) => {
        // console.log(err);
      });
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    if (this.props.listPerPage !== nextProps.listPerPage) {
      this.setState({
        listPerPage: nextProps.listPerPage,
      });
      // if (this.props.isCloseModal) {
      //   this.handleCloseModal();
      // }
    }
  }

  UNSAFE_componentWillUpdate(nextProps) {
    if (nextProps.loading) {
      return;
    }
    if (nextProps.isShowMessage) {
      if (this.state.renderAlert) {
        return;
      }
      this.setState({ renderAlert: nextProps.isShowMessage });
      this.props.updateShowAlert();
      setTimeout(() => {
        this.setState({ renderAlert: false });
      }, TIME_SHOW_ALERT_MESS);
    }
  }

  onClickDetail = (item) => {
    this.setState({
      modelDetail: item,
      isShowModelDetail: !this.state.isShowModelDetail,
    });
  };

  onClickShare = (item) => {
    this.setState({
      modelDetail: item,
      isShowModalShareInfo: !this.state.isShowModalShareInfo,
    });
  };

  onClickEdit(item) {
    this.setState({
      modalData: item,
      isShowModal: true,
      modalStatus: "edit",
    });
  }

  onClickSetup = () => {
    this.setState({
      isShowModalSetup: !this.state.isShowModalSetup,
    });
  };

  onSearch = (pageSize = 1) => {
    const params = this.state.searchValue;
    this.props.actionSearchEmployeesV2(
      params,
      pageSize,
      parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE),
    );
  };

  onSearchData = (data) => {
    const params = { ...data };
    this.setState({ searchValue: params }, () => {
      this.onSearch();
    });
  };

  onClickDelete(id) {
    this.props
      .actionDeleteEmployees(id)
      .then((res) => {
        this.onSearch();
        // let pageNo = parseInt(this.props.pagination.pageNo);
        // if (this.state.listPerPage.length === 1 && pageNo !== 1) {
        //   pageNo--;
        // }
        // this.props
        //   .actionGetEmployeesPerPage(pageNo, parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE))
        //   .catch((error) => {
        //     return error;
        //   });
      })
      .catch((error) => {
        return error;
      });
  }

  changePageData = (pageNo) => {
    this.onSearch(pageNo);
    // if (this.props.isSearch) {
    //   this.setState({ pageNo });
    //   this.props.actionSearchEmployeesV2(
    //     this.state.searchValue,
    //     pageNo,
    //     parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE)
    //   );
    // } else {
    //   this.props.actionGetEmployeesPerPage(pageNo, parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE));
    // }
  };

  parseDateToSubmit = (value) => {
    if (value === null || value === undefined || value === "") {
      return null;
    } else {
      return value;
    }
  };

  toFormData = async (obj, form, namespace) => {
    let fd = form || new FormData();
    let formKey;

    for (let property in obj) {
      // eslint-disable-next-line no-prototype-builtins
      if (obj.hasOwnProperty(property) && obj[property]) {
        if (namespace) {
          formKey = namespace + "[" + property + "]";
        } else {
          formKey = property;
        }

        // if the property is an object, but not a File, use recursivity.
        if (obj[property] instanceof Date) {
          fd.append(formKey, obj[property].toISOString());
        } else if (
          typeof obj[property] === "object" &&
          !(obj[property] instanceof File)
        ) {
          this.toFormData(obj[property], fd, formKey);
        } else {
          // if it's a string or a File object
          fd.append(formKey, obj[property]);
        }
      }
    }
    return fd;
  };

  createFormDataPayload = async (values) => {
    const payload = { ...values };
    const data = {};
    let formData = new FormData();
    await Object.keys(payload).forEach((field) => {
      if (field !== "ProfileImage " && payload[field]) {
        data[field] = payload[field];
        // formData.append(field, payload[field]);
      }
    });
    const isFaceImg = values.Id
      ? values.checkEditProfileImg
        ? true
        : false
      : true;
    formData = await this.toFormData(data);
    const fileBlobs = await Promise.all([
      ...values.ProfileImage.map((file, index) =>
        isFaceImg
          ? (async () => {
            if (file.preview?.startsWith('blob:') || file instanceof File) {
              if (file instanceof File) {
                return {
                  field: `ProfileImage`,
                  blob: file,
                  fileName: file.name,
                };
              }
              const response = await fetch(file.preview);
              return {
                field: `ProfileImage`,
                blob: await response.blob(),
                fileName: file.name,
              };
            }
            return axios
              .get(file.preview, { responseType: "blob" })
              .then((response) => ({
                field: `ProfileImage`,
                blob: response.data,
                fileName: file.name,
              }));
          })()
        : null,
      ),
    ]);
    await fileBlobs?.forEach((fileBlob) => {
      if (fileBlob)
        formData.append(fileBlob.field, fileBlob.blob, fileBlob.fileName);
    });
    return formData;
  };

  onHandleSubmit = (payload) => {
    const { modalStatus, modalData } = this.state;
    // console.log(payload);
    let basicSalary = !isNull(payload.BasicSalary)
      ? payload.BasicSalary.replaceAll(/,/g, "")
      : null;
    if (modalStatus === "create") {
      const payloadAdd = {
        ...payload,
        JobPositionId: getValue(payload.JobPositionId),
        BasicSalary:
          payload.BasicSalary !== null && payload.BasicSalary !== undefined
            ? parseFloat(basicSalary)
            : null,
        TransportCompanyId:
          payload.TransportCompanyId !== null &&
          payload.TransportCompanyId !== undefined
            ? parseInt(payload.TransportCompanyId)
            : null,
        SubDistrictId:
          payload.SubDistrictId !== null && payload.SubDistrictId !== undefined
            ? parseInt(payload.SubDistrictId?.value)
            : null,
        DOB: this.parseDateToSubmit(payload.DOB),
        CitzenIdCardDate: this.parseDateToSubmit(payload.CitzenIdCardDate),
        StartingWorkDate: this.parseDateToSubmit(payload.StartingWorkDate),
        DrivingLicenseDate: this.parseDateToSubmit(payload.DrivingLicenseDate),
        DrivingLicenseExpirationDate: this.parseDateToSubmit(
          payload.DrivingLicenseExpirationDate,
        ),
        PhoneNumber: payload.PhoneNumber ? payload.PhoneNumber.toString() : "",
        CitizenIdNo: payload.CitizenIdNo ? payload.CitizenIdNo : null,
        DrivingLicenseNo: payload.DrivingLicenseNo
          ? payload.DrivingLicenseNo
          : null,
        EmployeeCode: payload.EmployeeCode ? payload.EmployeeCode : null,
        GuaranteeMonth: convertToNumber(payload.GuaranteeMonth),
        MonthlyAmortization: convertToNumber(payload.MonthlyAmortization),
        GuaranteeMoney: convertToNumber(payload.GuaranteeMoney),
        GuaranteeStartDate: formmatDateToYYYYMMDD(payload.GuaranteeStartDate),
        GuaranteeExpried: formmatDateToYYYYMMDD(payload.GuaranteeExpried),
        EndDate: formmatDateToYYYYMMDD(payload.EndDate),
        GuaranteeTotal: convertToNumber(payload.GuaranteeTotal),
        Allowance: convertToNumber(payload.Allowance),
        DepartmentId: getValue(payload?.DepartmentId),
        BankAccountBranchId: getValue(payload?.BankAccountBranchId),

        // TransportCompanyId: 1
      };

      this.createFormDataPayload(payloadAdd).then((response) => {
        this.props.actionCreateEmployees(response).then((res) => {
          this.onSearch();
          if (payload.BTN_SAVE_AND_CONTINUE !== BTN_SAVE_AND_CONTINUE) {
            this.handleCloseModal();
          }
        });
      });
    } else {
      const payloadEdit = {
        ...payload,
        Id: modalData.Id,
        JobPositionId: payload.JobPositionId
          ? (getValue(payload.JobPositionId) ?? parseInt(payload.JobPositionId))
          : null,
        BasicSalary:
          payload.BasicSalary !== null && payload.BasicSalary !== undefined
            ? parseFloat(basicSalary)
            : null,
        TransportCompanyId:
          payload.TransportCompanyId !== null &&
          payload.TransportCompanyId !== undefined
            ? parseInt(payload.TransportCompanyId)
            : null,
        SubDistrictId:
          payload.DistrictId !== null &&
          payload.DistrictId !== undefined &&
          payload.CityId !== ""
            ? typeof payload.SubDistrictId === "object"
              ? parseInt(payload.SubDistrictId?.value)
              : this.state.modalData.SubDistrictId
            : null,
        DOB: this.parseDateToSubmit(payload.DOB),
        CitzenIdCardDate: this.parseDateToSubmit(payload.CitzenIdCardDate),
        StartingWorkDate: this.parseDateToSubmit(payload.StartingWorkDate),
        DrivingLicenseDate: this.parseDateToSubmit(payload.DrivingLicenseDate),
        DrivingLicenseExpirationDate: this.parseDateToSubmit(
          payload.DrivingLicenseExpirationDate,
        ),
        PhoneNumber: payload.PhoneNumber ? payload.PhoneNumber.toString() : "",
        CitizenIdNo: payload.CitizenIdNo ? payload.CitizenIdNo : null,
        DrivingLicenseNo: payload.DrivingLicenseNo
          ? payload.DrivingLicenseNo
          : null,
        EmployeeCode: payload.EmployeeCode ? payload.EmployeeCode : null,
        DepartmentId: getValue(payload?.DepartmentId),
        BankAccountBranchId: getValue(payload?.BankAccountBranchId),
      };
      this.createFormDataPayload(payloadEdit).then((response) => {
        this.props.actionUpdateEmployees(response).then((res) => {
          if (payload.BTN_SAVE_AND_CONTINUE !== BTN_SAVE_AND_CONTINUE) {
            // this.props.actionSearchEmployeesV2(
            //   this.state.searchValue,
            //   this.state.pageNo,
            //   parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE)
            // );
            this.onSearch();
            this.handleCloseModal();
          }
        });
      });
    }
  };

  handleOpenModal(status, modalData) {
    this.setState({
      isShowModal: !this.state.isShowModal,
      modalStatus: status,
      modalData: modalData,
    });
  }

  handleCloseModal = () => {
    this.setState({
      isShowModal: false,
    });
  };

  handleCloseModalSetup = () => {
    this.setState({
      isShowModalSetup: false,
    });
  };

  toggleAlert = () => {
    this.setState({
      renderAlert: !this.state.renderAlert,
    });
  };

  toggleDetail = () => {
    this.setState({ isShowModelDetail: !this.state.isShowModelDetail });
  };

  toggleShare = () => {
    this.setState({ isShowModalShareInfo: !this.state.isShowModalShareInfo });
  };

  renderShowAlert() {
    return (
      <React.Fragment>
        {this.state.renderAlert ? (
          <CustomAlert
            type={this.props.typeMessage}
            message={this.props.message}
          />
        ) : null}
      </React.Fragment>
    );
  }

  renderSetupDialog() {
    return (
      <div>
        <SetupDialog
          isShowModal={this.state.isShowModalSetup}
          screenName="Employee"
          handleCloseModal={this.handleCloseModalSetup}
        />
      </div>
    );
  }

  renderActions(item) {
    return (
      <React.Fragment>
        {/* <Button className="button-action mr-1" onClick={() => this.onClickShare(item)} color="secondary">
          <i className="fa fa-share-alt" aria-hidden="true"></i>{' '}
        </Button> */}
        <div className="action-btn">
          <Tooltip title="Quản lý file">
          <Button
            className="button-action"
            onClick={() => this.onClickShare(item)}
          >
            <FileOutlined />
          </Button>
        </Tooltip>

        <Button
          className="button-action"
          onClick={() => this.onClickDetail(item)}
        >
          <InfoCircleOutlined />
        </Button>
        <Button
          className="button-action"
          onClick={() => this.onClickEdit(item)}
        >
          <EditOutlined />
        </Button>

        <DeletePopConfirm
          onOk={() => this.onClickDelete(item.Id)}
          onCancel={() => {}}
          confirmTitle={"Thông báo"}
          okText={"Xóa"}
          cancelText={"Hủy"}
          okIcon={"fa fa-check"}
          cancelIcon={"fa fa-times"}
          className="button-action"
        />
        </div>
      </React.Fragment>
    );
  }

  renderModelDetail(item) {
    return (
      <div>
        <Modal
          backdrop="static"
          isOpen={this.state.isShowModelDetail}
          className={"modal-primary modal-lg " + this.props.className}
          toggle={this.toggleDetail}
        >
          <ModalHeader>{TITLE_CREATE_DETAIL}</ModalHeader>
          <ModalBody>
            <DetailForm value={item} companyInfo={this.props.dataItems} />
          </ModalBody>
          <ModalFooter>
            <Button color="secondary" onClick={this.toggleDetail}>
              Đóng
            </Button>{" "}
          </ModalFooter>
        </Modal>
      </div>
    );
  }

  renderModalFileManagement() {
    const { modelDetail } = this.state;
    return (
      <Drawer
        open={this.state.isShowModalShareInfo}
        title={`Quản lý file [ ${composeDriverName(modelDetail)} ]`}
        onClose={this.toggleShare}
        width={"40%"}
      >
        <FileManagement record={modelDetail} />
      </Drawer>
    );
  }

  exportExelAll = async () => {
    try {
      this.setState({ disableExcel: true });
      let params = this.state.searchValue;
      const payload = { ...params, Page: 1, PageSize: 200 };
      const resultsAll = await GetAllDataDowload(
        payload,
        this.props?.actionSearchEmployeesV2All,
      );
      console.log(resultsAll);

      this.props.exportExcel({
        data: this.mapData(resultsAll),
        displayColumnInfos: this.props.columns,
        sheetName: `Thông tin nhân viên`,
        title: `Thông tin nhân viên`,
        companyInfo: this.props.dataItems,
        // formulas: aggregations
      });

      // downloadExcelAll(
      //   this.mapData(resultsAll),
      //   `Thông tin nhân viên.xlsx`,
      //   'Data',
      //   this.props.columns,
      //   `Thông tin nhân viên`,
      //   this.props.dataItems
      // );
      this.setState({ disableExcel: false });
    } catch (err) {
      console.log(err);
      this.setState({ disableExcel: false });
      this.toastError("Tạo file thất bại");
    }
  };
  toastError = (msg) => {
    toastError(this, msg);
  };
  renderExportFile() {
    let { listPerPage } = this.props;
    return (
      <div>
        <Row>
          <Col md="6" xs="6">
            <HeaderCardTitleAndZoom title="Quản lý nhân viên" />
          </Col>
          <Col md="6" xs="6">
            <InputGroup className={headerPaging}>
              <Button
                className="btn-primary"
                onClick={() => this.handleOpenModal("create")}
                disabled={
                  listPerPage !== undefined || listPerPage.length > 0
                    ? false
                    : true
                }
              >
                <PlusOutlined />Thêm mới
              </Button>
              <BaseInfoModalBtn
                modalTitle={"Thông tin phòng ban"}
                tooltip="Thông tin phòng ban"
              />
              <CustomBtn
                disabled={this.state.disableExcel}
                onHandleClick={() => {
                  this.exportExelAll();
                }}
              />
              <Button
                className="second-btn"
                disabled={this.props.loading}
                onClick={this.onClickSetup}
              >
                <SettingOutlined />
              </Button>
            </InputGroup>
          </Col>
        </Row>
      </div>
    );
  }

  handleOnChangePage = (page, pageSize) => {
    const size = pageSize || this.props.pagination.pageSize;
    if (this.props.isSearch) {
      return this.props.actionSearchEmployeesV2(this.state.searchValue, page, size);
    } else {
      return this.props.actionGetEmployeesPerPage(page, size);
    }
  };

  renderPagination() {
    return (
      <Row>
        <Col sm={12}>
          <InputGroup className={headerPaging}>
            <CustomizePaginationNew 
              onChange={(page, pageSize) => this.handleOnChangePage(page, pageSize)} 
              onShowSizeChange={(page, pageSize) => this.handleOnChangePage(page, pageSize)}
              {...this.props.pagination} 
            />
          </InputGroup>
        </Col>
      </Row>
    )
  }

  renderHeaderTable() {
    const { listJobPosition, listTransportCompany } = this.props;
    const { isShowModalShareInfo } = this.state;
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row className="mt-1">
            <Col sm={12} md={12} lg={12} xl={8}></Col>
            <Col sm={12} md={12} lg={12} xl={4}>
              {this.renderModelDetail(this.state.modelDetail)}
              {isShowModalShareInfo ? this.renderModalFileManagement() : null}
              <Modal
                backdrop="static"
                isOpen={this.state.isShowModal}
                toggle={() => this.handleOpenModal("create")}
                className={"modal-primary modal-lg " + this.props.className}
              >
                <ModalHeader toggle={() => this.handleOpenModal("create")}>
                  {this.state.modalStatus === "create"
                    ? TITLE_CREATE_FORM
                    : TITLE_EDIT_FORM}
                </ModalHeader>
                <ModalBody>
                  <MyForm
                    listJobPosition={listJobPosition}
                    listTransportCompany={listTransportCompany}
                    modalStatus={this.state.modalStatus}
                    defaultValue={this.state.modalData}
                    handleCloseModal={this.handleCloseModal}
                    onHandleSubmit={this.onHandleSubmit}
                  />
                </ModalBody>
              </Modal>
            </Col>
          </Row>
        </Col>
      </Row>
    );
  }

  mapData(data) {
    const newData = data.map((item, i) => {
      const AddressDisplay =
        item.Address !== null && item.Address !== undefined ? item.Address : "";
      const City =
        item.City !== null && item.City !== undefined
          ? " - " + item.City.CityName
          : "";
      const SubDistrict =
        item.SubDistrict !== null && item.SubDistrict !== undefined
          ? item.SubDistrict.SubDistrictName
          : "";
      const District =
        item.District !== null && item.District !== undefined
          ? " - " + item.District.DistrictName
          : "";
      const LastName = item.LastName !== null ? item.LastName : "";
      const FirstName = item.FirstName !== null ? item.FirstName : "";
      const Other = item.City !== null && item.Address !== null ? " - " : " ";
      return {
        ...item,
        STT:
          i +
          1 +
          this.props.pagination.pageSize * (this.props.pagination.pageNo - 1),
        Birthday: formmatDateToDDMMYYYYY(item.DOB),
        EndDate: formmatDateToDDMMYYYYY(item.EndDate),
        FullName: FirstName + " " + LastName,
        JobPositionName: !isNull(item.JobPosition)
          ? item.JobPosition.JobPositionName
          : null,
        FullAddress: AddressDisplay + Other + SubDistrict + District + City,
        FirstName: FirstName,
        LastName: LastName,
        Sex: item.Sex !== null ? item.Sex : "",
        EmployeeCode: item.EmployeeCode !== null ? item.EmployeeCode : "",
        CitizenIdNo: item.CitizenIdNo !== null ? item.CitizenIdNo : "",
        Email: item.Email !== null ? item.Email : "",
        CitzenIdCardPlace:
          item.CitzenIdCardPlace !== null ? item.CitzenIdCardPlace : "",
        //   PhoneNumber: item.PhoneNumber !== null ? item.PhoneNumber : "",
        BasicSalary: item.BasicSalary !== null ? item.BasicSalary : "",
        Note: item.Note !== null ? item.Note : "",
        DrivingLicenseNo:
          item.DrivingLicenseNo !== null ? item.DrivingLicenseNo : "",
        DrivingLicenseClass:
          item.DrivingLicenseClass !== null ? item.DrivingLicenseClass : "",
        DrivingLicensePlace:
          item.DrivingLicensePlace !== null ? item.DrivingLicensePlace : "",
        TransportCompanyName: !isNull(item.TransportCompany)
          ? item.TransportCompany.CustomerName
          : "",
        CreatedBy: item.CreatedBy !== null ? item.CreatedBy : "",
        ModifiedBy: item.ModifiedBy !== null ? item.ModifiedBy : "",
        CreatedAt: formmatDateToDDMMYYYYY(item.CreatedAt),
        ModifiedAt: formmatDateToDDMMYYYYY(item.ModifiedAt),
        DrivingLicenseDate: formmatDateToDDMMYYYYY(item.DrivingLicenseDate),
        DrivingLicenseExpirationDate: formmatDateToDDMMYYYYY(
          item.DrivingLicenseExpirationDate,
        ),
        CitzenIdCardDate: formmatDateToDDMMYYYYY(item.CitzenIdCardDate),
        StartingWorkDate: formmatDateToDDMMYYYYY(item.StartingWorkDate),
        actions: this.renderActions(item),
        GuaranteeMonth: formatNumberToReadableString(item.GuaranteeMonth),
        MonthlyAmortization: formatNumberToReadableString(
          item.MonthlyAmortization,
        ),
        GuaranteeMoney: formatNumberToReadableString(item.GuaranteeMoney),
        GuaranteeStartDate: formmatDateToDDMMYYYYY(item.GuaranteeStartDate),
        GuaranteeExpried: formmatDateToDDMMYYYYY(item.GuaranteeExpried),
        GuaranteeTotal: formatNumberToReadableString(item.GuaranteeTotal),
        Allowance: formatNumberToReadableString(item.Allowance),
        DepartmentId: item?.Department?.Abbr ?? "",
        BankAccountBranchName: item?.BankBranch?.Name ?? "",
      };
    });
    return newData;
  }

  renderTableData() {
    const { listPerPage } = this.state;
    const data =
      listPerPage &&
      listPerPage?.length > 0 &&
      this.props?.pagination &&
      this.props?.columns
        ? listPerPage
        : [];
    return (
      <React.Fragment>
        <CustomizeTable
          hover
          bordered
          striped
          responsive
          ref={this.table}
          dataSource={this.mapData(data)}
          pageSize={parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE)}
          column={this.props.columns}
          className={`max-content-carmanage tableScroll ${!this.props.headerStore.isOpen ? "" : "tableScroll_max"}`}
          messageOnEmpty={
            this.props.isSearch
              ? EMPTY_SEARCH_RESULT_MSG
              : EMPTY_PAGING_RESULT_MSG
          }
          pagination={{
            customizable: true,
            total: this.props.pagination.totalRecord,
            current: this.props.pagination.pageNo,
            onChange: this.handleOnChangePage,
          }}
          allowSelection
          filterBy={{
            EmployeeCode: "input",
            FirstName: "input",
            LastName: "input",
            onSearch: this.onSearchData,
          }}
        />
      </React.Fragment>
    );
  }

  render() {
    return (
      <OverlayWrapper active={this.props.loading}>
        <CommonsInfoModal>
          <DepartmentInfo />
        </CommonsInfoModal>
        {this.renderShowAlert()}
        <Row>
          <Col>
            <Card className={styleWithCard()}>
              {this.renderSetupDialog()}
              <CardHeader>{this.renderExportFile()}</CardHeader>
              <CardBody>
                {this.renderHeaderTable()}
                {this.renderTableData()}
                {this.renderPagination()}
              </CardBody>
            </Card>
          </Col>
        </Row>
      </OverlayWrapper>
    );
  }
}

const getUsers = (state) => state?.employeesReducer?.listPerPage ?? [];
const mappingUsers = createSelector(getUsers, (users) =>
  users.map((employee) => ({
    ...employee,
    BasicSalary: formatNumberToReadableString(employee.BasicSalary),
    PhoneNumber: employee.PhoneNumber ? employee.PhoneNumber.split(",") : [],
  })),
);

const mapStateToProps = (state) => ({
  headerStore: state.headerStore,
  listPerPage: mappingUsers(state),
  listJobPosition: state.employeesReducer.listJobPosition,
  listTransportCompany: state.employeesReducer.listTransportCompany,
  loading: state.employeesReducer.loading || state.setupDialogStore.loading,
  pagination: state.employeesReducer.pagination,
  typeMessage: state.employeesReducer.typeMessage,
  message: state.employeesReducer.message,
  isShowMessage: state.employeesReducer.isShowMessage,
  isCloseModal: state.employeesReducer.isCloseModal,
  isSearch: state.employeesReducer.isSearch,
  columns: state.setupDialogStore.displayColumns,
  dataItems: state.settingInfoStore.dataItems,
});

const mapDispatchToProps = (dispatch) => {
  return {
    actionGetEmployeesPerPage: (pageNo, pageSize) =>
      dispatch(actionGetEmployeesPerPage(pageNo, pageSize)),
    actionCreateEmployees: (params) => {
      return dispatch(actionCreateEmployees(params));
    },
    actionUpdateEmployees: (params) => {
      return dispatch(actionUpdateEmployees(params));
    },
    actionDeleteEmployees: (id) => dispatch(actionDeleteEmployees(id)),
    getJobPosition: () => {
      dispatch(getJobPosition());
    },
    getTransportCompany: (type) => {
      dispatch(getTransportCompany(type));
    },
    updateShowAlert: () => {
      dispatch(updateShowAlert());
    },
    actionSearchEmployeesV2: (params, pageNo, pageSize) => {
      dispatch(actionSearchEmployeesV2(params, pageNo, pageSize));
    },
    actionSearchEmployeesV2All: (params) => {
      return dispatch(actionSearchEmployeesV2All(params));
    },
    exportExcel: (data) => dispatch(exportExcel(data)),

    fetchSetupDialogColumns: (screenName) =>
      dispatch(fetchSetupDialogColumns(screenName)),
  };
};
export default connect(
  mapStateToProps,
  mapDispatchToProps,
)(EmployeesManagement);
