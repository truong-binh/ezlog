import React from "react";
import { connect } from "react-redux";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  Col,
  Input,
  InputGroup,
  InputGroupAddon,
  InputGroupText,
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  Row,
} from "reactstrap";
import { updateShowAlert, exportExcel, getDetailUser } from "actions";
import {
  actionDuePaymentDate,
  actionSearch,
  actionSearchAll,
  actionUpdateData,
  actionUpdateDateStrip,
  actionUpdateStatusSettlement,
  getListDataPerpage,
  getListDataPerpageAll,
  updateTruckingPriceByConsignment,
  updatePrintBill,
} from "actions/accounting/settlementFollowCustomer";
import { getSettingInfoByGroupId } from "actions/settingInfo";
import { fetchSetupDialogColumns } from "actions/setupDialogAction";
import Axios from "axios";
import { GetAllDataDowload } from "commons/GetAllDataDowload";
import { formatNumberToReadableString } from "commons/MathUtils";
import { getValue } from "commons/SelectUtils";
import {
  formmatDateToDDMMYYYYY,
  removeSpecialCharacterUrl,
  retrieveFormValues,
} from "commons/utils";
import { fommatCurrency } from "commons/ValidateEditable";
import {
  ACCOUNTANT,
  EMPTY_PAGING_RESULT_MSG,
  EMPTY_SEARCH_RESULT_MSG,
  INTERRUPT_API,
  SCREEN_NAME,
  TIME_SHOW_ALERT_MESS,
} from "const/common";
import {
  renderColorBtnActionsTable,
  styleWithScrollTable,
} from "const/styleConstant";
import HeaderCardTitleAndZoom from "containers/HeaderCardTitleAndZoom";
import moment from "moment";
import Search from "Pages/OrderManagementInput/form/search";
import { QUOTATION_LIST_NOTIFICATION_TOAST } from "Pages/Repair/PurchasingAndQuotation/components";
import CustomAlert from "views/CustomAlert";
import { toastError } from "views/renderToast";
import SetupDialog from "views/SetupDialog";
import { CustomBtn } from "views/UtitButton/CustomBtn";
import { ViewPort } from "views/ViewPort.js";

import MyForm from "./form/form";
import FormDateStrip from "./form/formDateStrip";
import MyFormPaymentTerm from "./form/formPaymentTerm";
import MyFormSubPayment from "./form/formSubPayment";

import { SettingOutlined } from '@ant-design/icons';
import "./style.css";
import { Tooltip } from "antd";
import CustomizePaginationNew from 'views/CustomizePaginationNew';

const CustomizeTable = React.lazy(
  () => import("../../../views/CustomizeTable/CustomizeTable"),
);

const TITLE_EDIT_FORM = "Cập nhật quyết toán";
const PAGE_SIZE = 100;

