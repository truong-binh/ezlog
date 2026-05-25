import React from "react";
import { DateRangePicker } from "react-dates";
import { connect } from "react-redux";
import { Link } from "react-router-dom";
import 'moment/locale/vi';
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  Col,
  InputGroup,
  InputGroupAddon,
  InputGroupText,
  Modal,
  ModalBody,
  ModalFooter,
  //   Tooltip,
  ModalHeader,
  Row,
} from "reactstrap";
import { updateShowAlert, exportExcel } from "actions";
import {
  actionSearch,
  actionSearchAll,
  createDataPayment,
  deleteData,
  getListDataPerpage,
  getListDataPerpageAll,
  updateStatusBehaft,
  updateStatusSettlement,
  updateStatusSubBehaft,
} from "actions/accounting/downPaymentOfOrder";
import { getSettingInfoByGroupId } from "actions/settingInfo";
import { fetchSetupDialogColumns } from "actions/setupDialogAction";
import { Tooltip } from "antd";
import { GetAllDataDowload } from "commons/GetAllDataDowload";
import { formatNumberToReadableString } from "commons/MathUtils.js";
import {
  checkRedirectDownpaymentTheFirst,
  debounce,
  formmatDateToDDMMYYYYY,
  getDefaultBrowserDateFormatString,
  getMathByFomule,
  removeSpecialCharacterUrl,
} from "commons/utils.js";
import { fommatCurrency } from "commons/ValidateEditable";
import { SCREEN_NAME } from "const/common";
import {
  DOWN_PAYMENT_STATUS_IS_CLOSE,
  DOWN_PAYMENT_STATUS_IS_OPEN,
  EMPTY_PAGING_RESULT_MSG,
  EMPTY_SEARCH_RESULT_MSG,
  INTERNAL_SETTLEMENT_STATUS_IS_CLOSED,
  INTERNAL_SETTLEMENT_STATUS_IS_OPEN,
  TIME_SHOW_ALERT_MESS,
} from "const/common.js";
import {
  renderColorBtnActionsTable,
  styleWithScrollTable,
} from "const/styleConstant";
import HeaderCardTitleAndZoom from "containers/HeaderCardTitleAndZoom";
import _ from "lodash";
import moment from "moment";
import { QUOTATION_LIST_NOTIFICATION_TOAST } from "Pages/Repair/PurchasingAndQuotation/components";
import CustomAlert from "views/CustomAlert";
import CustomizePaginationNew from "views/CustomizePaginationNew";
import { toastError } from "views/renderToast";
import SetupDialog from "views/SetupDialog";
import { CustomBtn } from "views/UtitButton/CustomBtn";
import WarningBadge from "views/WarningBadge";

import MyFormCreateUpdate from "./form/edit";
import MyForm from "./form/form";
import FormDelete from "./form/formDelete.js";
import MyFormSubPayment from "./form/formSubPayment";
import { DeleteOutlined, PlusCircleOutlined, SettingOutlined } from '@ant-design/icons';

import "./style.css";

const CustomizeTable = React.lazy(
  () => import("../../../views/CustomizeTable/CustomizeTable"),
);

const TITLE_EDIT_FORM_PAYMENT_BEHAFT = "Cập nhật trạng thái tạm ứng ";
const TITLE_EDIT_FORM_SETTLEMENT_ORDER =
  "Cập nhật trạng thái quyết toán nội bộ";
const TITLE_EDIT_FORM_EDIT = "Cập nhật thông tin tạm ứng ";
const TITLE_EDIT_FORM_CREATE = "Thêm mới tạm ứng";

