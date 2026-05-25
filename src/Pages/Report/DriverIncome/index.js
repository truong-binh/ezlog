import React from "react";
import { connect } from "react-redux";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import {
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  Col,
  Input,
  InputGroup,
  InputGroupAddon,
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  Row,
} from "reactstrap";
import { exportExcel, getEmployeesByPosition } from "actions";
import {
  getDriverSalaryInfo,
  getDriverSalaryInfoAll,
  handelChangeValueInputDriverSalary,
  handelDetailDriverSalary,
  lockSalaryInfo,
  updateDriverSalaryInfo,
} from "actions/driverSalaryInfo";
import {
  getAllSettingInfo,
  getSettingInfoByGroupId,
} from "actions/settingInfo.js";
import { fetchSetupDialogColumns } from "actions/setupDialogAction.js";
import { message, Select, Tooltip } from "antd";
import { getItem } from "commons/export/utils";
import { convertToNumber } from "commons/formatedNumber";
import { GetAllDataDowload } from "commons/GetAllDataDowload";
import { getValue, normalizeToOptions } from "commons/SelectUtils";
import {
  combinePlateNo,
  composeDriverName,
  customerFunctions,
  formmatDateToDDMMYYYYY,
  getMathByFomule,
  getModeSettings,
  isEmptyArray,
  isNull,
  mapValueToFieldReport,
} from "commons/utils";
import {
  fommatCurrency,
  getMessageValidate,
  validateEditableField,
} from "commons/ValidateEditable";
import {
  CALCULATE_DRIVER_SALARY_METHOD,
  GROUP_SETTING_INFOS,
  JOB_POSITION,
  TIME_SHOW_ALERT_MESS,
  WORK_GROUP,
} from "const/common";
import { styleWithCard, styleWithScrollTable } from "const/styleConstant";
import HearderCardTitleAndZoom from "containers/HeaderCardTitleAndZoom";
import { isAfter } from "date-fns";
import httpClient from "HttpClient";
import moment from "moment";
import ConfigForm from "Pages/Report/DriverIncome/configForm";
import qs from "query-string";
import { isUserInWorkingGroup } from "services/utils";
import {
  getAllVehiclesByCompany,
  getTractorTrailerByPrimaryCompany,
  getVehiclesOfMainCompany,
} from "services/vehicle";
import CustomizePaginationNew from "views/CustomizePaginationNew";
import SetupDialog from "views/SetupDialog";
import { CustomBtn } from "views/UtitButton/CustomBtn";

import {
  fakeData,
  passParamsFuncsTypeNumber,
  passParamsFuncsTypeText,
  renderFieldEditContent,
  stylesField,
  TYPE_NUMBER,
  TYPE_PRICE,
  TYPE_TEXT,
} from "./utils";
import { EditOutlined, LockOutlined, SaveOutlined, SettingOutlined, UnlockOutlined } from '@ant-design/icons';

import "react-dates/lib/css/_datepicker.css";
import "react-toastify/dist/ReactToastify.css";
import "Pages/Report/Form/react_dates_overrides.css";
import "./style.css";

const CustomizeTable = React.lazy(
  () => import("../../../views/CustomizeTable/CustomizeTable"),
);

const columnInput = [
  "Allowance",
  "UnionFees",
  "SocialInsurance",
  "OwedOil",
  "GuaranteeFees",
  "MinimumWage",
];