class SettlementFollowCustomer extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      renderAlert: false,
      listPerPage: [],
      searchValue: "",
      isShowModal: false,
      modalStatus: "create",
      modalData: [],
      isShowModalConfirm: false,
      isOpenModalDateStrip: false,
      isDisableButton: true,
      isCheckSettlement: false,
      deleteItem: "",
      isShowSetupModal: false,
      modalDataSubPayment: {
        Status: 2,
      },
      isShowModaSubPayment: false,
      isShowModalPaymentTerm: false,
      statusClose: false,
      paymentTerm: [],
      month: moment().format("YYYY-MM"),
      TruckingPriceByConsignmentHtml: "0",
      isFocusTruckingPriceByConsignmentHtml: false,
      aggregations: [
        "SettlementAmount",
        "PaymentReceived",
        "castInReturn",
        "CustomerSettlementCustomClearance",
        "CustomerSettlementPaymentOnBeHalf",
        "CustomerSettlementTruckingPayment",
        "CustomerSettlementTruckingFee",
        "CustomerSettlementIncurredFee",
        "CustomerSettlementCustomClearanceVAT",
        "CustomerSettlementPayment",
        "CustomerSettlementTruckingFeeVAT",
        "FeesProportion",
        "ServicesProportion",
        "RevenueByVAT",
        "TruckingMoneyByConsignment",
      ],
      excelPayload: null,
    };
    this.table = React.createRef();
    this.cancelToken = React.createRef();
  }

  componentDidMount() {
    const userId = localStorage.getItem("userId");
    this.props
      .fetchSetupDialogColumns(`${SCREEN_NAME.SETTLEMENT_FOLLOW_CUSTOMNER.key}`)
      .then((res) => {
        // this.props.getListDataPerpage(1, parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE));
        this.props.getSettingInfoByGroupId(2);
        this.onSearchData();
      });
    this.props.getDetailUser(userId);
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    if (this.props.listPerPage !== nextProps.listPerPage) {
      this.setState({ listPerPage: nextProps.listPerPage });
      if (this.props.isCloseModal) {
        this.handleCloseModal();
      }
    }
    if (this.props.isShowMessage !== nextProps.isShowMessage) {
      //   this.props.getListDataPerpage(1, parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE));
      // this.onSearchData();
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

  changePageData = (pageNo, pageSize) => {
    this.onSearchData(pageNo, this.state.searchParams, this.props.searchFormData, pageSize);
    // if (this.props.isSearch) {
    //   this.props.actionSearch(this.state.searchValue, pageNo, parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE));
    // } else {
    //   this.props.getListDataPerpage(pageNo, parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE));
    // }
  };

  //search data
  changeValueSearch = (event) => {
    this.setState({ searchValue: event.target.value });
  };
  getSearchPayLoad = (
    searchParams = this.state.searchParams,
    searchFormData = this.props.searchFormData,
  ) => {
    const {
      DateRange: { startDate, endDate },
    } = searchFormData;
    const searchPayload = {
      fromDate: startDate ? startDate.format("YYYY-MM-DD") : "",
      toDate: endDate ? endDate.format("YYYY-MM-DD") : "",
      ...searchParams,
    };
    this.setState({ excelPayload: searchPayload });
    return searchPayload;
  };
  onSearchData = (
    page = 1,
    searchParams = this.state.searchParams,
    searchFormData = this.props.searchFormData,
    pageSize = 50,
  ) => {
    // let { searchValue, month } = this.state;
    //ngắt api cũ khi gọi một api tương tự
    if (this.cancelToken.current) {
      this.cancelToken.current.cancel(INTERRUPT_API);
    }
    this.cancelToken.current = Axios.CancelToken.source();
    //
    const params = this.getSearchPayLoad(searchParams, searchFormData);
    if (params) {
      this.props
        .actionSearch(params, page, pageSize, this.cancelToken.current)
        .then((res) => {
          console.log(res);
        })
        .catch((err) => {
          console.log(err);
        });
    } else {
      this.props.getListDataPerpage(page, pageSize ?? PAGE_SIZE);
    }
  };

  handelOnPress = (event) => {
    if (event.keyCode === 13) {
      this.onSearchData();
    } else {
      return;
    }
  };

  onClickUpdate(item) {
    this.setState({
      modalData: item,
      isShowModal: true,
    });
  }

  handleOpenModal(modalData) {
    this.setState({
      isShowModal: !this.state.isShowModal,
      modalData: modalData,
    });
  }

  handleCloseModal() {
    this.setState({
      isShowModal: false,
    });
  }

  onHandleSubmit(payload) {
    const { modalData } = this.state;
    const payAdd = payload.payAdd;
    const paymentReceived = payload.PaymentReceived;

    let valuePaymentReceived =
      paymentReceived !== undefined && paymentReceived !== null
        ? paymentReceived.replaceAll(/,/g, "")
        : 0;
    let valueAdd =
      payAdd !== undefined && payAdd !== null ? payAdd.replaceAll(/,/g, "") : 0;

    let ConsignmentClose =
      payload.ConsignmentClose !== undefined ? payload.ConsignmentClose : false;
    if (payAdd !== undefined) {
      const bodyData = {
        ConsignmentId: modalData.ConsignmentId,
        PaymentReceived: parseInt(valueAdd) + parseInt(valuePaymentReceived),
        ConsignmentClose: ConsignmentClose,
      };
      this.props.actionUpdateData(bodyData).then(() => this.onSearchData());
    } else {
      const bodyData = {
        ConsignmentId: modalData.ConsignmentId,
        PaymentReceived: parseInt(valuePaymentReceived),
        ConsignmentClose: ConsignmentClose,
      };
      this.props.actionUpdateData(bodyData).then(() => this.onSearchData());
    }
  }

  onConfirm = () => {
    const dataChangeStatus = {
      ConsignmentId: this.state?.deleteItem
        ? this.state.deleteItem.ConsignmentId
        : "",
      ConsignmentClose: this.state.statusClose,
    };
    this.props.updateStatusSettlement(dataChangeStatus).then((res) => {
      this.onSearchData();
    });
    this.handleCloseModalConfirm();
    this.setState({
      isShowModaSubPayment: false,
    });
  };

  handleOpenModalConfirm(item) {
    const dataChangeStatus = {
      ConsignmentId: this.state?.deleteItem
        ? this.state.deleteItem.ConsignmentId
        : "",
      ConsignmentClose: Number(item?.statusId) === 3 ? true : false,
    };
    this.props.updateStatusSettlement(dataChangeStatus).then((res) => {
      this.onSearchData();
    });
    this.setState({
      isShowModaSubPayment: false,
    });

    // if (Number(item?.statusId) === 3) {
    //   this.setState({
    //     isShowModalConfirm: !this.state.isShowModalConfirm,
    //     statusClose: true
    //   });
    // } else {
    //   this.onConfirm();
    // }
  }

  handleOpenSettlementChange(item) {
    this.setState({
      isShowModaSubPayment: !this.state.isShowModaSubPayment,
      deleteItem: item,
      modalDataSubPayment: item,
    });
  }

  handleOpenModalSubPayment = () => {
    this.setState({
      isShowModaSubPayment: !this.state.isShowModaSubPayment,
    });
  };

  handleCloseModalSubPayment() {
    this.setState({
      isShowModaSubPayment: false,
    });
  }

  handleCloseModalConfirm() {
    this.setState({
      isShowModalConfirm: false,
    });
  }

  handleOnMonthChange = (event) => {
    // console.log('month', event);
    const month = event.target.value;
    this.setState({ month: moment(month).format("YYYY-MM") });
  };

  // setup
  onClickSetup = () => {
    this.setState({
      isShowSetupModal: true,
    });
  };

  handleCloseSetupModal = () => {
    this.setState({
      isShowSetupModal: false,
    });
  };

  // exportExcel() {
  //   downloadExcel(
  //     `${SCREEN_NAME.SETTLEMENT_FOLLOW_CUSTOMNER.key}TableData`,
  //     `${SCREEN_NAME.SETTLEMENT_FOLLOW_CUSTOMNER.value}.xlsx`,
  //     'Data',
  //     this.props.displayColumnInfos,
  //     'Quyết toán khách hàng',
  //     this.props.dataItems
  //   );
  // }

  exportExcel = () => {
    const payload = this.state.excelPayload;
    this.setState({ disableExcel: true });
    const Page = 1;
    const PageSize = 500;
    const params = { ...payload, Page, PageSize };
    const resultsAll = GetAllDataDowload(
      params,
      params ? this.props?.actionSearchAll : this.props?.getListDataPerpageAll,
    ).then((res) => {
      this.props
        .exportExcel({
          data: this.mapData(res),
          displayColumnInfos: this.props.displayColumns,
          sheetName: `${SCREEN_NAME.NOTIFICATIONMENT.value}`,
          title: `${SCREEN_NAME.NOTIFICATIONMENT.value}`,
          companyInfo: this.props.dataItems,
          formulas: this.state.aggregations.reduce(
            (a, v) => ({ ...a, [v]: "sum" }),
            {},
          ),
          formatRow: this.formatRow(),
        })
        .then(() => {
          this.setState({ disableExcel: false });
        });
    });
  };

  checkSettlementAmount = (item) => {
    let PaymentReceived = item.PaymentReceived ? item.PaymentReceived : 0;
    let SettlementAmount = item.SettlementAmount ? item.SettlementAmount : 0;
    return PaymentReceived >= SettlementAmount ? true : false;
  };

  renderExportFile() {
    return (
      <div>
        <Row>
          <Col md="6" xs="6">
            <HeaderCardTitleAndZoom title="Quyết toán khách hàng" />
          </Col>
          <Col md="6" xs="6">
            <div className="d-flex" style={{ float: "right" }}>
              <CustomBtn
                onHandleClick={() => {
                  this.exportExcel();
                }}
              />
              <Tooltip title="Cài đặt">
                <Button
                  className="second-btn"
                  onClick={this.onClickSetup}
                >
                  <SettingOutlined/>
                </Button>
              </Tooltip>
            </div>
          </Col>
        </Row>
      </div>
    );
  }

  renderSetupDialog() {
    return (
      <div>
        <SetupDialog
          isShowModal={this.state.isShowSetupModal}
          screenName={SCREEN_NAME.SETTLEMENT_FOLLOW_CUSTOMNER.key}
          handleCloseModal={() => this.handleCloseSetupModal()}
        />
      </div>
    );
  }

  renderSearchAddForm() {
    return (
      <Row>
        <Col md="4" xs="12" lg="4">
          <InputGroup>
            <InputGroupAddon addonType="prepend">
              <InputGroupText>
                <i className="fa fa-calendar"></i>
              </InputGroupText>
            </InputGroupAddon>
            <Input
              type="month"
              value={this.state.month}
              max={moment().format("YYYY-MM")}
              onChange={(value) => this.handleOnMonthChange(value)}
            />
          </InputGroup>
        </Col>
        <Col>
          <InputGroup>
            <Input
              type="text"
              id="input1-group2"
              name="input1-group2"
              placeholder="Nhập mã khách hàng, tên khách hàng, số vận đơn"
              onChange={(e) => this.changeValueSearch(e)}
              onKeyDown={(e) => this.handelOnPress(e)}
            />
            <InputGroupAddon addonType="prepend" className="ml-2">
              <Button type="button" color="primary" onClick={this.onSearchData}>
                <i className="fa fa-search" /> Tìm kiếm
              </Button>
            </InputGroupAddon>
          </InputGroup>
        </Col>
      </Row>
    );
  }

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

  renderModalConfirm() {
    return (
      <Modal
        backdrop="static"
        isOpen={this.state.isShowModalConfirm}
        toggle={() => this.handleOpenModalConfirm()}
      >
        <ModalHeader toggle={() => this.handleOpenModalConfirm()}>
          Xác nhận đóng quyết toán
        </ModalHeader>
        <ModalBody>Bạn sẽ không thể mở lại quyết toán sau khi đóng!</ModalBody>
        <ModalFooter>
          <Button color="success" onClick={() => this.onConfirm()}>
            Xác nhận
          </Button>{" "}
          <Button color="secondary" onClick={() => this.handleCloseModalConfirm()}>
            Đóng
          </Button>
        </ModalFooter>
      </Modal>
    );
  }

  renderFormUpdateSubPaymentStatus() {
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row className="mt-1">
            <Col sm={12} md={12} lg={12} xl={8}></Col>
            <Col sm={12} md={12} lg={12} xl={4}>
              <Modal
                backdrop="static"
                isOpen={this.state.isShowModaSubPayment}
                toggle={() => this.handleOpenModalSubPayment()}
                className={"modal-primary modal-lg " + this.props.className}
              >
                <ModalHeader toggle={() => this.handleOpenModalSubPayment()}>
                  Cập nhật trạng thái quyết toán
                </ModalHeader>
                <ModalBody>
                  <MyFormSubPayment
                    defaultValue={this.state.modalDataSubPayment}
                    handleCloseModal={() => this.handleCloseModalSubPayment()}
                    onHandleSubmitSubPayment={(payload) =>
                      this.handleOpenModalConfirm(payload)
                    }
                  />
                </ModalBody>
              </Modal>
            </Col>
          </Row>
        </Col>
      </Row>
    );
  }

  renderHeaderTable() {
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row className="mt-1">
            <Col sm={12} md={12} lg={12} xl={8}></Col>
            <Col sm={12} md={12} lg={12} xl={4}>
              <Modal
                backdrop="static"
                isOpen={this.state.isShowModal}
                toggle={() => this.handleOpenModal()}
                className={"modal-primary modal-lg " + this.props.className}
              >
                <ModalHeader toggle={() => this.handleOpenModal("create")}>
                  {TITLE_EDIT_FORM}
                </ModalHeader>
                <ModalBody>
                  <MyForm
                    modalStatus={this.state.modalStatus}
                    defaultValue={this.state.modalData}
                    handleCloseModal={() => this.handleCloseModal()}
                    onHandleSubmit={(payload) => this.onHandleSubmit(payload)}
                  />
                </ModalBody>
              </Modal>
            </Col>
          </Row>
        </Col>
      </Row>
    );
  }

  handleOpenModalPaymentTerm() {
    this.setState({
      isShowModalPaymentTerm: !this.state.isShowModalPaymentTerm,
    });
  }
  onSubmitPaymentTerm = async (e) => {
    const { paymentTerm } = this.state;
    const consignmentIds = paymentTerm
      .map((item) => item.ConsignmentId)
      .join(",");
    const payload = {
      ConsignmentId: consignmentIds,
      ...e,
    };
    const data = {};
    let formData = new FormData();
    Object.keys(payload).forEach((field) => {
      if (field !== "Files" && payload[field] !== null) {
        data[field] = payload[field];
        formData.append(field, payload[field]);
      }
    });
    this.props
      .actionDuePaymentDate(formData)
      .then((res) => {
        this.onSearchData();
        this.handleOpenModalPaymentTerm();
      })
      .catch((err) => {
        this.toastError("Cập nhật dữ liệu thất bại");
      });
  };
  toastError = (msg = this.props.alertMessage) => {
    toastError(this, msg, QUOTATION_LIST_NOTIFICATION_TOAST);
  };

  renderFormPaymentTerm() {
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row className="mt-1">
            <Col sm={12} md={12} lg={12} xl={8}></Col>
            <Col sm={12} md={12} lg={12} xl={4}>
              <Modal
                backdrop="static"
                isOpen={this.state.isShowModalPaymentTerm}
                toggle={() => this.handleOpenModalPaymentTerm()}
                className={"modal-primary modal-lg " + this.props.className}
              >
                <ModalHeader toggle={() => this.handleOpenModalPaymentTerm()}>
                  Hạn thanh toán
                </ModalHeader>
                <ModalBody>
                  <MyFormPaymentTerm
                    handleCloseModal={() => this.handleOpenModalPaymentTerm()}
                    onSubmitPaymentTerm={(e) => this.onSubmitPaymentTerm(e)}
                    paymentTerm={this.state.paymentTerm}
                  />
                </ModalBody>
              </Modal>
            </Col>
          </Row>
        </Col>
      </Row>
    );
  }

  handleSubmitDateStrip(value) {
    const ConsignmentIds = this.state.paymentTerm
      .map((item) => item.ConsignmentId)
      .join(",");
    const payload = {
      StartDate: value.startDate,
      EndDate: value.endDate,
      DebitMonth: moment(value.DebitMonth).format("YYYY-MM-DD"),
      ConsignmentIds: ConsignmentIds,
    };
    this.props
      .actionUpdateDateStrip(payload)
      .then((res) => {
        this.onSearchData();
        this.handleCloseModalDateStrip();
        toast.info("Cập nhật thành công");
      })
      .catch((err) => {
        toast.error("Cập nhật thất bại");
      });
  }

  handleOpenModalDateStrip() {
    this.setState({
      isOpenModalDateStrip: true,
    });
  }

  handleCloseModalDateStrip() {
    this.setState({
      isOpenModalDateStrip: false,
    });
  }

  renderFormDateStrip() {
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row className="mt-1">
            <Col sm={12} md={12} lg={12} xl={8}></Col>
            <Col sm={12} md={12} lg={12} xl={4}>
              <Modal
                backdrop="static"
                isOpen={this.state.isOpenModalDateStrip}
                toggle={() => this.handleCloseModalDateStrip()}
                className={"modal-primary modal-lg " + this.props.className}
              >
                <ModalHeader toggle={() => this.handleCloseModalDateStrip()}>
                  Chốt debit
                </ModalHeader>
                <ModalBody>
                  <FormDateStrip
                    handleCloseModal={() => this.handleCloseModalDateStrip()}
                    handleSubmitModal={(value) => {
                      this.handleSubmitDateStrip(value);
                    }}
                    paymentTerm={this.state.paymentTerm}
                  />
                </ModalBody>
              </Modal>
            </Col>
          </Row>
        </Col>
      </Row>
    );
  }

  handleSubmitTruckingPriceByConsignment(e, item) {
    const value = e.target.value ?? 0;
    console.log(value);
    this.props
      .updateTruckingPriceByConsignment(item.ConsignmentId, value)
      .then((res) => {
        this.onSearchData();
      });
  }

  handleUpdatePrintBill = (consignmentId, currentValue) => {
    const newValue = !currentValue;
    this.props.updatePrintBill(consignmentId, newValue).then(() => {
      this.onSearchData();
    });
  };

  setSearchParamsAndSearch = (searchParams) => {
    const { StatusName, ...restParams } = searchParams;

    this.setState({
      searchParams: { ...restParams, status: getValue(StatusName) },
    });
    const page = 1;
    this.onSearchData(page, { ...restParams, status: getValue(StatusName) });
  };

  onClickCheckbox = (data) => {
    this.setState({ paymentTerm: data });
  };

  mapData = (data, pagination) => {
    const enableStatus = this.props.usersSysGroups
      .map((item) => item.Id)
      .includes(ACCOUNTANT);
    const newData = data?.map((item, i) => {
      const VAT = item.Vat ?? 0;
      const CustomerSettlementCustomClearance =
        item.CustomerSettlementCustomClearance ?? 0;
      const CustomerSettlementTruckingFee =
        item.CustomerSettlementTruckingFee ?? 0;
      const CustomerSettlementTruckingPayment =
        item.CustomerSettlementTruckingPayment ?? 0;
      const CustomerSettlementPaymentOnBeHalf =
        item.CustomerSettlementPaymentOnBeHalf ?? 0;
      const CustomerSettlementIncurredFee =
        item.CustomerSettlementIncurredFee ?? 0;

      const CustomerSettlementCustomClearanceVAT =
        CustomerSettlementCustomClearance * (1 + VAT / 100);
      const CustomerSettlementTruckingFeeVAT =
        (CustomerSettlementTruckingFee + CustomerSettlementIncurredFee) *
        (1 + VAT / 100);
      const CustomerSettlementPayment =
        CustomerSettlementTruckingPayment + CustomerSettlementPaymentOnBeHalf;

      const FeesProportion =
        (100 *
          (CustomerSettlementTruckingFee + CustomerSettlementIncurredFee)) /
        (this.props.summary.SummaryCustomerSettlementTruckingFee +
          this.props.summary.SummaryCustomerSettlementIncurredFee);
      const RevenueByVAT =
        CustomerSettlementTruckingFeeVAT +
        CustomerSettlementCustomClearanceVAT +
        CustomerSettlementPayment;
      const ServicesProportion =
        (100 * CustomerSettlementCustomClearance) /
        this.props.summary.SummaryCustomerSettlementCustomClearance;
      const TruckingAmountByConsignment =
        item.TruckingTypeId === 2 ? item.ContQuantity : item.TotalWeight;

      const StartDate = item.StartDate
        ? formmatDateToDDMMYYYYY(item.StartDate)
        : "";
      const EndDate = item.EndDate ? formmatDateToDDMMYYYYY(item.EndDate) : "";
      const DebitMonth = item.DebitMonth
        ? moment(item.DebitMonth).format("MM-YYYY")
        : null;

      return {
        ...item,
        StartDate,
        EndDate,
        DebitMonth: DebitMonth
          ? `${DebitMonth} (${StartDate} - ${EndDate})`
          : "",
        DebitMonthText: item.DebitMonth,
        StartDateText: item.StartDate,
        EndDateText: item.EndDate,
        no:
          i +
          1 +
          (pagination
            ? this.props.pagination.pageSize *
              (this.props.pagination.pageNo - 1)
            : 0),
        PaymentReceived: (
          <React.Fragment>
            {!item.ConsignmentClose ? (
              <a
                className="link-pay"
                href="# "
                onClick={() => this.onClickUpdate(item)}
              >
                {fommatCurrency(item.PaymentReceived)}
              </a>
            ) : (
              <span>{fommatCurrency(item.PaymentReceived)}</span>
            )}
          </React.Fragment>
        ),
        SettlementAmount: (
          <React.Fragment>
            <Link
              className="link"
              to={`/accounting/settlement-customer/${item.ConsignmentId}/${removeSpecialCharacterUrl(
                item.ConsignmentCode,
              )}`}
            >
              {fommatCurrency(item.SettlementAmount)}
            </Link>
          </React.Fragment>
        ),
        StatusName: (
          <React.Fragment>
            <Button
              color={renderColorBtnActionsTable(!item.ConsignmentClose)}
              // disabled={!this.checkSettlementAmount(item) || item.ConsignmentClose ? true : false}
              disabled={!enableStatus}
              onClick={(event) => this.handleOpenSettlementChange(item)}
            >
              {item.ConsignmentClose ? "Đóng" : "Mở"}
            </Button>
          </React.Fragment>
        ),
        castInReturn: fommatCurrency(
          parseInt(item.SettlementAmount !== null ? item.SettlementAmount : 0) -
            parseInt(item.PaymentReceived !== null ? item.PaymentReceived : 0),
        ),
        ContractDate:
          item.ContractDate !== null
            ? formmatDateToDDMMYYYYY(item.ContractDate)
            : "",
        CustomerSettlementCustomClearance: formatNumberToReadableString(
          Math.round(CustomerSettlementCustomClearance),
        ),
        CustomerSettlementPaymentOnBeHalf: formatNumberToReadableString(
          Math.round(CustomerSettlementPaymentOnBeHalf),
        ),
        CustomerSettlementTruckingPayment: formatNumberToReadableString(
          Math.round(CustomerSettlementTruckingPayment),
        ),
        CustomerSettlementTruckingFee: formatNumberToReadableString(
          Math.round(CustomerSettlementTruckingFee),
        ),
        CustomerSettlementIncurredFee: formatNumberToReadableString(
          Math.round(CustomerSettlementIncurredFee),
        ),
        VAT: VAT,
        CustomerSettlementCustomClearanceVAT: formatNumberToReadableString(
          Math.round(CustomerSettlementCustomClearanceVAT),
        ),
        CustomerSettlementTruckingFeeVAT: formatNumberToReadableString(
          Math.round(CustomerSettlementTruckingFeeVAT),
        ),
        CustomerSettlementPayment: formatNumberToReadableString(
          Math.round(CustomerSettlementPayment),
        ),
        RevenueByVAT: formatNumberToReadableString(Math.round(RevenueByVAT)),
        PaymentExpirationDate: item.DuePaymentDate
          ? formmatDateToDDMMYYYYY(item.DuePaymentDate)
          : "",
        FeesProportion: formatNumberToReadableString(
          Math.round(FeesProportion * 10) / 10,
        ),
        ServicesProportion: formatNumberToReadableString(
          isFinite(ServicesProportion)
            ? Math.round(ServicesProportion * 10) / 10
            : 0,
        ),
        TruckingAmountByConsignment: TruckingAmountByConsignment ?? 0,
        TruckingPriceByConsignment: (
          <>
            <Input
              type="number"
              defaultValue={item.TruckingPriceByConsignment}
              onBlur={(e) =>
                this.handleSubmitTruckingPriceByConsignment(e, item)
              }
            ></Input>
            <span style={{ display: "none" }}>
              {item.TruckingPriceByConsignment}
            </span>
          </>
        ),
        TruckingMoneyByConsignment:
          (TruckingAmountByConsignment ?? 0) *
          (item.TruckingPriceByConsignment ?? 0),
        PrintBill: (
          <div style={{ textAlign: "center" }}>
            <Input
              type="checkbox"
              checked={!!item.PrintBill}
              onChange={() =>
                this.handleUpdatePrintBill(item.ConsignmentId, item.PrintBill)
              }
              style={{ cursor: "pointer", width: 18, height: 18 }}
            />
          </div>
        ),
      };
    });
    return newData;
  };
  formatRow = () => [
    {
      condition: (item) =>
        item.PaymentExpirationDate &&
        moment(item.PaymentExpirationDate, "DD-MM-yyyy").diff(
          moment(),
          "days",
        ) < 0,
      style: {
        backgroundColor: "#ffeda3",
      },
    },
    {
      condition: (item) => item.ConsignmentClose,
      style: {
        backgroundColor: "#e6ffb3",
      },
    },
  ];
  renderTableData() {
    const { loading, summary } = this.props;
    const { listPerPage } = this.state;
    const optionStatus = [
      { label: "Mở", value: 2 },
      { label: "Đóng", value: 1 },
    ];
    const dataRender =
      listPerPage !== undefined &&
      listPerPage.length > 0 &&
      this.props.pagination !== undefined
        ? listPerPage
        : [];
    return (
      <React.Fragment>
        <CustomizeTable
          id={`${SCREEN_NAME.SETTLEMENT_FOLLOW_CUSTOMNER.key}TableData`}
          hover
          bordered
          striped
          responsive
          ref={this.table}
          dataSource={this.mapData(dataRender, this.props.pagination)}
          pageSize={PAGE_SIZE}
          column={this.props.displayColumns}
          className={styleWithScrollTable("max-content-carmanage")}
          loading={loading}
          messageOnEmpty={
            this.props.isSearch
              ? EMPTY_SEARCH_RESULT_MSG
              : EMPTY_PAGING_RESULT_MSG
          }
          deleteBulk={{
            field: "ConsignmentId",
            onClickCheckbox: this.onClickCheckbox,
            isRenderRowDelete: false,
          }}
          pagination={{
            // customizable: listPerPage.length === 0 || loading || this.props.pagination.totalPage <= 1 ? true : false,
            customizable: true,
            total: this.props.pagination.totalRecord,
            current: this.props.pagination.pageNo,
            onChange: (e) => this.changePageData(e),
          }}
          summaryBy={{
            label: "Tổng",
            aggregations: this.state.aggregations.map((field) => ({
              index: field,
              func: "sum",
            })),
          }}
          formatRow={this.formatRow()}
          allowSelection
          filterBy={{
            CustomerName: "input",
            CustomsDeclarationNo: "input",
            BillBookingNo: "input",
            ConsignmentCode: "input",
            DebitMonth: "month",
            StatusName: { options: optionStatus, isNotMulti: true },
            onSearch: this.setSearchParamsAndSearch,
          }}
          columnsFixed={3}
        />
      </React.Fragment>
    );
  }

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

  render() {
    return (
      <div>
        <Row>
          {this.renderShowAlert()}
          <Col>
            <Card>
              {this.renderModalConfirm()}
              <ViewPort>
                <CardHeader>{this.renderExportFile()}</CardHeader>
              </ViewPort>
              {this.renderSetupDialog()}
              <CardBody>
                {/* {this.renderSearchAddForm()} */}
                <ViewPort>
                  <Search
                    onSearch={this.onSearchData}
                    handleOpenModalPaymentTerm={() =>
                      this.handleOpenModalPaymentTerm()
                    }
                    handleOpenModalDateStrip={() =>
                      this.handleOpenModalDateStrip()
                    }
                    paymentTerm={this.state.paymentTerm}
                    IsPayment={true}
                    IsAdd={false}
                    placeholder="Nhập mã khách hàng, mã lô, tên khách hàng, số vận đơn"
                    notSearchText={true}
                    pagination={this.props.pagination}
                    onChangePage={(page) => this.changePageData(page)}
                    IsPagination={false}
                  />
                </ViewPort>
                {/*this.props.listPerPage.length > 0 ? (
                  this.renderTableData()
                  ) : (
                    <p className="text-center text-danger">
                    Không có dữ liệu !
                    </p>
                  )*/}

                {this.renderTableData()}
                {this.renderHeaderTable()}
                {this.renderFormUpdateSubPaymentStatus()}
                {this.renderFormPaymentTerm()}
                {this.renderFormDateStrip()}
                {this.renderPagination()}
              </CardBody>
            </Card>
          </Col>
        </Row>
      </div>
    );
  }
}

