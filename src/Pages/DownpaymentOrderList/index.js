import React from "react";
import { connect } from "react-redux";
import { Link } from "react-router-dom";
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
import { updateShowAlert } from "actions";
import {
  createInstalmentByCategory,
  createItemListPayment,
  deleteItemListPayment,
  getListPaymentOrder,
} from "actions/downPaymentOfOrderList";
import { replaceWithCharacter } from "commons/utils";
import { fommatCurrency } from "commons/ValidateEditable";
import {
  EMPTY_PAGING_RESULT_MSG,
  EMPTY_SEARCH_RESULT_MSG,
  INTERNAL_SETTLEMENT_STATUS_IS_CLOSED,
  TIME_SHOW_ALERT_MESS,
} from "const/common";
import HeaderCardTitleAndZoom from "containers/HeaderCardTitleAndZoom";
import CustomAlert from "views/CustomAlert";

import DetailForm from "./form/detail";
import MyForm from "./form/form";
import { DeleteOutlined, InfoCircleOutlined, PlusOutlined } from '@ant-design/icons';

import "./style.css";
const CustomizeTable = React.lazy(
  () => import("../../views/CustomizeTable/CustomizeTable"),
);
const DeletePopConfirm = React.lazy(
  () => import("../../views/DeletePopConfirm/DeletePopConfirm"),
);

const column = [
  {
    label: "STT",
    index: "no",
  },
  {
    label: "Mã tạm ứng",
    index: "Code",
  },
  {
    label: "Tiền tạm ứng (VNĐ) ",
    index: "Currency",
  },
  //   {
  //     label: 'Trạng thái',
  //     index: 'Abbr'
  //   },
  {
    label: "Chức năng",
    index: "actions",
  },
];