const EXCEL_COLUMNS = [
  { DataIndex: "STT", index: "STT", ColumnName: "STT", Name: "STT", label: "STT", Size: 60, DisplayStatus: true, SysSettingGrids: [] },
  { DataIndex: "FullName", index: "FullName", ColumnName: "FullName", Name: "Tên lái xe", label: "Tên lái xe", Size: 200, DisplayStatus: true, SysSettingGrids: [] },
  { DataIndex: "PlateCarNo", index: "PlateCarNo", ColumnName: "PlateCarNo", Name: "Xe", label: "Xe", Size: 120, DisplayStatus: true, SysSettingGrids: [] },
  { DataIndex: "BasicSalary", index: "BasicSalary", ColumnName: "BasicSalary", Name: "Lương chính", label: "Lương chính", Size: 140, DisplayStatus: true, SysSettingGrids: [] },
  { DataIndex: "SeniorityText", index: "SeniorityText", ColumnName: "SeniorityText", Name: "Thâm niên", label: "Thâm niên", Size: 140, DisplayStatus: true, SysSettingGrids: [] },
  { DataIndex: "AllowanceText", index: "AllowanceText", ColumnName: "AllowanceText", Name: "Phụ cấp", label: "Phụ cấp", Size: 140, DisplayStatus: true, SysSettingGrids: [] },
  { DataIndex: "WorkedDayText", index: "WorkedDayText", ColumnName: "WorkedDayText", Name: "Số ngày công", label: "Số ngày công", Size: 120, DisplayStatus: true, SysSettingGrids: [] },
  { DataIndex: "ActualSal", index: "ActualSal", ColumnName: "ActualSal", Name: "Lương thực tế", label: "Lương thực tế", Size: 140, DisplayStatus: true, SysSettingGrids: [] },
  { DataIndex: "ShippedNumber", index: "ShippedNumber", ColumnName: "ShippedNumber", Name: "Số chuyến", label: "Số chuyến", Size: 100, DisplayStatus: true, SysSettingGrids: [] },
  { DataIndex: "Performance", index: "Performance", ColumnName: "Performance", Name: "Lương sản lượng", label: "Lương sản lượng", Size: 150, DisplayStatus: true, SysSettingGrids: [] },
  { DataIndex: "BonusText", index: "BonusText", ColumnName: "BonusText", Name: "Thưởng", label: "Thưởng", Size: 140, DisplayStatus: true, SysSettingGrids: [] },
  { DataIndex: "SocialInsuranceText", index: "SocialInsuranceText", ColumnName: "SocialInsuranceText", Name: "BHXH", label: "BHXH", Size: 130, DisplayStatus: true, SysSettingGrids: [] },
  { DataIndex: "Salary", index: "Salary", ColumnName: "Salary", Name: "Lương thực lĩnh", label: "Lương thực lĩnh", Size: 150, DisplayStatus: true, SysSettingGrids: [] },
  { DataIndex: "PaidText", index: "PaidText", ColumnName: "PaidText", Name: "Đã thanh toán", label: "Đã thanh toán", Size: 140, DisplayStatus: true, SysSettingGrids: [] },
  { DataIndex: "PayInCash", index: "PayInCash", ColumnName: "PayInCash", Name: "Chi tiền mặt", label: "Chi tiền mặt", Size: 140, DisplayStatus: true, SysSettingGrids: [] },
  { DataIndex: "SocialInsuranceFirm", index: "SocialInsuranceFirm", ColumnName: "SocialInsuranceFirm", Name: "Trích nộp vào chi DN", label: "Trích nộp vào chi DN", Size: 180, DisplayStatus: true, SysSettingGrids: [] },
  { DataIndex: "PayrollSum", index: "PayrollSum", ColumnName: "PayrollSum", Name: "Tổng chi phí lương", label: "Tổng chi phí lương", Size: 170, DisplayStatus: true, SysSettingGrids: [] },
  { DataIndex: "NoteText", index: "NoteText", ColumnName: "NoteText", Name: "Ghi chú", label: "Ghi chú", Size: 200, DisplayStatus: true, SysSettingGrids: [] },
];
// không xóa biến không dùng đến ở màn hình này
class DriverIncome extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      loading: true,
      screenName: `DriverIncome`,
      isShowModal: false,
      modalData: {},
      searchPayload: {
        value: "",
        month: moment().format("YYYY-MM"),
      },
      showExitPrompt: false,
      monthValue: moment().format("YYYY-MM"),
      isShowModalConfirm: false,
      isLockCheckinModalVisible: false,
      typeModal: "",
      lockId: null,
      aggregations: [],
      driver: null,
      disableExcel: false,
      dataExcel: null,
      isShowModalConfigConst: false,
      vehicles: [],
      isHavePermissionChangeSalaryActions: false,
      hideSaveBtn: false,
    };
  }

  componentDidMount() {
    this.getVehicles();
    this.checkPermissionChange();
    this.props
      .getEmployeesByPosition(JOB_POSITION.DRIVER)
      .then((res) => {
        const driver = res?.value?.data?.data || [];
        this.setDefaultUrlParams(driver);
      })
      .catch(() => {
        this.setDefaultUrlParams();
      });
    Promise.all([
      this.props.fetchSetupDialogColumns("DriverIncome"),
      this.props.getAllSettingInfo(),
      // this.setDefaultUrlParams()
    ])
      .then((res) => { })
      .catch((err) => {
        toast.error(this.props.alertMessage, {
          position: toast.POSITION.TOP_CENTER,
          autoClose: TIME_SHOW_ALERT_MESS,
        });
      });
  }

  getVehicles = () => {
    getVehiclesOfMainCompany().then((res) => {
      this.setState({
        vehicles: normalizeToOptions(res?.data?.data ?? [], combinePlateNo),
      });
    });
  };

  checkPermissionChange = async () => {
    const isHavePermission = await isUserInWorkingGroup(
      localStorage.getItem("userId"),
      WORK_GROUP.SALARY_MANAGEMENT,
    );
    this.setState({ isHavePermissionChangeSalaryActions: isHavePermission });
  };

  componentWillReceiveProps(nextProps) {
    if (
      this.props.displayColumnInfos !== nextProps.displayColumnInfos &&
      nextProps.displayColumnInfos?.length
    ) {
      const aggregationColumns = nextProps.displayColumnInfos.filter(
        (item) => item.Formula === "sum",
      );
      const aggregations = aggregationColumns.map((item) => {
        const aggregation = {
          index: item.index,
          func: item.Formula,
        };
        if (columnInput.includes(item?.index)) {
          aggregation.getValue = functionGetValueInput;
        }
        return aggregation;
      });
      this.setState({ aggregations });
    }
  }

  //   componentWillUnmount() {
  //     window.removeEventListener('beforeunload', this.handleUnload);
  //   }

  //   handleUnload(event) {
  //     event.preventDefault();
  //     return (event.returnValue = 'Are you sure you want to exit?');
  //   }

  renderSetupDialog() {
    return (
      <div>
        <SetupDialog
          isShowModal={this.state.isShowSetupModal}
          screenName={this.state.screenName}
          handleCloseModal={() => this.handleCloseSetupModal()}
        />
      </div>
    );
  }

  openPopUpConfig = () => {
    this.setState({ isShowModalConfigConst: true });
  };

  closePopUpConfig = () => {
    this.setState({ isShowModalConfigConst: false });
  };

  onClickSetup = () => {
    this.setState({
      isShowSetupModal: true,
    });
  };

  exportExel = async (drivers = this.state, page = 1) => {
    try {
      const params = {
        monthYear: drivers?.monthValue || null,
        driverId: drivers.driver?.value || null,
        Page: page || 1,
        PageSize: 500,
      };

      const resultsAll = await GetAllDataDowload(
        params,
        this.props?.getDriverSalaryInfoAll,
      );
      this.props.exportExcel({
        data: this.renderFieldDataSourcesForExcel(resultsAll),
        displayColumnInfos: EXCEL_COLUMNS,
        sheetName: `BÁO CÁO TỔNG HỢP LƯƠNG_${drivers.searchPayload.month ?? moment().format("YYYY-MM")}`,
        title: `BÁO CÁO TỔNG HỢP LƯƠNG_${drivers.searchPayload.month ?? moment().format("YYYY-MM")}`,
        companyInfo: this.props.dataItems,
      });
    } catch (err) {
      console.log(err);
    }
  };

  renderCardHeader() {
    const { isDisplayBtnSave, isDisableBtnSave } = this.props;
    return (
      <div>
        <Row>
          <Col md="4" xs="4">
            <HearderCardTitleAndZoom title="Tổng hợp lương" />
          </Col>
          <Col md="8" xs="8">
            <div className="d-flex" style={{ float: "right" }}>
              {/* <Tooltip title="Chốt lương tất cả LX">
                <Button
                  className="btn-primary"
                  onClick={() => this.lockAllInfoSalary()}
                >
                  <LockOutlined /> Chốt lương
                </Button>
              </Tooltip> */}

              {/* <Tooltip title="Chốt công tất cả LX">
                <Button
                  className="btn-primary"
                  onClick={() => this.handleLockAllCheckinDay()}
                >
                  <LockOutlined /> Chốt công
                </Button>
              </Tooltip> */}
              {/*
              <Tooltip title="Tính lại lương theo hệ số tính chi phí BHXH, Công đoàn trong thời gian áp dụng">
                <Button
                  className="btn-primary"
                  onClick={this.openPopUpConfig}
                >
                  <EditOutlined /> Cập nhật lương
                </Button>
              </Tooltip>
              */}

              {isDisplayBtnSave && !this.state.hideSaveBtn && (
                <Button
                  className="btn-primary"
                  onClick={() => this.onSaveData()}
                  disabled={isDisableBtnSave}
                >
                  <SaveOutlined /> Lưu
                </Button>
              )}
              <CustomBtn
                disabled={this.state.disableExcel}
                onHandleClick={() => {
                  this.exportExel();
                }}
              />

              {/* <Tooltip title="Cài đặt">
                <Button
                  className="second-btn"
                  onClick={this.onClickSetup}
                >
                  <SettingOutlined />
                </Button>
              </Tooltip> */}
            </div>
          </Col>
        </Row>
      </div>
    );
  }

  openModalConfirmLock(typeModal, lockId) {
    this.setState({
      isShowModalConfirm: !this.state.isShowModalConfirm,
      lockId: lockId,
      typeModal,
    });
  }

  handleOpenModalConfirm() {
    this.setState({
      isShowModalConfirm: !this.state.isShowModalConfirm,
    });
  }

  handleCloseModalConfirm() {
    this.setState({
      isShowModalConfirm: false,
    });
  }

  onHandleDateChange(e) {
    if (e.target.value) {
      const selectMonth = e.target.value;
      var month = selectMonth ? moment(selectMonth) : moment();
      month = month ? month.format("YYYY-MM") : "";
      // const startDate = m.startOf('month').format('YYYY-MM-DD');
      // let endDate = '';
      // // if current month, enddate = current date
      // if (m.month() === moment().month()) {
      //   endDate = moment().format('YYYY-MM-DD');
      // } else {
      //   endDate = m.endOf('month').format('YYYY-MM-DD');
      // }
      this.setState(
        {
          monthValue: month,
          searchPayload: {
            ...this.state.searchPayload,
            month: month,
          },
        },
        () => {
          this.onSearch();
        },
      );
    } else {
      this.setState(
        {
          monthValue: month,
          searchPayload: {
            ...this.state.searchPayload,
            month: "",
          },
        },
        () => {
          this.onSearch();
        },
      );
    }
  }

  changePageData = (pageNo, pageSize) => {
    // change page data
    this.onSearch(pageNo, this.state.driver, this.state.monthValue, pageSize);
  };

  setUrlParams(payload, pageNo) {
    const pathname = this.props.location.pathname;
    this.props.history.push({
      pathname: pathname,
      search:
        "?" + new URLSearchParams({ ...payload, page: pageNo }).toString(),
    });
  }

  setDefaultUrlParams(drivers = this.props.driver) {
    // set default search params
    const search = this.props.location.search;
    const { driverId, page = 1, monthYear } = qs.parse(search);
    const driver = drivers.find((item) => item.Id == driverId) || null;
    if (driver) {
      driver.value = driver.Id;
      driver.label = composeDriverName(driver);
    }
    this.setState({
      driver,
      monthValue: monthYear ?? this.state.monthValue,
      searchPayload: {
        ...this.state.searchPayload,
        month: monthYear ?? this.state.monthValue,
      },
    });
    const promise = new Promise((resolve) => {
      setTimeout(
        () =>
          this.onSearch(page, driver, monthYear).then((res) => resolve(res)),
        1000,
      );
    });
    return promise;
  }

  onSearch(
    pageNo = 1,
    driver = this.state.driver,
    month = this.state.monthValue,
    pageSize = 10,
  ) {
    // search
    this.setState({ monthValue: this.state.searchPayload.month });
    const driverId = getValue(driver) || "";
    const monthYear = month || moment().format("YYYY-MM");
    this.setUrlParams({ driverId, monthYear }, pageNo);
    return this.props
      .getDriverSalaryInfo(
        pageNo,
        pageSize,
        monthYear,
        driverId,
      )
      .then((res) => { })
      .catch((err) => {
        toast.error(this.props.alertMessage, {
          position: toast.POSITION.TOP_CENTER,
          autoClose: TIME_SHOW_ALERT_MESS,
        });
      });
  }

  onChangeSearchValue = (e) => {
    this.setState({
      searchPayload: {
        ...this.state.searchPayload,
        value: e.target.value,
      },
    });
  };

  renderHeaderTable = () => {
    return (
      <Row className="align-items-center mb-3">
        <Col lg={4} md={6} sm={12}>
          <Input
            type="month"
            // defaultValue={moment().format('YYYY-MM')}
            max={moment().format("YYYY-MM")}
            onChange={(e) => this.onHandleDateChange(e)}
            value={this.state.monthValue}
          />
        </Col>
      </Row>
    );
  };

  renderPagination() {
    return (
      <Row>
        <Col sm={12}>
          <InputGroup className="header-table-actions-and-paging">
            <CustomizePaginationNew
              onChange={(page, pageSize) => this.changePageData(page, pageSize)}
              onShowSizeChange={(page, pageSize) => this.changePageData(page, pageSize)}
              {...this.props.pagination}
            />
          </InputGroup>
        </Col>
      </Row>
    )
  }

  renderModalConfirm() {
    return (
      <Modal
        backdrop="static"
        isOpen={this.state.isShowModalConfirm}
        toggle={() => this.handleOpenModalConfirm()}
      >
        <ModalHeader toggle={() => this.handleOpenModalConfirm()}>
          Xác nhận chốt lương lái xe {this.state.monthValue}
        </ModalHeader>
        <ModalBody>
          {this.state.typeModal === "all"
            ? "Đóng hết các thông tin lương . Bạn chắc chắn?"
            : "Bạn sẽ không chỉnh sửa được nội dung. Bạn chắc chắn ?"}
        </ModalBody>
        <ModalFooter>
          <Button color="success" onClick={this.onConfirm}>
            Xác nhận
          </Button>{" "}
          <Button color="secondary" onClick={() => this.handleCloseModalConfirm()}>
            Đóng
          </Button>
        </ModalFooter>
      </Modal>
    );
  }

  onHandleSubmitConfigSalary = (payload) => {
    const params = {
      SocialInsuranceRate: parseFloat(payload?.SocialInsuranceRate ?? 0),
      TradeUnionFeeRate: parseFloat(payload?.TradeUnionFeeRate ?? 0),
      monthYear: payload?.monthYear?.map((el) => getValue(el)).join(","),
    };
    httpClient
      .put("/employeeinfo/SalarySummary/refresh", null, { params })
      .then(() => {
        toast.info("Cập nhật thông tin thành công !", {
          position: toast.POSITION.TOP_CENTER,
          autoClose: TIME_SHOW_ALERT_MESS,
        });
        this.onSearch();
        this.closePopUpConfig();
      })
      .catch(() => {
        toast.error("Cập nhật thông tin thất bại !", {
          position: toast.POSITION.TOP_CENTER,
          autoClose: TIME_SHOW_ALERT_MESS,
        });
      });
  };

  renderModalConfig() {
    return (
      <Modal backdrop="static" isOpen={this.state.isShowModalConfigConst}>
        <ModalHeader>Cập nhật lương</ModalHeader>
        <ModalBody>
          <ConfigForm
            handleCloseModal={this.closePopUpConfig}
            onHandleSubmit={this.onHandleSubmitConfigSalary}
          />
        </ModalBody>
      </Modal>
    );
  }

  renderModalLockCheckin() {
    return (
      <Modal backdrop="static" isOpen={this.state.isLockCheckinModalVisible}>
        <ModalHeader>
          Xác nhận chốt công lái xe {this.state.monthValue}
        </ModalHeader>
        <ModalBody>Đóng hết các thông tin công . Bạn chắc chắn?</ModalBody>
        <ModalFooter>
          <Button color="success" onClick={() => this.lockAllCheckinDay()}>
            Xác nhận
          </Button>{" "}
          <Button
            color="secondary"
            onClick={() => this.setState({ isLockCheckinModalVisible: false })}
          >
            Đóng
          </Button>
        </ModalFooter>
      </Modal>
    );
  }

  handleCloseSetupModal = () => {
    this.setState({
      isShowSetupModal: false,
    });
  };

  onClickLockInfo(item) {
    this.openModalConfirmLock("item", item.Id + "");
  }

  lockAllInfoSalary() {
    this.openModalConfirmLock("all", null);
  }

  handleLockAllCheckinDay() {
    this.setState({
      isLockCheckinModalVisible: true,
    });
  }

  onConfirm = () => {
    this.lockInfoSalary(this.state.lockId, this.state.monthValue);
  };

  lockAllCheckinDay() {
    const monthYear = moment().format("YYYY-MM-DD");
    httpClient
      .put(`/TimeSheet/lockTotalWorkdays?monthYear=${monthYear}`)
      .then((res) => {
        toast.info("Cập nhật thông tin thành công !", {
          position: toast.POSITION.TOP_CENTER,
          autoClose: TIME_SHOW_ALERT_MESS,
        });
        this.onSearch(1);
        this.handleCloseModalConfirm();
      })
      .catch((err) => {
        toast.error("Cập nhật thông tin thất bại !", {
          position: toast.POSITION.TOP_CENTER,
          autoClose: TIME_SHOW_ALERT_MESS,
        });
      });
  }

  onChangeRenderField = (
    value,
    fieldName,
    index,
    lengthValidate,
    validateFuncs,
    type,
    item,
    isAcceptNegative,
  ) => {
    // const fieldAcceptNegative = ['Other'];

    value = value + "";
    let validateMessage = undefined;
    let valueUpdate = value;
    if (type !== TYPE_TEXT) {
      if (value === "-") {
        valueUpdate = isAcceptNegative ? valueUpdate : 0;
      } else {
        // const isAcceptNegative = fieldAcceptNegative.includes(fieldName);
        const isNegative = value.startsWith("-");
        const positiveValue =
          isNegative && isAcceptNegative ? value.slice(1) : value;
        const valueCheckValidate = [positiveValue, lengthValidate];
        const validateResult = validateEditableField(
          validateFuncs,
          valueCheckValidate,
        );
        validateMessage = getMessageValidate(validateResult);
        if (type === TYPE_NUMBER && !validateMessage) {
          //if empty string
          valueUpdate =
            valueUpdate === "" && isAcceptNegative ? valueUpdate : 0;
          //if positive or negative number
          valueUpdate =
            valueUpdate !== ""
              ? isNegative
                ? 0 - convertToNumber(positiveValue)
                : convertToNumber(positiveValue)
              : valueUpdate;
        }
      }
    }
    const dataEdit = {
      value: valueUpdate,
      fieldName: fieldName,
      index: index,
      id: item.Id,
      message: validateMessage,
      type: type,
      item: item,
      isEditable: true,
      isAcceptNegative,
    };
    this.props.handelChangeValueInputDriverSalary(
      dataEdit,
      type,
      isAcceptNegative,
    );
    this.setState({ hideSaveBtn: false });
  };

  mapDataSubmit(data) {
    const results = data.map((el) => {
      return {
        ...el,
        Other: el?.Other ?? 0,
        Oil: el?.Oil ?? 0,
        Security: el?.Security ?? 0,
      };
    });
    return results;
  }

  onSaveData() {
    const dataSubmit = this.props.listPerPage.filter((el) => {
      return el.isEditable === true;
    });
    const mapDataSubmit = this.mapDataSubmit(dataSubmit);
    const monthStr = this.state.searchPayload.month ?? moment().format("YYYY-MM");
    const salYear = parseInt(moment(monthStr).format("YYYY"));
    const salMonth = parseInt(moment(monthStr).format("MM"));

    const payloads = mapDataSubmit.map((el) => ({
      id: el.Id,
      salYear: salYear,
      salMonth: salMonth,
      basicSalary: convertToNumber(el.BasicSalary || 0),
      seniority: convertToNumber(el.Seniority || 0),
      allowance: convertToNumber(el.Allowance || 0),
      workedDay: convertToNumber(el.WorkedDay || 0),
      performance: convertToNumber(el.Performance || 0),
      bonus: convertToNumber(el.Bonus || 0),
      socialInsurance: convertToNumber(el.SocialInsurance || 0),
      salary: convertToNumber(el.Salary || 0)
    }));

    const mapPromise = payloads.map((params) => {
      return httpClient.put("/EmployeeSalDonasco/update", params);
    });
    Promise.all(mapPromise)
      .then((res) => {
        toast.info("Cập nhật thông tin thành công !", {
          position: toast.POSITION.TOP_CENTER,
          autoClose: TIME_SHOW_ALERT_MESS,
        });
        this.setState({ hideSaveBtn: true });
        this.onSearch(1);
      })
      .catch((err) => {
        toast.error("Cập nhật thông tin thất bại !", {
          position: toast.POSITION.TOP_CENTER,
          autoClose: TIME_SHOW_ALERT_MESS,
        });
      });
  }

  fomatMoney(money) {
    if (!money) return 0;
    return fommatCurrency(money);
  }

  renderSalaryByModeSetting(mode, valueWithMode, valueNormal) {
    if (mode) {
      return this.fomatMoney(valueWithMode);
    } else {
      return this.fomatMoney(valueNormal);
    }
  }

  preClick = (item) => {
    this.props.handelDetailDriverSalary(item);
  };

  returnFlatSalary(driverSalaryMode, item) {
    switch (driverSalaryMode) {
      case "1":
        return Math.round(item?.EmployeeInfo?.BasicSalary) ?? 0;
      /*case '3':
        return item.ContractualWage ? item.ContractualWage : 0;*/
      case "4":
        return Math.round(item.FlatSalary) ?? 0;
      default:
        return 0;
    }
  }

  filterOption = (input, option) =>
    (option?.label ?? "").toLowerCase().includes(input.toLowerCase());

  changeVehicle = (v, item) => {
    if (!this.state.isHavePermissionChangeSalaryActions) {
      message.warning(
        "Bạn không có quyền chỉnh sửa chức năng này. Vui lòng liên hệ Admin",
      );
      return;
    }
    if (!v) return;
    const search = this.props.location.search;
    const { monthYear } = qs.parse(search);
    const params = {
      employeeId: item?.Id,
      tractorTrailerId: item?.TractorTrailerInfo?.Id,
      monthYear,
      newTractorTrailerId: v,
    };
    httpClient
      .put("/EmployeeInfo/updateTractorTrailer", null, { params })
      .then(() => {
        this.onSearch(1);
      })
      .catch((err) => {
        message.error("Có lỗi xảy ra vui lòng thử lại sau");
      });
  };

  renderFieldDataSources(reports, onChangeFunc, isExportEx = false) {
    const driverSalaryMode = getModeSettings(
      this.props.dataItems,
      GROUP_SETTING_INFOS.Salary_Method_Type.GroupId,
      GROUP_SETTING_INFOS.Salary_Method_Type.Name,
    );
    const unionFeeMode = getModeSettings(
      this.props.dataItems,
      GROUP_SETTING_INFOS.UnionFee_Method_Type.GroupId,
      GROUP_SETTING_INFOS.UnionFee_Method_Type.Name,
    );

    const calculateDriverSalaryByRoute =
      driverSalaryMode !== CALCULATE_DRIVER_SALARY_METHOD.Normal;
    const calculateDriverSalaryByMinhHai =
      driverSalaryMode === CALCULATE_DRIVER_SALARY_METHOD.MinhHai;
    if (isNull(reports) || isEmptyArray(reports) || !this.props.pagination)
      return [];
    const reportsFilter = reports.filter((item) => {
      return (
        item.AlreadySalary ||
        item.ContractualWage +
        (item.TradeUnionFee +
          item.SocialInsurance +
          item.InventoryMoney +
          item.Security +
          item.Other +
          item.Allowance +
          item?.EmployeeInfo?.BasicSalary) !==
        0
      );
    });

    // không xóa biến không dùng đến ở màn hình này
    const result = reportsFilter.map((item, i) => {
      const disable = item.AlreadySalary || false;
      const paid = Math.round(Number(item.Paid) || 0);
      const salary = Math.round(Number(item.Salary) || 0);
      const socialInsurance = Math.round(Number(item.SocialInsurance) || 0);
      const actualSal = Math.round(Number(item.ActualSal) || 0);
      const performance = Math.round(Number(item.Performance) || 0);
      const bonus = Math.round(Number(item.Bonus) || 0);

      const basicSalary = Math.round(Number(item.BasicSalary) || 0);
      const allowance = Math.round(Number(item.Allowance) || 0);
      const seniority = Math.round(Number(item.Seniority) || 0);
      const workedDay = Math.round(Number(item.WorkedDay) || 0);

      item.BasicSalary = basicSalary;
      item.Allowance = allowance;
      item.Seniority = seniority;
      item.WorkedDay = workedDay;
      item.Bonus = bonus;
      item.Paid = paid;
      item.SocialInsurance = socialInsurance;
      item.Salary = salary;
      item.ActualSal = actualSal;
      item.Performance = performance;

      const chitiemmat = Math.round(salary - paid);
      const trichnop = Math.round((4 / 3) * socialInsurance);
      const tongchiphiluong = Math.round(actualSal + performance + bonus + trichnop - paid);

      return {
        ...item,
        STT:
          i +
          1 +
          this.props.pagination.pageSize * (this.props.pagination.pageNo - 1),
        FullName: item.FullName,
        PlateCarNo: item.PlateCarNo,
        BasicSalary: fommatCurrency(item.BasicSalary),
        Seniority: renderFieldEditContent(
          item,
          i,
          "Seniority",
          onChangeFunc,
          passParamsFuncsTypeNumber,
          TYPE_PRICE,
          stylesField,
          disable,
        ),
        SeniorityText: Number(item.Seniority) || 0,
        Allowance: fommatCurrency(item.Allowance),
        AllowanceText: Number(item.Allowance) || 0,
        WorkedDay: renderFieldEditContent(
          item,
          i,
          "WorkedDay",
          onChangeFunc,
          passParamsFuncsTypeNumber,
          TYPE_NUMBER,
          stylesField,
          disable,
        ),
        WorkedDayText: Number(item.WorkedDay) || 0,
        ActualSal: fommatCurrency(item.ActualSal),
        ShippedNumber: item.ShippedNumber,
        Performance: fommatCurrency(item.Performance),
        Bonus: renderFieldEditContent(
          item,
          i,
          "Bonus",
          onChangeFunc,
          passParamsFuncsTypeNumber,
          TYPE_PRICE,
          stylesField,
          disable,
        ),
        BonusText: Number(item.Bonus) || 0,
        SocialInsurance: fommatCurrency(item.SocialInsurance),
        SocialInsuranceText: Number(item.SocialInsurance) || 0,
        Salary: fommatCurrency(item.Salary),
        Note: renderFieldEditContent(
          item, i, "Note", onChangeFunc, passParamsFuncsTypeText, TYPE_TEXT, stylesField, disable
        ),
        NoteText: item.Note ?? "",
        Paid: renderFieldEditContent(
          item,
          i,
          "Paid",
          onChangeFunc,
          passParamsFuncsTypeNumber,
          TYPE_PRICE,
          stylesField,
          disable,
        ),
        PaidText: paid,
        PayInCash: fommatCurrency(chitiemmat),
        SocialInsuranceFirm: fommatCurrency(trichnop),
        PayrollSum: fommatCurrency(tongchiphiluong),
      };
    });
    return result;
  }

  // Render flat data (plain text, no JSX) specifically for Excel export
  renderFieldDataSourcesForExcel(reports) {
    const driverSalaryMode = getModeSettings(
      this.props.dataItems,
      GROUP_SETTING_INFOS.Salary_Method_Type.GroupId,
      GROUP_SETTING_INFOS.Salary_Method_Type.Name,
    );
    if (isNull(reports) || isEmptyArray(reports) || !this.props.pagination)
      return [];
    const reportsFilter = reports.filter((item) => {
      return (
        item.AlreadySalary ||
        item.ContractualWage +
        (item.TradeUnionFee +
          item.SocialInsurance +
          item.InventoryMoney +
          item.Security +
          item.Other +
          item.Allowance +
          item?.EmployeeInfo?.BasicSalary) !==
        0
      );
    });
    return reportsFilter.map((item, i) => {
      const paid = Math.round(Number(item.Paid) || 0);
      const salary = Math.round(Number(item.Salary) || 0);
      const socialInsurance = Math.round(Number(item.SocialInsurance) || 0);
      const actualSal = Math.round(Number(item.ActualSal) || 0);
      const performance = Math.round(Number(item.Performance) || 0);
      const bonus = Math.round(Number(item.Bonus) || 0);
      const basicSalary = Math.round(Number(item.BasicSalary) || 0);
      const allowance = Math.round(Number(item.Allowance) || 0);
      const seniority = Math.round(Number(item.Seniority) || 0);
      const workedDay = Number(item.WorkedDay) || 0;
      const chitiemmat = Math.round(salary - paid);
      const trichnop = Math.round((4 / 3) * socialInsurance);
      const tongchiphiluong = Math.round(actualSal + performance + bonus + trichnop - paid);
      return {
        STT: i + 1 + (this.props.pagination?.pageSize ?? 0) * ((this.props.pagination?.pageNo ?? 1) - 1),
        FullName: item.FullName ?? "",
        PlateCarNo: item.PlateCarNo ?? "",
        BasicSalary: fommatCurrency(basicSalary),
        SeniorityText: seniority,
        AllowanceText: allowance,
        WorkedDayText: workedDay,
        ActualSal: fommatCurrency(actualSal),
        ShippedNumber: item.ShippedNumber ?? 0,
        Performance: fommatCurrency(performance),
        BonusText: bonus,
        SocialInsuranceText: socialInsurance,
        Salary: fommatCurrency(salary),
        PaidText: paid,
        PayInCash: fommatCurrency(chitiemmat),
        SocialInsuranceFirm: fommatCurrency(trichnop),
        PayrollSum: fommatCurrency(tongchiphiluong),
        NoteText: item.Note ?? "",
      };
    });
  }

  lockInfoSalary = (id, month) => {
    this.props
      .lockSalaryInfo(month, id)
      .then((res) => {
        toast.info("Cập nhật thông tin thành công !", {
          position: toast.POSITION.TOP_CENTER,
          autoClose: TIME_SHOW_ALERT_MESS,
        });
        this.onSearch(1);
        this.handleCloseModalConfirm();
      })
      .catch((err) => {
        toast.error("Cập nhật thông tin thất bại !", {
          position: toast.POSITION.TOP_CENTER,
          autoClose: TIME_SHOW_ALERT_MESS,
        });
      });
  };

  onClickUnLockInfo = (item) => {
    if (!this.state.isHavePermissionChangeSalaryActions) {
      message.warning(
        "Bạn không có quyền chỉnh sửa chức năng này. Vui lòng liên hệ Admin",
      );
      return;
    }
    const search = this.props.location.search;
    const { monthYear } = qs.parse(search);
    httpClient
      .put("/EmployeeInfo/updateAllAlreadySalaryV2", null, {
        params: {
          monthYear,
          driverId: item?.Id,
          status: false,
          carId: item?.TractorTrailerInfo?.Id,
        },
      })
      .then(() => {
        this.onSearch(1);
      })
      .catch((err) => {
        message.error("Có lỗi xảy ra vui lòng thử lại sau");
      });
  };

  renderActions(item) {
    const disabled = item?.AlreadySalary;
    return (
      <React.Fragment>
        {disabled ? (
          <Tooltip title="Mở lại chỉnh sửa lương LX. Áp dụng với nhóm nhân sự phụ trách QL Lương LX">
            <Button
              className="button-action"
              onClick={() => this.onClickUnLockInfo(item)}
            >
              <UnlockOutlined />
            </Button>
          </Tooltip>
        ) : (
          <Tooltip title="Chốt lương LX">
            <Button
              className="button-action"
              onClick={() => this.onClickLockInfo(item)}
              disabled={disabled}
            >
              <LockOutlined />
            </Button>
          </Tooltip>
        )}
      </React.Fragment>
    );
  }

  setValueSearchAndSearch = (data) => {
    const drivers = Array.isArray(data.DriverName)
      ? data.DriverName.map((e) => {
        return e.Id;
      }).join(",")
      : "";
    this.setState({ driver: drivers }, () => {
      this.onSearch(1);
    });
  };

  renderTableData() {
    const { loading, listPerPage, pagination } = this.props;
    const pageNo = pagination && pagination.pageNo ? pagination.pageNo : 1;
    const onChangeFunc = this.onChangeRenderField;
    const dataSources = this.renderFieldDataSources(listPerPage, onChangeFunc);

    const mappedColumns = [
      { DataIndex: "STT", index: "STT", ColumnName: "STT", Name: "STT", label: "STT", Width: 60, Size: 60, fixed: "left", Fixed: true, IsShow: true, bodyClassName: "text-center", headerStyle: { whiteSpace: "nowrap", minWidth: 60 }, bodyStyle: { whiteSpace: "nowrap", minWidth: 60 } },
      { DataIndex: "FullName", index: "FullName", ColumnName: "FullName", Name: "Tên lái xe", label: "Tên lái xe", Width: 200, Size: 200, fixed: "left", Fixed: true, IsShow: true, bodyClassName: "text-left", headerStyle: { whiteSpace: "nowrap", minWidth: 200 }, bodyStyle: { whiteSpace: "nowrap", minWidth: 200 } },
      { DataIndex: "PlateCarNo", index: "PlateCarNo", ColumnName: "PlateCarNo", Name: "Xe", label: "Xe", Width: 120, Size: 120, IsShow: true, bodyClassName: "text-center", headerStyle: { whiteSpace: "nowrap", minWidth: 120 }, bodyStyle: { whiteSpace: "nowrap", minWidth: 120 } },
      { DataIndex: "BasicSalary", index: "BasicSalary", ColumnName: "BasicSalary", Name: "Lương chính", label: "Lương chính", Width: 140, Size: 140, IsShow: true, bodyClassName: "text-right", headerStyle: { whiteSpace: "nowrap", minWidth: 140 }, bodyStyle: { whiteSpace: "nowrap", minWidth: 140 } },
      { DataIndex: "Seniority", index: "Seniority", ColumnName: "Seniority", Name: "Thâm niên", label: "Thâm niên", Width: 140, Size: 140, IsShow: true, bodyClassName: "text-right", headerStyle: { whiteSpace: "nowrap", minWidth: 140 }, bodyStyle: { whiteSpace: "nowrap", minWidth: 140 } },
      { DataIndex: "Allowance", index: "Allowance", ColumnName: "Allowance", Name: "Phụ cấp", label: "Phụ cấp", Width: 140, Size: 140, IsShow: true, bodyClassName: "text-right", headerStyle: { whiteSpace: "nowrap", minWidth: 140 }, bodyStyle: { whiteSpace: "nowrap", minWidth: 140 } },
      { DataIndex: "WorkedDay", index: "WorkedDay", ColumnName: "WorkedDay", Name: "Số ngày công", label: "Số ngày công", Width: 120, Size: 120, IsShow: true, bodyClassName: "text-center", headerStyle: { whiteSpace: "nowrap", minWidth: 120 }, bodyStyle: { whiteSpace: "nowrap", minWidth: 120 } },
      { DataIndex: "ActualSal", index: "ActualSal", ColumnName: "ActualSal", Name: "Lương thực tế", label: "Lương thực tế", Width: 140, Size: 140, IsShow: true, bodyClassName: "text-right", headerStyle: { whiteSpace: "nowrap", minWidth: 140 }, bodyStyle: { whiteSpace: "nowrap", minWidth: 140 } },
      { DataIndex: "ShippedNumber", index: "ShippedNumber", ColumnName: "ShippedNumber", Name: "Số chuyến", label: "Số chuyến", Width: 100, Size: 100, IsShow: true, bodyClassName: "text-center", headerStyle: { whiteSpace: "nowrap", minWidth: 100 }, bodyStyle: { whiteSpace: "nowrap", minWidth: 100 } },
      { DataIndex: "Performance", index: "Performance", ColumnName: "Performance", Name: "Lương sản lượng", label: "Lương sản lượng", Width: 150, Size: 150, IsShow: true, bodyClassName: "text-right", headerStyle: { whiteSpace: "nowrap", minWidth: 150 }, bodyStyle: { whiteSpace: "nowrap", minWidth: 150 } },
      { DataIndex: "Bonus", index: "Bonus", ColumnName: "Bonus", Name: "Thưởng", label: "Thưởng", Width: 140, Size: 140, IsShow: true, bodyClassName: "text-right", headerStyle: { whiteSpace: "nowrap", minWidth: 140 }, bodyStyle: { whiteSpace: "nowrap", minWidth: 140 } },
      { DataIndex: "SocialInsurance", index: "SocialInsurance", ColumnName: "SocialInsurance", Name: "BHXH", label: "BHXH", Width: 130, Size: 130, IsShow: true, bodyClassName: "text-right", headerStyle: { whiteSpace: "nowrap", minWidth: 130 }, bodyStyle: { whiteSpace: "nowrap", minWidth: 130 } },
      { DataIndex: "Salary", index: "Salary", ColumnName: "Salary", Name: "Lương thực lĩnh", label: "Lương thực lĩnh", Width: 150, Size: 150, IsShow: true, bodyClassName: "text-right", headerStyle: { whiteSpace: "nowrap", minWidth: 150 }, bodyStyle: { whiteSpace: "nowrap", minWidth: 150 } },
      { DataIndex: "Paid", index: "Paid", ColumnName: "Paid", Name: "Đã thanh toán", label: "Đã thanh toán", Width: 140, Size: 140, IsShow: true, bodyClassName: "text-right", headerStyle: { whiteSpace: "nowrap", minWidth: 140 }, bodyStyle: { whiteSpace: "nowrap", minWidth: 140 } },
      { DataIndex: "PayInCash", index: "PayInCash", ColumnName: "PayInCash", Name: "Chi tiền mặt", label: "Chi tiền mặt", Width: 140, Size: 140, IsShow: true, bodyClassName: "text-right", headerStyle: { whiteSpace: "nowrap", minWidth: 140 }, bodyStyle: { whiteSpace: "nowrap", minWidth: 140 } },
      { DataIndex: "SocialInsuranceFirm", index: "SocialInsuranceFirm", ColumnName: "SocialInsuranceFirm", Name: "Trích nộp vào chi DN", label: "Trích nộp vào chi DN", Width: 180, Size: 180, IsShow: true, bodyClassName: "text-right", headerStyle: { whiteSpace: "nowrap", minWidth: 180 }, bodyStyle: { whiteSpace: "nowrap", minWidth: 180 } },
      { DataIndex: "PayrollSum", index: "PayrollSum", ColumnName: "PayrollSum", Name: "Tổng chi phí lương", label: "Tổng chi phí lương", Width: 170, Size: 170, IsShow: true, bodyClassName: "text-right", headerStyle: { whiteSpace: "nowrap", minWidth: 170 }, bodyStyle: { whiteSpace: "nowrap", minWidth: 170 } },
      { DataIndex: "Note", index: "Note", ColumnName: "Note", Name: "Ghi chú", label: "Ghi chú", Width: 200, Size: 200, IsShow: true, bodyClassName: "text-left", headerStyle: { whiteSpace: "nowrap", minWidth: 200 }, bodyStyle: { whiteSpace: "nowrap", minWidth: 200 } }
    ];

    return (
      <React.Fragment>
        <CustomizeTable
          bordered
          responsive
          ref={this.table}
          id={`${this.state.screenName}TableData`}
          pageSize={10}
          column={mappedColumns}
          dataSource={dataSources}
          keepPositionWhenChangeData
          className={`${styleWithScrollTable("max-content-carmanage")} custom-table-v2`}
          loading={loading}
          pagination={{
            customizable: true,
          }}
          allowSelection={true}
          summaryBy={{
            aggregations: [
              ...getMathByFomule(mappedColumns),
              {
                func: "sum",
                index: "SocialInsurance",
                getValue: getItem,
                maskIndex: "SocialInsuranceText",
              },
              {
                func: "sum",
                index: "Bonus",
                getValue: getItem,
                maskIndex: "BonusText",
              },
              {
                func: "sum",
                index: "Paid",
                getValue: getItem,
                maskIndex: "PaidText",
              },
            ],
            label: "Tổng",
          }}

          striped
          columnsFixed={2}
        />
      </React.Fragment>
    );
  }

  handleOpenModal() {
    this.setState({
      isShowModal: !this.state.isShowModal,
    });
  }

  handleCloseModal() {
    this.setState({
      isShowModal: false,
    });
  }

  onClickDriverCode(item, index, advanceOnConsignments) {
    const indexDriverPlan = document.getElementById(
      `index-driverplan-${index}`,
    ).value;
    const mapType = advanceOnConsignments.mapType;
    if (mapType === "transport-fee") {
      return;
    }
    this.setState({
      modalData: item[indexDriverPlan],
      isShowModal: true,
    });
  }

  render() {
    return (
      <div>
        <Row>
          <Col>
            <Card className={styleWithCard()}>
              {this.renderSetupDialog()}
              {this.renderModalConfirm()}
              {this.renderModalLockCheckin()}
              {this.renderModalConfig()}

              <CardHeader>{this.renderCardHeader()}</CardHeader>

              <CardBody>
                {this.renderHeaderTable()}
                {this.renderTableData()}
                {this.renderPagination()}
              </CardBody>
            </Card>
          </Col>
        </Row>
      </div>
    );
  }
}