const mapStateToProps = (state) => {
  const searchFormData = retrieveFormValues(state, "SearchOderManagement");
  return {
    ...state,
    listPerPage: state.settlementFollowCustomerActReducers.listPerPage,
    loading: state.settlementFollowCustomerActReducers.loading,
    pagination: state.settlementFollowCustomerActReducers.pagination,
    typeMessage: state.settlementFollowCustomerActReducers.typeMessage,
    message: state.settlementFollowCustomerActReducers.message,
    isShowMessage: state.settlementFollowCustomerActReducers.isShowMessage,
    isSearch: state.settlementFollowCustomerActReducers.isSearch,
    isCloseModal: state.settlementFollowCustomerActReducers.isCloseModal,
    dataItems: state.settingInfoStore.dataItems,
    displayColumns: state.setupDialogStore.displayColumns,
    displayColumnInfos: state.setupDialogStore.displayColumnInfos,
    summary: state.settlementFollowCustomerActReducers.summary,
    usersSysGroups: state?.userStore?.usersDetail?.data?.SysGroups ?? [],
    searchFormData,
  };
};

const mapDispatchToProps = (dispatch) => {
  return {
    exportExcel: (data) => dispatch(exportExcel(data)),
    getListDataPerpage: (pageNo, pageSize) =>
      dispatch(getListDataPerpage(pageNo, pageSize)),
    getListDataPerpageAll: (params) => dispatch(getListDataPerpageAll(params)),
    updateShowAlert: () => {
      dispatch(updateShowAlert());
    },
    actionSearch: (value, pageNo, pageSize, cancelToken) => {
      return dispatch(actionSearch(value, pageNo, pageSize, cancelToken));
    },
    actionSearchAll: (params) => dispatch(actionSearchAll(params)),
    actionUpdateData: (payload) => dispatch(actionUpdateData(payload)),
    updateStatusSettlement: (payload) => {
      return dispatch(actionUpdateStatusSettlement(payload));
    },
    actionDuePaymentDate: (payload) => dispatch(actionDuePaymentDate(payload)),
    fetchSetupDialogColumns: (screenName) =>
      dispatch(fetchSetupDialogColumns(screenName)),
    getSettingInfoByGroupId: (groupId) =>
      dispatch(getSettingInfoByGroupId(groupId)),
    updateTruckingPriceByConsignment: (
      consignmentId,
      TruckingPriceByConsignment,
    ) =>
      dispatch(
        updateTruckingPriceByConsignment(
          consignmentId,
          TruckingPriceByConsignment,
        ),
      ),
    updatePrintBill: (consignmentId, printBill) =>
      dispatch(updatePrintBill(consignmentId, printBill)),
    getDetailUser: (userId) => dispatch(getDetailUser(userId)),
    actionUpdateDateStrip: (payload) =>
      dispatch(actionUpdateDateStrip(payload)),
  };
};
export default connect(
  mapStateToProps,
  mapDispatchToProps,
)(SettlementFollowCustomer);