const TITLE_EDIT_FORM = "Cập nhật thông tin hãng tàu ";
const TITLE_CREATE_FORM = "Thêm mới hóa đơn tạm ứng lô hàng";
const TITLE_CREATE_DETAIL = "Thông tin hãng tàu ";
const PAGE_SIZE = parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE);
class DownpaymentOrderList extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      renderAlert: false,
      currentPage: 1,
      total: PAGE_SIZE,
      isToggleDown: true,
      isShowModal: false,
      modalStatus: "create",
      modalData: [],
      exportDropDownOpen: false,
      modelDetail: {},
      isShowModelDetail: false,
      listData: [],
      searchValue: "",
    };

    this.table = React.createRef();
  }

  componentDidMount() {
    // this.props.actionGetShippingLinePerPage(1, parseInt(PAGE_SIZE));
    this.props.getListPaymentOrder(this.props.match.params.Id);
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    if (this.props.listData !== nextProps.listData) {
      this.setState({ listData: nextProps.listData });
      if (this.props.isCloseModal) {
        this.handleCloseModal();
      }
    }
    if (this.props.isReload !== nextProps.isReload) {
      this.props.getListPaymentOrder(this.props.match.params.Id);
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

  changePageData = (pageNo) => {
    if (this.props.isSearch) {
      this.props.actionSearchShippingLine(
        this.state.searchValue,
        pageNo,
        parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE),
      );
    } else {
      this.props.actionGetShippingLinePerPage(
        pageNo,
        parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE),
      );
    }
  };

  onClickEdit(item) {
    this.setState({
      modalData: item,
      isShowModal: true,
      modalStatus: "edit",
    });
  }

  changeValueSearch = (event) => {
    this.setState({ searchValue: event.target.value });
  };

  onSearchData = (value) => {
    if (value !== "") {
      this.props.actionSearchShippingLine(value, 1, PAGE_SIZE);
    } else {
      this.props.actionGetShippingLinePerPage(1, PAGE_SIZE);
    }
  };

  handelOnPress = (event) => {
    if (event.keyCode === 13) {
      let { searchValue } = this.state;
      this.onSearchData(searchValue);
    } else {
      return;
    }
  };

  onClickDelete(id) {
    this.props.deleteItemListPayment(id);
  }

  onHandleSubmit(payload) {
    const { modalStatus, modalData } = this.state;
    if (modalStatus === "create") {
      const payloadAdd = {
        ...payload,
      };
      this.props.actionCreateShippingLine(payloadAdd);
    } else {
      const payloadEdit = {
        Id: modalData.Id,
        ShippingLine: payload.ShippingLine,
        Abbr: payload.Abbr,
        Note: payload.Note,
      };
      this.props.actionUpdateShippingLine(payloadEdit);
    }
  }

  handleOpenModal(status, modalData) {
    this.setState({
      isShowModal: !this.state.isShowModal,
    });
  }

  handleCloseModal() {
    this.setState({
      isShowModal: false,
    });
  }

  toggleAlert = () => {
    this.setState({
      renderAlert: !this.state.renderAlert,
    });
  };

  toggleDetail = () => {
    this.setState({ isShowModelDetail: !this.state.isShowModelDetail });
  };

  exportDropDownToggle() {
    this.setState({
      exportDropDownOpen: !this.state.exportDropDownOpen,
    });
  }

  addPayment = (payload) => {
    if (this.props.match.params.Id) {
      // this.props.createItemListPayment(this.props.match.params.Id);
      this.props.actionCreateInstalmentByCategory(
        this.props.match.params.Id,
        payload.DownpaymentTypeId ? payload.DownpaymentTypeId : 0,
      );
    }
    this.handleCloseModal();
  };

  checkEmptyTotalAmount = (arr) => {
    if (arr.length > 0) {
      const dataEmpty = arr.filter((el) => {
        return el.TotalAmount === 0;
      });
      if (dataEmpty && dataEmpty.length > 0) {
        return true;
      } else {
        return false;
      }
    } else {
      return;
    }
  };

  renderActions(item, i) {
    const { statusList } = this.props;
    const internalSettlementIsClose =
      statusList &&
      statusList[0] &&
      statusList[0].InternalSettlementStatusId ===
        INTERNAL_SETTLEMENT_STATUS_IS_CLOSED;

    return (
      <React.Fragment>
        <div className="action-btn">
          <Link
            className="payment text-info"
            to={`/accounting/down-payment-order/${this.props.match.params.Id}/${this.props.match.params.name}/${
              i === 0 ? "first" : "not"
            }/${item.Id}`}
          >
            <Button className="button-action">
              <InfoCircleOutlined/>
            </Button>
          </Link>

          {/*<Button className="button-action mr-1" onClick={() => this.onClickEdit(item)} color="warning">
            {' '}
            <i className="fa fa-edit" aria-hidden="true"></i>{' '}
      </Button>*/}
          {i === 0 || item.Status === false || internalSettlementIsClose ? (
            <Button
              type="button"
              className="button-action"
              disabled
            >
              <DeleteOutlined/>
            </Button>
          ) : (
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
          )}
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
        >
          <ModalHeader>{TITLE_CREATE_DETAIL}</ModalHeader>
          <ModalBody>
            <DetailForm value={item} />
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

  renderExportFile() {
    let { listData, isSuccess, statusList } = this.props;
    const isNotExistItemEmplty = this.checkEmptyTotalAmount(listData);
    const isAddedSuccess = isSuccess === true ? true : false;
    const internalSettlementIsClose =
      statusList &&
      statusList[0] &&
      statusList[0].InternalSettlementStatusId ===
        INTERNAL_SETTLEMENT_STATUS_IS_CLOSED;
    const hasData = listData && listData.length < 1;
    const isDisablebtnCreate =
      internalSettlementIsClose ||
      isAddedSuccess ||
      isNotExistItemEmplty ||
      hasData;
    return (
      <div>
        <Row>
          <Col md="9" xs="9">
            <HeaderCardTitleAndZoom
              title={`Quản lý danh sách tạm ứng lô hàng [${replaceWithCharacter(this.props?.match?.params?.name ?? "")}]`}
            />
          </Col>
          <Col md="3" xs="3">
            <div className="d-flex" style={{ float: "right" }}>
              <Button
                className="btn-primary"
                onClick={() => this.handleOpenModal()}
                disabled={isDisablebtnCreate}
              >
                <PlusOutlined/> Thêm mới
              </Button>
            </div>
          </Col>
        </Row>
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

  // renderSearchAddForm() {
  //   let { listData, isSuccess, statusList } = this.props;
  //   const isNotExistItemEmplty = this.checkEmptyTotalAmount(listData);
  //   const isAddedSuccess = isSuccess === true ? true : false;
  //   const internalSettlementIsClose =
  //     statusList &&
  //     statusList[0] &&
  //     statusList[0].InternalSettlementStatusId ===
  //       INTERNAL_SETTLEMENT_STATUS_IS_CLOSED;
  //   const hasData = listData && listData.length < 1;
  //   const isDisablebtnCreate =
  //     internalSettlementIsClose ||
  //     isAddedSuccess ||
  //     isNotExistItemEmplty ||
  //     hasData;

  //   return (
  //     <Col span="12">
  //       <InputGroup>
  //         <Col span="9"></Col>
  //         <InputGroupAddon addonType="prepend" className="ml-2">
  //           <Button
  //             block
  //             color="success"
  //             onClick={() => this.handleOpenModal()}
  //             disabled={isDisablebtnCreate}
  //           >
  //             {" "}
  //             <i className="fa fa-plus" /> Thêm mới
  //           </Button>
  //         </InputGroupAddon>
  //       </InputGroup>
  //     </Col>
  //   );
  // }

  renderHeaderTable() {
    const { params } = this.props.match;
    const { listData } = this.props;
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row className="mt-1">
            <Col sm={12} md={12} lg={12} xl={4}>
              {this.renderModelDetail(this.state.modelDetail)}
              <Modal
                backdrop="static"
                isOpen={this.state.isShowModal}
                toggle={() => this.handleOpenModal()}
                className={"modal-primary modal-dm " + this.props.className}
              >
                <ModalHeader toggle={() => this.handleOpenModal()}>
                  {this.state.modalStatus === "create"
                    ? TITLE_CREATE_FORM
                    : TITLE_EDIT_FORM}
                </ModalHeader>
                <ModalBody>
                  <MyForm
                    handleCloseModal={() => this.handleCloseModal()}
                    onHandleSubmit={(payload) => this.addPayment(payload)}
                  />
                  {/* Xác nhận thêm mới hóa đơn tạm ứng cho lô hàng? Hóa đơn tạm ứng {params.name + '-' + listData.length}{' '}
                  sẽ đóng? */}
                </ModalBody>
                {/* <ModalFooter>
                  <Button color="primary" onClick={this.addPayment}>
                    <i className="fa fa-check"></i> Xác nhận
                  </Button>{' '}
                  <Button color="secondary" onClick={() => this.handleCloseModal()}>
                    <i className="fa fa-times"></i> Đóng
                  </Button>
                </ModalFooter> */}
              </Modal>
            </Col>
          </Row>
        </Col>
      </Row>
    );
  }

  renderTableData() {
    const { listData, isSuccess, loading } = this.props;
    const dataRender =
      listData !== undefined && listData.length > 0 && isSuccess === false
        ? listData
        : [{ TotalAmount: 0 }];
    return (
      <React.Fragment>
        <CustomizeTable
          hover
          bordered
          striped
          responsive
          ref={this.table}
          dataSource={dataRender.map((item, i) => {
            return {
              ...item,
              no: i + 1,
              Currency: fommatCurrency(item.TotalAmount) + " VNĐ",
              Code: (
                <Link
                  className="payment text-info"
                  to={`/accounting/down-payment-order/${this.props.match.params.Id}/${this.props.match.params.name}/${
                    i === 0 ? "first" : "not"
                  }/${item.Id}`}
                >{`${replaceWithCharacter(this.props.match?.params?.name ?? "")} - ${i + 1}`}</Link>
              ),
              actions: this.renderActions(item, i),
            };
          })}
          pageSize={parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE)}
          column={column}
          className="max-content-carmanage"
          loading={loading}
          messageOnEmpty={
            this.props.isSearch
              ? EMPTY_SEARCH_RESULT_MSG
              : EMPTY_PAGING_RESULT_MSG
          }
          pagination={{
            customizable: true,
            // total: this.props.pagination.totalRecord,
            // current: this.props.pagination.pageNo,
            // onChange: (e) => this.changePageData(e)
          }}
          allowSelection
        />
      </React.Fragment>
    );
  }

  render() {
    return (
      <div>
        <Row>
          {this.renderShowAlert()}
          <Col>
            <Card>
              <CardHeader>{this.renderExportFile()}</CardHeader>
              <CardBody>
                {/* <Row className="align-items-center">
                  {this.renderSearchAddForm()}
                </Row> */}
                {this.renderHeaderTable()}
                {this.renderTableData()}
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
  listData: state.listPaymentOrderStore.listData,
  loading: state.listPaymentOrderStore.loading,
  pagination: state.listPaymentOrderStore.pagination,
  typeMessage: state.listPaymentOrderStore.typeMessage,
  message: state.listPaymentOrderStore.message,
  isShowMessage: state.listPaymentOrderStore.isShowMessage,
  isCloseModal: state.listPaymentOrderStore.isCloseModal,
  isSearch: state.listPaymentOrderStore.isSearchs,
  isSuccess: state.listPaymentOrderStore.isSuccess,
  isReload: state.listPaymentOrderStore.isReload,
  statusList: state.listPaymentOrderStore.statusList,
});

const mapDispatchToProps = (dispatch) => {
  return {
    getListPaymentOrder: (id) => dispatch(getListPaymentOrder(id)),
    createItemListPayment: (params) => {
      dispatch(createItemListPayment(params));
    },
    deleteItemListPayment: (id) => dispatch(deleteItemListPayment(id)),
    updateShowAlert: () => {
      dispatch(updateShowAlert());
    },
    actionCreateInstalmentByCategory: (consignmentId, instalmentsCategoryId) =>
      dispatch(
        createInstalmentByCategory(consignmentId, instalmentsCategoryId),
      ),
  };
};
export default connect(
  mapStateToProps,
  mapDispatchToProps,
)(DownpaymentOrderList);