function mapStateToProps(state) {
  // console.log(
  //   '🚀 ~ file: index.js:998 ~ mapStateToProps ~ state.settingInfoStore.loading || state.setupDialogStore.loading || state.driverSalaryStore.loading:',
  //   state.settingInfoStore.loading,
  //   state.setupDialogStore.loading,
  //   state.driverSalaryStore.loading
  // );

  return {
    loading:
      state.settingInfoStore.loadingFetchAll ||
      state.setupDialogStore.loading ||
      state.driverSalaryStore.loading,
    columns: state.setupDialogStore.displayColumns,
    dataItems: state.settingInfoStore.dataItems,
    listPerPage: state.driverSalaryStore.salaryInfos,
    pagination: state.driverSalaryStore.pagination,
    columnInfos: state.setupDialogStore.displayColumnInfos,
    alertMessage: state.driverSalaryStore.alertMessage,
    isDisableBtnSave: state.driverSalaryStore.isDisableBtnSave,
    isDisplayBtnSave: state.driverSalaryStore.isDisplayBtnSave,
    allSettingInfos: state.settingInfoStore.dataSettings,
    displayColumnInfos: state.setupDialogStore.displayColumnInfos,
    drivers: normalizeToOptions(
      state.employeesReducer.listAll,
      composeDriverName,
    ),
  };
}