class DownPaymentOfOrder extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      renderAlert: false,
      listPerPage: [],
      ConsignmentCode: "",
      BillBookingNo: "",
      isShowModal: false,
      isShowModalCreate: false,
      isShowModaSubPayment: false,
      isShowModaDelete: false,
      modalStatus: "",
      modalStatusCreate: "",
      modalData: {},
      modalDataCreate: {},
      modalDataSubPayment: {},
      modalDataDelete: {},
      isShowModalConfirm: false,
      dataSubmit: {},
      tooltipOpen: false,
      isShowSetupModal: false,
      disableExcel: false,
      CustomsDeclarationNo: "",
      startDate: moment().subtract(2, "M"),
      endDate: moment(),
      CustomerName: "",
    };
    this.table = React.createRef();
    this.toggle = this.toggle.bind(this);
  }

  componentDidMount() {
        moment.locale('vi');
    this.props.fetchSetupDialogColumns("DownPaymentOfOrder").then((res) => {
      this.onSearchData();
      this.props.getSettingInfoByGroupId(2);
    });
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    if (this.props.listPerPage !== nextProps.listPerPage) {
      this.setState({ listPerPage: nextProps.listPerPage });
      if (this.props.isCloseModal) {
        this.handleCloseModal();
        this.handleCloseModalCreate();
        this.handleCloseModalSubPayment();
        this.handleCloseModalDelete();
      }
    }
    if (this.props.isShowMessage !== nextProps.isShowMessage) {
      let {
        ConsignmentCode,
        BillBookingNo,
        AdvancePaymentDate,
        ConsignmentCreatedDate,
      } = this.state;
      if (ConsignmentCode !== "" || BillBookingNo !== "") {
        this.props.actionSearch(
          {
            ConsignmentCode,
            BillBookingNo,
            AdvancePaymentDate,
            ConsignmentCreatedDate,
          },
          1,
          parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE),
        );
      } else {
        this.props.getListDataPerpage(
          1,
          parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE),
        );
      }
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

  onClickEdit(item, status) {
    this.setState({
      modalData: item,
      isShowModal: true,
      modalStatus: status,
    });
  }

  onClickSubPayment(item) {
    this.setState({
      modalDataSubPayment: item,
      isShowModaSubPayment: true,
    });
  }

  onClickDelete(item) {
    this.setState({
      modalDataDelete: item,
      isShowModaDelete: true,
    });
  }

  handleOpenModal(status, modalData) {
    this.setState({
      isShowModal: !this.state.isShowModal,
      modalStatus: status,
      modalData: modalData,
    });
  }

  handleCloseModal() {
    this.setState({
      isShowModal: false,
    });
  }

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

  handleOpenModalCreate(status, modalData) {
    this.setState({
      isShowModalCreate: !this.state.isShowModalCreate,
      modalStatusCreate: status,
      modalDataCreate: modalData,
    });
  }

  handleCloseModalCreate() {
    this.setState({
      isShowModalCreate: false,
    });
  }

  handleOpenModalSubPayment() {
    this.setState({
      isShowModaSubPayment: !this.state.isShowModaSubPayment,
    });
  }

  handleCloseModalSubPayment() {
    this.setState({
      isShowModaSubPayment: false,
    });
  }

  handleOpenModalDelete() {
    this.setState({
      isShowModaDelete: !this.state.isShowModaDelete,
    });
  }

  handleCloseModalDelete() {
    this.setState({
      isShowModaDelete: false,
    });
  }

  toggle() {
    this.setState({
      tooltipOpen: !this.state.tooltipOpen,
    });
  }

  onClickLinkPaymentBehaft = (value) => {
    localStorage.setItem("statusPaymentBehaft", value);
  };

  onClickLinkSettlementOder = (value) => {
    localStorage.setItem("statusSettlementOrder", value);
  };

  // changePageData = (pageNo) => {
  //   if (this.props.isSearch) {
  //     const { ConsignmentCode, BillBookingNo, AdvancePaymentDate, ConsignmentCreatedDate } = this.state;
  //     this.props.actionSearch(
  //       { ConsignmentCode, BillBookingNo, AdvancePaymentDate, ConsignmentCreatedDate },
  //       pageNo,
  //       parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE)
  //     );
  //   } else {
  //     this.props.getListDataPerpage(pageNo, parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE));
  //   }
  // };

  exportExcel = async () => {
    try {
      this.setState({ disableExcel: true });
      // let { ConsignmentCode, BillBookingNo, AdvancePaymentDate, ConsignmentCreatedDate } = this.state;
      let {
        ConsignmentCode,
        BillBookingNo,
        AdvancePaymentDate,
        ConsignmentCreatedDate,
        CustomsDeclarationNo,
        startDate,
        endDate,
        CustomerName,
      } = this.state;

      const params = {
        BillBookingNo,
        ConsignmentCode,
        AdvancePaymentDate,
        ConsignmentCreatedDate,
        CustomsDeclarationNo,
        FromDate: moment(startDate).format("MM-DD-YYYY"),
        ToDate: moment(endDate).format("MM-DD-YYYY"),
        CustomerName,
        Page: 1,
        PageSize: 100,
      };

      const api = this.props?.actionSearchAll;
      const resultsAll = await GetAllDataDowload(params, api);

      this.props.exportExcel({
        data: this.mapData(resultsAll, false),
        displayColumnInfos: this.props.displayColumns,
        sheetName: `${SCREEN_NAME.DOWN_PAYMENT_OF_ORDER.value}`,
        title: "Quyết toán nội bộ",
        companyInfo: this.props.dataItems,
        // formulas: this.props?.summaryBy?.reduce((a, v) => ({ ...a, [v]: 'sum' }), {})
      });

      this.setState({ disableExcel: false });
    } catch (err) {
      console.log(err);
      this.setState({ disableExcel: false });
      this.toastError("Tạo file thất bại");
    }
  };
  toastError = (msg = this.props.alertMessage) => {
    toastError(this, msg, QUOTATION_LIST_NOTIFICATION_TOAST);
  };

  //   downloadExcel(
  //     `${SCREEN_NAME.DOWN_PAYMENT_OF_ORDER.key}TableData`,
  //     `${SCREEN_NAME.DOWN_PAYMENT_OF_ORDER.value}.xlsx`,
  //     'Data',
  //     this.props.displayColumnInfos,
  //     'Quyết toán nội bộ',
  //     this.props.dataItems
  //   );
  // };

  renderActions(item) {
    const statusSubpaymentIsOpen = this.checkOpenStatusSubpayment(
      item.Status,
      2,
    );
    return (
      <React.Fragment>
        <div className="action-btn">
          <Tooltip title="Thêm tạm ứng">
            <Button
              className="button-action"
              onClick={() => this.handleOpenModalCreate("createForm", item)}
              id={`TooltipExample${item.ConsignmentId}`}
              disabled={
                item.PaymentOnBehalfStatusId === DOWN_PAYMENT_STATUS_IS_OPEN
                  ? false
                  : true
              }
            >
              <PlusCircleOutlined/>
              {/*<Tooltip
              placement="top"
              isOpen={this.state.tooltipOpen}
              target={`TooltipExample${item.ConsignmentId}`}
              toggle={this.toggle}
            >
              Thêm mới tạm ứng
            </Tooltip>*/}
            </Button>
          </Tooltip>
          <Button
            type="button"
            className="button-action"
            onClick={() => this.onClickDelete(item)}
            disabled={
              statusSubpaymentIsOpen && item?.Status?.length > 0 ? false : true
            }
          >
            <DeleteOutlined/>
          </Button>
        </div>
      </React.Fragment>
    );
  }

  //search data
  changeValueSearch = (event) => {
    this.setState({ searchValue: event.target.value });
  };

  onSearchData = (page = 1, pageSize = parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE)) => {
    let {
      ConsignmentCode,
      BillBookingNo,
      AdvancePaymentDate,
      ConsignmentCreatedDate,
      CustomsDeclarationNo,
      startDate,
      endDate,
      CustomerName,
    } = this.state;

    const params = {
      BillBookingNo,
      ConsignmentCode,
      AdvancePaymentDate,
      ConsignmentCreatedDate,
      CustomsDeclarationNo,
      FromDate: moment(startDate).format("MM-DD-YYYY"),
      ToDate: moment(endDate).format("MM-DD-YYYY"),
      CustomerName,
    };
    this.props.actionSearch(
      params,
      page,
      pageSize,
    );
  };

  handelOnPress = (event) => {
    if (event.keyCode === 13) {
      this.onSearchData();
    } else {
      return;
    }
  };

  setValueSearchAndSearch = debounce((data) => {
    console.log(data);
    this.setState(
      {
        ...data,
      },
      () => this.onSearchData(),
    );
  });

  onHandleSubmit(payload) {
    const { modalStatus, modalData } = this.state;
    let consignmentId = modalData.ConsignmentId;
    let statusId =
      payload.statusId !== null ? parseInt(payload.statusId) : null;
    this.setState({
      dataSubmit: {
        statusId: statusId,
        consignmentId: consignmentId,
        modalStatus: modalStatus,
      },
    });
    if (modalStatus === "behaft" && statusId === 3) {
      this.handleOpenModalConfirm();
    } else if (
      modalStatus === "settlement" &&
      statusId === 3 &&
      modalData.PaymentOnBehalfStatusId === 2
    ) {
      this.handleOpenModalConfirm();
    } else {
      this.submitData(modalStatus, consignmentId, statusId);
    }
  }

  onConfirm = () => {
    const { dataSubmit } = this.state;
    this.submitData(
      dataSubmit.modalStatus,
      dataSubmit.consignmentId,
      dataSubmit.statusId,
    );
    this.handleCloseModalConfirm();
  };

  submitData = (modalStatus, consignmentId, statusId) => {
    if (modalStatus === "behaft") {
      this.props.updateStatusBehaft(consignmentId, statusId);
    } else {
      this.props.updateStatusSettlement(consignmentId, statusId);
    }
  };

  onHandleSubmitCreate(payload) {
    const { modalDataCreate } = this.state;
    let consignmentId = modalDataCreate.ConsignmentId;
    let EmployeeId = payload.EmployeeId ? payload.EmployeeId.value : null;
    // let Status = payload.Status ? payload.Status.value : null;
    let TotalAmount = payload.TotalAmount
      ? parseInt((payload.TotalAmount + "").replaceAll(",", ""))
      : null;
    let data = {
      ReceiptCode: payload.ReceiptCode,
      EmployeeId: EmployeeId,
      //   Status: Status,
      TotalAmount: TotalAmount,
      AdvancePaymentDate: payload.AdvancePaymentDate,
      Note: payload.Note,
    };
    this.props.createDataPayment(consignmentId, data);
  }

  onHandleSubmitSubPayment(payload) {
    const { modalDataSubPayment } = this.state;
    let Id = modalDataSubPayment.Id;
    let StatusId = payload.statusId ? payload.statusId : null;

    this.props.updateStatusSubBehaft(Id, StatusId);
  }

  onHandleSubmitDelete(payload) {
    const { modalDataDelete } = this.state;
    const array = modalDataDelete.ReceiptAdvancePayment;
    const dataItemsSubmit = _.find(array, function (item) {
      return item.ReceiptCode === payload.code;
    });
    this.props.deleteData(dataItemsSubmit.Id);
  }

  renderExportFile() {
    return (
      <div>
        <Row>
          <Col md="6" xs="6">
            <HeaderCardTitleAndZoom title="Quyết toán nội bộ" />
          </Col>
          <Col md="6" xs="6">
            <div className="d-flex" style={{ float: "right" }}>
              <CustomBtn
                disabled={this.state.disableExcel}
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
          screenName={SCREEN_NAME.DOWN_PAYMENT_OF_ORDER.key}
          handleCloseModal={() => this.handleCloseSetupModal()}
        />
      </div>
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
          {this.state.modalStatus === "behaft"
            ? "Xác nhận đóng tạm ứng"
            : "Xác nhận đóng quyết toán nội bộ"}
        </ModalHeader>
        <ModalBody>
          Bạn sẽ không chỉnh sửa được nội dung tạm ứng lô hàng. Bạn chắc chắn ?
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
                toggle={() => this.handleOpenModal("behaft")}
                className={"modal-primary modal-lg " + this.props.className}
              >
                <ModalHeader toggle={() => this.handleOpenModal("behaft")}>
                  {this.state.modalStatus === "behaft"
                    ? TITLE_EDIT_FORM_PAYMENT_BEHAFT
                    : TITLE_EDIT_FORM_SETTLEMENT_ORDER}
                </ModalHeader>
                <ModalBody>
                  {this.renderModalConfirm()}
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

  renderFormAddEdit() {
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row className="mt-1">
            <Col sm={12} md={12} lg={12} xl={8}></Col>
            <Col sm={12} md={12} lg={12} xl={4}>
              <Modal
                backdrop="static"
                isOpen={this.state.isShowModalCreate}
                toggle={() => this.handleOpenModalCreate("createForm")}
                className={"modal-primary modal-lg " + this.props.className}
              >
                <ModalHeader
                  toggle={() => this.handleOpenModalCreate("createForm")}
                >
                  {this.state.modalStatusCreate === "createForm"
                    ? TITLE_EDIT_FORM_CREATE
                    : TITLE_EDIT_FORM_EDIT}
                </ModalHeader>
                <ModalBody>
                  <MyFormCreateUpdate
                    modalStatus={this.state.modalStatusCreate}
                    defaultValue={this.state.modalDataCreate}
                    handleCloseModal={() => this.handleCloseModalCreate()}
                    onHandleSubmitCreate={(payload) =>
                      this.onHandleSubmitCreate(payload)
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

  renderFormDelete() {
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row className="mt-1">
            <Col sm={12} md={12} lg={12} xl={8}></Col>
            <Col sm={12} md={12} lg={12} xl={4}>
              <Modal
                backdrop="static"
                isOpen={this.state.isShowModaDelete}
                toggle={() => this.handleOpenModalDelete()}
                className={"modal-primary modal-lg " + this.props.className}
              >
                <ModalHeader toggle={() => this.handleOpenModalDelete()}>
                  Xóa nội dung tạm ứng
                </ModalHeader>
                <ModalBody>
                  <FormDelete
                    defaultValueDelete={this.state.modalDataDelete}
                    handleCloseModal={() => this.handleCloseModalDelete()}
                    onHandleSubmitDelete={(payload) =>
                      this.onHandleSubmitDelete(payload)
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

  renderFormUpdateSubPaymentStatus() {
    const { modalDataSubPayment } = this.state;
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row className="mt-1">
            <Col sm={12} md={12} lg={12} xl={4}>
              <Modal
                backdrop="static"
                isOpen={this.state.isShowModaSubPayment}
                toggle={() => this.handleOpenModalSubPayment()}
                className={"modal-primary modal-lg " + this.props.className}
              >
                <ModalHeader toggle={() => this.handleOpenModalSubPayment()}>
                  {`Cập nhật trạng thái mã tạm ứng ${modalDataSubPayment.ReceiptCode}`}
                </ModalHeader>
                <ModalBody>
                  <MyFormSubPayment
                    defaultValue={this.state.modalDataSubPayment}
                    handleCloseModal={() => this.handleCloseModalSubPayment()}
                    onHandleSubmitSubPayment={(payload) =>
                      this.onHandleSubmitSubPayment(payload)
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

  mapFieldDatatoArray = (array, fieldName) => {
    if (array && array.length > 0) {
      switch (fieldName) {
        case "Employee": {
          let result = array.map((el) => {
            if (el.Employee) {
              return el.Employee.FirstName + " " + el.Employee.LastName;
            } else {
              return "";
            }
          });
          return result;
        }

        case "TotalAmount": {
          let settlements = array.map((el) => {
            return formatNumberToReadableString(el.TotalAmount);
          });
          return settlements;
        }

        case "AdvancePaymentDate": {
          let dates = array.map((el) => {
            return formmatDateToDDMMYYYYY(el.AdvancePaymentDate) || "";
          });
          return dates;
        }

        case "Status": {
          let statuss = array.map((el) => {
            return el.Status;
          });
          return statuss;
        }
        case "ReceiptCode": {
          let receiptCode = array.map((el) => {
            return el.ReceiptCode;
          });
          return receiptCode;
        }
        case "NotePayment": {
          let note = array.map((el) => {
            return el.Note ? el.Note : "";
          });
          return note;
        }
      }
    } else {
      return [];
    }
  };

  checkOpenStatusSubpayment = (array, value) => {
    let result = array.includes(value);
    return result;
  };

  caculatorTotalAmountPaymentBehaft = (array) => {
    let result = 0;
    for (let i = 0; i < array.length; i++) {
      let item =
        array[i] !== "" ? parseInt((array[i] + "").replaceAll(",", "")) : 0;
      result = item + result;
    }
    return result;
  };

  mapData(data, html) {
    let arrayRender = data.map((el, i) => ({
      ...el,
      ReceiptCode: this.mapFieldDatatoArray(
        el.ReceiptAdvancePayment,
        "ReceiptCode",
        i,
      ),
      Employee: this.mapFieldDatatoArray(
        el.ReceiptAdvancePayment,
        "Employee",
        i,
      ),
      AdvancePaymentDate: this.mapFieldDatatoArray(
        el.ReceiptAdvancePayment,
        "AdvancePaymentDate",
        i,
      ),
      ConsignmentCreatedDate: formmatDateToDDMMYYYYY(el.ConsignmentCreatedDate),
      TotalAmount: this.mapFieldDatatoArray(
        el.ReceiptAdvancePayment,
        "TotalAmount",
        i,
      ),
      Status: this.mapFieldDatatoArray(el.ReceiptAdvancePayment, "Status", i),
      NotePayment: this.mapFieldDatatoArray(
        el.ReceiptAdvancePayment,
        "NotePayment",
        i,
      ),
    }));
    const newData = arrayRender.map((item, i) => {
      const isRedirectDownpaymentFirst = checkRedirectDownpaymentTheFirst(
        item.InstalmentsNumber,
        item.PaymentOnBehalfStatusId,
      );
      const pathListDownpayment = `/accounting/down-payment-order-list/${
        item.ConsignmentId
      }/${removeSpecialCharacterUrl(item.ConsignmentCode)}`;
      const pathDownpaymentTheFirst = `/accounting/down-payment-order/${item.ConsignmentId}/${removeSpecialCharacterUrl(
        item.ConsignmentCode,
      )}/first/0`;
      const paymentOnBehalfOpen =
        item.PaymentOnBehalfStatusId === DOWN_PAYMENT_STATUS_IS_OPEN;
      const paymentOnBehalfClose =
        item.PaymentOnBehalfStatusId === DOWN_PAYMENT_STATUS_IS_CLOSE;
      const internalSettlementClose =
        item.InternalSettlementStatusId ===
        INTERNAL_SETTLEMENT_STATUS_IS_CLOSED;
      const internalSettlementOpen =
        item.InternalSettlementStatusId === INTERNAL_SETTLEMENT_STATUS_IS_OPEN;
      return {
        ...item,
        no: html
          ? i +
            1 +
            parseInt(this.props.pagination.pageSize) *
              (this.props.pagination.pageNo - 1)
          : i + 1,
        PaymentOnBehalfAmount: html ? (
          <React.Fragment>
            <Link
              className="link"
              onClick={(e) =>
                this.onClickLinkPaymentBehaft(item.PaymentOnBehalfStatusId)
              }
              to={
                isRedirectDownpaymentFirst === true
                  ? pathDownpaymentTheFirst
                  : pathListDownpayment
              }
            >
              {fommatCurrency(item.PaymentOnBehalfAmount)}
            </Link>
          </React.Fragment>
        ) : (
          fommatCurrency(item.PaymentOnBehalfAmount)
        ),
        InternalSettlementAmount: html ? (
          <React.Fragment>
            <Link
              className="link"
              onClick={(e) =>
                this.onClickLinkSettlementOder(item.InternalSettlementStatusId)
              }
              to={`/accounting/settlement-of-order/${item.ConsignmentId}/${removeSpecialCharacterUrl(
                item.ConsignmentCode,
              )}`}
            >
              {fommatCurrency(item.InternalSettlementAmount)}
            </Link>
          </React.Fragment>
        ) : (
          fommatCurrency(item.InternalSettlementAmount)
        ),
        PaymentOnBehalfStatusId: html ? (
          <div className="text-center">
            {internalSettlementClose ||
            item.PaymentOnBehalfStatusId === paymentOnBehalfClose ||
            item?.ReceiptAdvancePayment?.length === 0 ||
            this.checkOpenStatusSubpayment(item.Status, 2) ? (
              <Button
                color={renderColorBtnActionsTable(paymentOnBehalfOpen)}
                disabled
                className="btn-free-width"
              >
                {paymentOnBehalfOpen ? "Mở" : "Đóng"}
              </Button>
            ) : (
              <Button
                color={renderColorBtnActionsTable(paymentOnBehalfOpen)}
                onClick={() => this.onClickEdit(item, "behaft")}
                className="btn-free-width"
              >
                {paymentOnBehalfOpen ? "Mở" : "Đóng"}
              </Button>
            )}
          </div>
        ) : paymentOnBehalfOpen ? (
          "Mở"
        ) : (
          "Đóng"
        ),
        StatusName: item.StatusName ? (
          html ? (
            <React.Fragment>
              <WarningBadge disabled label={item.StatusName} />
            </React.Fragment>
          ) : (
            item.StatusName
          )
        ) : null,
        InternalSettlementStatusId: html ? (
          <div className="text-center">
            {/*item.InternalSettlementStatusId === 3 || item.PaymentOnBehalfStatusId !== 3 ? (
              <Button color="warning" disabled>
                {item.InternalSettlementStatusId === 2 ? 'Mở' : 'Đóng'}
              </Button>
            ) : (
              <Button color="warning" onClick={() => this.onClickEdit(item, 'settlement')}>
                {item.InternalSettlementStatusId === 2 ? 'Mở' : 'Đóng'}
              </Button>
            )*/}
            <Button
              color={renderColorBtnActionsTable(internalSettlementOpen)}
              onClick={() => this.onClickEdit(item, "settlement")}
              className="btn-free-width"
            >
              {internalSettlementOpen ? "Mở" : "Đóng"}
            </Button>
          </div>
        ) : internalSettlementOpen ? (
          "Mở"
        ) : (
          "Đóng"
        ),
        PayForInternalSettlement: html ? (
          item.PaymentOnBehalfStatusId === 3 ? (
            <React.Fragment>
              {" "}
              <Link
                className="link"
                onClick={(e) =>
                  this.onClickLinkSettlementOder(
                    item.InternalSettlementStatusId,
                  )
                }
                to={`/accounting/settlement-of-order/${item.ConsignmentId}/${removeSpecialCharacterUrl(
                  item.ConsignmentCode,
                )}`}
              >
                {item.InternalSettlementAmount !== null &&
                item.InternalSettlementAmount !== undefined
                  ? fommatCurrency(item.InternalSettlementAmount)
                  : ""}
              </Link>
            </React.Fragment>
          ) : (
            <React.Fragment>
              <p className="money pt-3">
                {item.PayForInternalSettlement
                  ? fommatCurrency(item.PayForInternalSettlement)
                  : ""}
              </p>
            </React.Fragment>
          )
        ) : item.PaymentOnBehalfStatusId === 3 ? (
          item.InternalSettlementAmount !== null &&
          item.InternalSettlementAmount !== undefined ? (
            fommatCurrency(item.InternalSettlementAmount)
          ) : (
            ""
          )
        ) : item.PayForInternalSettlement ? (
          fommatCurrency(item.PayForInternalSettlement)
        ) : (
          ""
        ),

        PayForInternalSettlementText:
          item.PaymentOnBehalfStatusId === 3
            ? item.InternalSettlementAmount
              ? fommatCurrency(item.InternalSettlementAmount)
              : ""
            : item.PayForInternalSettlement
              ? fommatCurrency(item.PayForInternalSettlement)
              : "",

        PayWaitForInternalSettlement: html ? (
          <p className="money pt-3">
            {item.PayForInternalSettlement !== null &&
            item.PaymentOnBehalfAmount !== null &&
            item.InternalSettlementAmount !== null
              ? item.PaymentOnBehalfStatusId === 3
                ? fommatCurrency(
                    this.caculatorTotalAmountPaymentBehaft(item.TotalAmount) -
                      parseInt(
                        item.InternalSettlementAmount !== null
                          ? item.InternalSettlementAmount
                          : 0,
                      ),
                  )
                : fommatCurrency(
                    this.caculatorTotalAmountPaymentBehaft(item.TotalAmount) -
                      parseInt(
                        item.PayForInternalSettlement
                          ? item.PayForInternalSettlement
                          : 0,
                      ),
                  )
              : ""}
          </p>
        ) : item.PayForInternalSettlement !== null &&
          item.PaymentOnBehalfAmount !== null &&
          item.InternalSettlementAmount !== null ? (
          item.PaymentOnBehalfStatusId === 3 ? (
            fommatCurrency(
              this.caculatorTotalAmountPaymentBehaft(item.TotalAmount) -
                parseInt(
                  item.InternalSettlementAmount !== null
                    ? item.InternalSettlementAmount
                    : 0,
                ),
            )
          ) : (
            fommatCurrency(
              this.caculatorTotalAmountPaymentBehaft(item.TotalAmount) -
                parseInt(
                  item.PayForInternalSettlement
                    ? item.PayForInternalSettlement
                    : 0,
                ),
            )
          )
        ) : (
          ""
        ),
        Status: item.Status.map((status, childIndex) => {
          return html ? (
            <div className="text-center" key={childIndex}>
              <Button
                key={childIndex}
                color={renderColorBtnActionsTable(status === 2)}
                onClick={() =>
                  this.onClickSubPayment(item.ReceiptAdvancePayment[childIndex])
                }
                disabled={status === 2 ? false : true}
                className="btn-free-width"
              >
                {status === 2 ? "Mở" : "Đóng"}
              </Button>
            </div>
          ) : status === 2 ? (
            "Mở"
          ) : (
            "Đóng"
          );
        }),
        Paied: html ? (
          <p className="money pt-3">
            {formatNumberToReadableString(
              this.caculatorTotalAmountPaymentBehaft(item.TotalAmount),
            )}
          </p>
        ) : (
          formatNumberToReadableString(
            this.caculatorTotalAmountPaymentBehaft(item.TotalAmount),
          )
        ),
        ReceiptCode: item.ReceiptCode.map((el, childIndex) => {
          return html ? (
            <p
              key={childIndex}
              className={
                item.ReceiptAdvancePayment[childIndex].Status === 3
                  ? "hidden-close pt-3"
                  : "pt-3"
              }
            >
              {el}
            </p>
          ) : (
            el
          );
        }),
        Employee: item.Employee.map((el, childIndex) => {
          return html ? (
            <p
              key={childIndex}
              className={
                item.ReceiptAdvancePayment[childIndex].Status === 3
                  ? "hidden-close pt-3"
                  : "pt-3"
              }
            >
              {el}
            </p>
          ) : (
            el
          );
        }),

        AdvancePaymentDate: item.AdvancePaymentDate.map((el, childIndex) => {
          return html ? (
            <p
              key={childIndex}
              className={
                item.ReceiptAdvancePayment[childIndex].Status === 3
                  ? "hidden-close pt-3"
                  : "pt-3"
              }
            >
              {el}
            </p>
          ) : (
            el
          );
        }),
        TotalAmount: item.TotalAmount.map((el, childIndex) => {
          return html ? (
            <p
              key={childIndex}
              className={
                item.ReceiptAdvancePayment[childIndex].Status === 3
                  ? "hidden-close pt-3"
                  : "pt-3"
              }
            >
              {el}
            </p>
          ) : (
            el
          );
        }),
        NotePayment: item.NotePayment.map((el, childIndex) => {
          return html ? (
            <p
              key={childIndex}
              className={
                item.ReceiptAdvancePayment[childIndex].Status === 3
                  ? "hidden-close pt-3"
                  : "pt-3"
              }
            >
              {el}
            </p>
          ) : (
            el
          );
        }),
        ConsignmentCode: html ? (
          <p
            className={
              item.InternalSettlementStatusId === 3
                ? "hidden-close pt-3"
                : "pt-3"
            }
          >
            {item.ConsignmentCode}
          </p>
        ) : (
          item.ConsignmentCode
        ),
        CustomerName: html ? (
          <p
            className={
              item.InternalSettlementStatusId === 3
                ? "hidden-close pt-3"
                : "pt-3"
            }
          >
            {item.CustomerName}
          </p>
        ) : (
          item.CustomerName
        ),
        BillBookingNo: html ? (
          <p
            className={
              item.InternalSettlementStatusId === 3
                ? "hidden-close pt-3"
                : "pt-3"
            }
          >
            {item.BillBookingNo}
          </p>
        ) : (
          item.BillBookingNo
        ),
        ContQuantity: html ? (
          <p
            className={
              item.InternalSettlementStatusId === 3
                ? "hidden-close pt-3"
                : "pt-3"
            }
          >
            {item.ContQuantity}
          </p>
        ) : (
          item.ContQuantity
        ),
        TruckingFinishDate: html ? (
          <p
            className={
              item.InternalSettlementStatusId === 3
                ? "hidden-close pt-3"
                : "pt-3"
            }
          >
            {formmatDateToDDMMYYYYY(item.TruckingFinishDate)}
          </p>
        ) : (
          formmatDateToDDMMYYYYY(item.TruckingFinishDate)
        ),
        CustomClearanceDate: html ? (
          <p
            className={
              item.InternalSettlementStatusId === 3
                ? "hidden-close pt-3"
                : "pt-3"
            }
          >
            {formmatDateToDDMMYYYYY(item.CustomClearanceDate)}
          </p>
        ) : (
          formmatDateToDDMMYYYYY(item.CustomClearanceDate)
        ),
        actions: html ? this.renderActions(item) : null,
        InternalSettlementStatusIdOrigin: item.InternalSettlementStatusId,
      };
    });
    return newData;
  }

  renderTableData() {
    const { loading } = this.props;
    const { listPerPage } = this.state;
    const dataRender =
      listPerPage !== undefined &&
      listPerPage.length > 0 &&
      this.props.pagination !== undefined
        ? listPerPage
        : [];
    // let arrayRender = dataRender.map((el, i) => ({
    //   ...el,
    //   ReceiptCode: this.mapFieldDatatoArray(el.ReceiptAdvancePayment, 'ReceiptCode', i),
    //   Employee: this.mapFieldDatatoArray(el.ReceiptAdvancePayment, 'Employee', i),
    //   AdvancePaymentDate: this.mapFieldDatatoArray(el.ReceiptAdvancePayment, 'AdvancePaymentDate', i),
    //   TotalAmount: this.mapFieldDatatoArray(el.ReceiptAdvancePayment, 'TotalAmount', i),
    //   Status: this.mapFieldDatatoArray(el.ReceiptAdvancePayment, 'Status', i),
    //   NotePayment: this.mapFieldDatatoArray(el.ReceiptAdvancePayment, 'NotePayment', i)
    // }));
    let arrayRender = this.mapData(dataRender, true);
    return (
      <React.Fragment>
        <CustomizeTable
          //   hover
          bordered
          id={`${SCREEN_NAME.DOWN_PAYMENT_OF_ORDER.key}TableData`}
          // striped
          responsive
          ref={this.table}
          isColumnFixed
          dataSource={arrayRender}
          formatRow={[
            {
              condition: (item) => true,
              style: {
                backgroundColor: "#ffffff",
              },
            },
            {
              condition: (item) => item.InternalSettlementStatusIdOrigin === 3,
              style: {
                backgroundColor: "rgb(230, 255, 179)",
              },
            },
          ]}
          pageSize={parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE)}
          column={this.props.displayColumns}
          className={`${styleWithScrollTable("max-content-carmanage")} custom-table-v2`}
          loading={loading}
          messageOnEmpty={
            this.props.isSearch
              ? EMPTY_SEARCH_RESULT_MSG
              : EMPTY_PAGING_RESULT_MSG
          }
          pagination={{
            // customizable: listPerPage.length === 0 || loading || this.props.pagination.totalPage <= 1 ? true : false,
            customizable: true,
            total: this.props.pagination.totalRecord,
            current: this.props.pagination.pageNo,
            onChange: (e) => this.onSearchData(e),
          }}
          allowSelection
          filterBy={{
            CustomsDeclarationNo: "input",
            // Employee: 'select',
            ConsignmentCode: "input",
            BillBookingNo: "input",
            AdvancePaymentDate: "date",
            ConsignmentCreatedDate: "date",
            CustomerName: "input",
            onSearch: this.setValueSearchAndSearch,
          }}
          columnsFixed={2}
          summaryBy={{
            label: "Tổng",
            aggregations: [
              ...getMathByFomule(this.props.displayColumns, "sum"),
              {
                index: "PayForInternalSettlement",
                func: "sum",
                maskIndex: "PayForInternalSettlementText",
              },
            ],
          }}
        />
      </React.Fragment>
    );
  }
  onHandleDateChange = async (startDate, endDate) => {
    this.setState(
      {
        startDate: startDate,
        endDate: endDate,
      },
      () => this.onSearchData(),
    );
    // this.handleSearch(1);
  };

  renderSearchAddForm = () => {
    return (
      <Row>
        <Col lg={12} md={12} sm={12}>
          <InputGroup>
            <InputGroupAddon addonType="prepend">
              <InputGroupText>
                <i className="fa fa-calendar"></i> Ngày tạo lô
              </InputGroupText>
            </InputGroupAddon>
            <DateRangePicker
              startDate={this.state.startDate}
              startDatePlaceholderText="Từ ngày"
              endDatePlaceholderText="Đến ngày"
              startDateId="startDate"
              endDate={this.state.endDate}
              endDateId="endDate"
              onDatesChange={({ startDate, endDate }) =>
                this.onHandleDateChange(startDate, endDate)
              }
              focusedInput={this.state.focusedInput}
              onFocusChange={(focusedInput) => this.setState({ focusedInput })}
              isOutsideRange={(day) => false}
              displayFormat={() => getDefaultBrowserDateFormatString()}
              enableOutsideDays
              showClearDates
            />
          </InputGroup>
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
              onChange={(page, pageSize) => this.onSearchData(page, pageSize)} 
              onShowSizeChange={(page, pageSize) => this.onSearchData(page, pageSize)}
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
              {this.renderSetupDialog()}
              <CardHeader>{this.renderExportFile()}</CardHeader>
              <CardBody>
                {this.renderSearchAddForm()}
                {this.renderHeaderTable()}
                {this.renderFormDelete()}
                {/*this.props.listPerPage.length > 0 ? (
                    this.renderTableData()
                  ) : (
                    <p className="text-center text-danger">
                      Không có dữ liệu !
                    </p>
                  )*/}
                {this.renderFormAddEdit()}
                {this.renderFormUpdateSubPaymentStatus()}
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

const mapStateToProps = (state) => ({
  ...state,
  listPerPage: state.downPaymentOrderAccountantReducers.listPerPage,
  loading: state.downPaymentOrderAccountantReducers.loading,
  pagination: state.downPaymentOrderAccountantReducers.pagination,
  typeMessage: state.downPaymentOrderAccountantReducers.typeMessage,
  message: state.downPaymentOrderAccountantReducers.message,
  isShowMessage: state.downPaymentOrderAccountantReducers.isShowMessage,
  isSearch: state.downPaymentOrderAccountantReducers.isSearch,
  isCloseModal: state.downPaymentOrderAccountantReducers.isCloseModal,
  dataItems: state.settingInfoStore.dataItems,
  displayColumns: state.setupDialogStore.displayColumns,
  displayColumnInfos: state.setupDialogStore.displayColumnInfos,
});

const mapDispatchToProps = (dispatch) => {
  return {
    exportExcel: (data) => dispatch(exportExcel(data)),
    getListDataPerpage: (pageNo, pageSize) =>
      dispatch(getListDataPerpage(pageNo, pageSize)),
    getListDataPerpageAll: (params) => dispatch(getListDataPerpageAll(params)),
    updateShowAlert: () => {
      dispatch(updateShowAlert());
    },
    actionSearch: (params, pageNo, pageSize) => {
      dispatch(actionSearch(params, pageNo, pageSize));
    },
    actionSearchAll: (params) => dispatch(actionSearchAll(params)),
    updateStatusBehaft: (consignmentId, statusId) => {
      dispatch(updateStatusBehaft(consignmentId, statusId));
    },
    updateStatusSettlement: (consignmentId, statusId) => {
      dispatch(updateStatusSettlement(consignmentId, statusId));
    },
    createDataPayment: (id, payload) => {
      dispatch(createDataPayment(id, payload));
    },
    updateStatusSubBehaft: (id, status) => {
      dispatch(updateStatusSubBehaft(id, status));
    },
    deleteData: (id) => {
      dispatch(deleteData(id));
    },
    fetchSetupDialogColumns: (screenName) =>
      dispatch(fetchSetupDialogColumns(screenName)),
    getSettingInfoByGroupId: (groupId) =>
      dispatch(getSettingInfoByGroupId(groupId)),
  };
};
export default connect(mapStateToProps, mapDispatchToProps)(DownPaymentOfOrder);