const mapDispatchToProps = (dispatch) => {
  return {
    fetchSetupDialogColumns: (screenName) =>
      dispatch(fetchSetupDialogColumns(screenName)),
    getSettingInfoByGroupId: (groupId) =>
      dispatch(getSettingInfoByGroupId(groupId)),
    getDriverSalaryInfo: (pageNo, pageSize, monthYear, driverId) =>
      dispatch(getDriverSalaryInfo(pageNo, pageSize, monthYear, driverId)),
    getDriverSalaryInfoAll: (params) =>
      dispatch(getDriverSalaryInfoAll(params)),
    updateDriverSalaryInfo: (params) =>
      dispatch(updateDriverSalaryInfo(params)),
    handelChangeValueInputDriverSalary: (payload) =>
      dispatch(handelChangeValueInputDriverSalary(payload)),
    lockSalaryInfo: (mont, id) => dispatch(lockSalaryInfo(mont, id)),
    getAllSettingInfo: () => {
      dispatch(getAllSettingInfo());
    },
    getEmployeesByPosition: (id) => dispatch(getEmployeesByPosition(id)),
    exportExcel: (data) => dispatch(exportExcel(data)),
    handelDetailDriverSalary: (payload) =>
      dispatch(handelDetailDriverSalary(payload)),
  };
};
export default connect(mapStateToProps, mapDispatchToProps)(DriverIncome);
const functionGetValueInput = (value) => {
  return value?.props?.children[0]?.props?.value;
};
