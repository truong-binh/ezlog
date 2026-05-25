import React from "react";
import { connect } from "react-redux";
import {
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  Col,
  Modal,
  ModalBody,
  ModalHeader,
  Row,
} from "reactstrap";
import { getSparepartReceivingById } from "actions/repair/importSparePartManagement";
import { updateShowAlert } from "actions";
import {
  createDataSparepartDetail,
  deleteDataSparepartDetail,
  getDataSparepartByReceivingPerpage,
  updateDataSparepartDetail,
} from "actions/repair/sparepartDetail";
import { getSettingInfoByGroupId } from "actions/settingInfo.js";
import { fetchSetupDialogColumns } from "actions/setupDialogAction.js";
import { downloadExcel } from "commons/exportUtils.js";
import { convertToNumber } from "commons/formatedNumber";
import { numberOf } from "commons/MathUtils";
import { getValue } from "commons/SelectUtils";
import { formmatDateToDDMMYYYYY } from "commons/utils";
import { fommatCurrency } from "commons/ValidateEditable";
import { PAGE_SIZE, SCREEN_NAME, TIME_SHOW_ALERT_MESS } from "const/common";
import HeaderCardTitleAndZoom from "containers/HeaderCardTitleAndZoom";
import differenceInCalendarMonths from "date-fns/differenceInCalendarMonths";
import moment from "moment";
import CustomAlert from "views/CustomAlert";
import DeletePopConfirm from "views/DeletePopConfirm/DeletePopConfirm";
import SetupDialog from "views/SetupDialog";

import MyFormCreateData from "./form/createData";
import MyFormCreateUpdate from "./form/edit";

const CustomizeTable = React.lazy(
  () => import("../../../../views/CustomizeTable/CustomizeTable"),
);
// const DeletePopConfirm = React.lazy(() => import('../../../views/DeletePopConfirm/DeletePopConfirm'));

class SparepartsDetails extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      isLoading: false,
      dataSources: [],
      currentPage: 1,
      pagination: {
        customizable: true,
      },
      isShowSetupModal: false,
      screenName: "SparepartsDetailsReceiving",
      modalStatus: "create",
      isShowModal: false,
      isShowModalCreate: false,
      modalData: [],
      renderAlert: false,
    };

    this.table = React.createRef();
  }

  componentDidMount() {
    const sparepartReceivingId = this.props.match.params.sparepartReceivingId;
    this.props.getSettingInfoByGroupId(2);
    this.props.fetchSetupDialogColumns(this.state.screenName);
    this.props.getDataSparepartByReceivingPerpage(
      sparepartReceivingId,
      1,
      parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE),
    );
    if (sparepartReceivingId) {
      this.props.getSparepartReceivingById(sparepartReceivingId);
    }
  }

  componentWillReceiveProps(nextProps) {
    // const sparepartReceivingId = this.props.match.params.sparepartReceivingId;
    if (this.props.detailByReceivings !== nextProps.detailByReceivings) {
      this.setState({ detailByReceivings: nextProps.detailByReceivings });
      if (this.props.isCloseModal) {
        this.handleCloseModal();
        this.handleCloseModalCreate();
      }
    }
    // if (this.props.reload !== nextProps.reload) {
    //   this.props.getDataSparepartByReceivingPerpage(
    //     sparepartReceivingId,
    //     1,
    //     parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE)
    //   );
    // }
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

  exportExel = () => {
    downloadExcel(
      `${SCREEN_NAME.SPAREPART_DETAIL_MANAGEMENT.key}TableData`,
      `Quản lý chi tiết vật tư.xlsx`,
      "Data",
      this.props.displayColumnInfos,
      `Quản lý chi tiết vật tư`,
      this.props.dataItems,
    );
  };

  onClickSetup = () => {
    this.setState({
      isShowSetupModal: true,
    });
  };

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

  handleOpenModalCreate() {
    this.setState({
      isShowModalCreate: !this.state.isShowModalCreate,
    });
  }

  handleCloseModalCreate() {
    this.setState({
      isShowModalCreate: false,
    });
  }

  onClickEdit(item) {
    this.setState({
      modalData: item,
      isShowModal: true,
      modalStatus: "edit",
    });
  }

  handleCloseSetupModal = () => {
    this.setState({
      isShowSetupModal: false,
    });
  };

  changePageData = (pageNo) => {
    const sparepartReceivingId = this.props.match.params.sparepartReceivingId;
    this.props.getDataSparepartByReceivingPerpage(
      sparepartReceivingId,
      pageNo,
      parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE),
    );
  };

  convertNumberToTypeInterger = (item) => {
    if (item || item === 0) {
      if (item === 0) return 0;
      return parseInt(item);
    } else {
      return null;
    }
  };

  convertNumberToTypeFloat = (item) => {
    if (item || item === 0) {
      if (item === 0) return 0;
      return parseFloat(item);
    } else {
      return null;
    }
  };

  onHandleSubmit(payload) {
    const depreciationBackDate = payload.DepreciationBackDate
      ? parseFloat(payload.DepreciationBackDate)
      : 0;
    const exportBackPrice =
      payload.ExportBackPrice === "0"
        ? 0
        : convertToNumber(payload.ExportBackPrice);
    const exportPrice = numberOf(payload.ExportPrice);
    const CustomerId = getValue(payload.CustomerId);
    const Status = payload.Status.value ? payload.Status.value : payload.Status;
    const movedOdometerIndex = this.convertNumberToTypeInterger(
      payload.MovedOdometerIndex,
    );
    const lifeSpan = this.convertNumberToTypeFloat(payload.LifeSpan);
    const usagePercent = this.convertNumberToTypeFloat(payload.UsagePercent);

    const dataSubmit = {
      ...payload,
      DepreciationDate: 0,
      DepreciationBackDate: depreciationBackDate,
      ExportBackPrice: exportBackPrice,
      ExportPrice: exportPrice,
      CarId: 0,
      CustomerId: CustomerId,
      Status,
      MovedOdometerIndex: movedOdometerIndex,
      UsedTime: 0,
      LifeSpan: lifeSpan,
      UsagePercent: usagePercent,
    };
    // console.log('payload', dataSubmit);
    const sparepartReceivingId = this.props.match.params.sparepartReceivingId;
    this.props.updateDataSparepartDetail(dataSubmit).then(() => {
      this.props.getDataSparepartByReceivingPerpage(
        sparepartReceivingId,
        1,
        parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE),
      );
    });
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

  renderHeader() {
    return (
      <div>
        <Row>
          <Col md="3" xs="3">
            <HeaderCardTitleAndZoom title="Quản lý chi tiết vật tư" />
          </Col>
          <Col md="9" xs="9">
            <div className="d-flex" style={{ float: "right" }}>
              <Button
                color="secondary"
                className="btn"
                onClick={this.exportExel}
              >
                <i
                  className="fa fa-file-excel"
                  aria-hidden="true"
                  style={{ color: "green" }}
                ></i>{" "}
                Excel
              </Button>
              <Button
                color="secondary"
                className="btn"
                onClick={this.onClickSetup}
              >
                <i className="fa fa-cog" aria-hidden="true"></i> Cài đặt
              </Button>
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
          screenName="SparepartsDetailsReceiving"
          handleCloseModal={() => this.handleCloseSetupModal()}
        />
      </div>
    );
  }

  renderHeaderTable = () => {
    const { sparepartReceiving, detailByReceivings } = this.props;
    const itemNumberSparepart = detailByReceivings?.length;
    const quantity = sparepartReceiving?.data?.data?.Quantity;
    const isEnableCreateBtn = itemNumberSparepart < quantity;
    return (
      <div>
        <Row className="align-items-center">
          <Col lg={12} md={12} sm={12}>
            <div className="float-right">
              <Button
                type="button"
                color="success"
                onClick={() => this.handleOpenModalCreate()}
                disabled={isEnableCreateBtn ? false : true}
              >
                <i className="fa fa-plus" /> Thêm mới
              </Button>
            </div>
          </Col>
          <Col sm={12} md={12} lg={12} xl={4}>
            <Modal
              isOpen={this.state.isShowModal}
              toggle={() => this.handleOpenModal()}
              className={"modal-primary modal-lg " + this.props.className}
            >
              <ModalHeader toggle={() => this.handleOpenModal()}>
                Cập nhật chi tiết vật tư
              </ModalHeader>
              <ModalBody>
                <MyFormCreateUpdate
                  modalStatus={this.state.modalStatus}
                  defaultValue={this.state.modalData}
                  handleCloseModal={() => this.handleCloseModal()}
                  onHandleSubmit={(payload) => this.onHandleSubmit(payload)}
                />
              </ModalBody>
            </Modal>
          </Col>
        </Row>
      </div>
    );
  };

  convertBodySubmit = (item) => {
    const depreciationBackDate = item.DepreciationBackDate
      ? parseFloat(item.DepreciationBackDate)
      : 0;
    const exportBackPrice =
      item.ExportBackPrice === "0" ? 0 : convertToNumber(item.ExportBackPrice);
    const exportPrice = numberOf(item.ExportPrice);
    const Status = item.Status.value ? item.Status.value : item.Status;
    const movedOdometerIndex = this.convertNumberToTypeInterger(
      item.MovedOdometerIndex,
    );
    const lifeSpan = this.convertNumberToTypeFloat(item.LifeSpan);
    const usagePercent = this.convertNumberToTypeFloat(item.UsagePercent);

    const body = {
      ...item,
      DepreciationDate: 0,
      DepreciationBackDate: depreciationBackDate,
      ExportBackPrice: exportBackPrice,
      ExportPrice: exportPrice,
      CardId: null,
      SparePartId: item.SparePartId,
      SparePartCategoryId: item.SparePart.EquipmentCategoryId,
      SparePartReceivingId: item.Id,
      ImportDate: item.ImportDate,
      CustomerId: item.CustomerId,
      Status,
      MovedOdometerIndex: movedOdometerIndex,
      UsedTime: 0,
      LifeSpan: lifeSpan,
      UsagePercent: usagePercent,
    };
    return body;
  };

  onHandleCreateSubmit(payload) {
    const sparepartReceivingId = this.props.match.params.sparepartReceivingId;
    const serials = payload.Serial ? payload.Serial : [];
    const serialsLength = serials.length;
    let bodyData = [];
    if (serialsLength > 0) {
      serials.forEach((item) => {
        let itemUpdate = { ...this.convertBodySubmit(payload), Serial: item };
        bodyData.push(itemUpdate);
      });
      // console.log('bodyData', bodyData);
      this.props.createDataSparepartDetail(bodyData).then(() => {
        this.props.getDataSparepartByReceivingPerpage(
          sparepartReceivingId,
          1,
          parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE),
        );
      });
    }
  }

  renderFormCreate = () => {
    const { sparepartReceiving, detailByReceivings } = this.props;
    const quantity =
      sparepartReceiving &&
      sparepartReceiving.data &&
      sparepartReceiving.data.data
        ? sparepartReceiving.data.data.Quantity
        : 0;
    const itemNumberSparepart = detailByReceivings
      ? detailByReceivings.length
      : 0;

    return (
      <div>
        <Row className="align-items-center">
          <Col sm={12} md={12} lg={12} xl={4}>
            <Modal
              isOpen={this.state.isShowModalCreate}
              toggle={() => this.handleOpenModalCreate("create")}
              className={"modal-primary modal-lg " + this.props.className}
            >
              <ModalHeader toggle={() => this.handleOpenModalCreate()}>
                Thêm mới chi tiết phụ tùng
              </ModalHeader>
              <ModalBody>
                <MyFormCreateData
                  defaultValue={this.props.sparepartReceiving}
                  quantity={quantity}
                  quantityCreated={itemNumberSparepart}
                  handleCloseModal={() => this.handleCloseModalCreate()}
                  onHandleSubmit={(payload) =>
                    this.onHandleCreateSubmit(payload)
                  }
                />
              </ModalBody>
            </Modal>
          </Col>
        </Row>
      </div>
    );
  };

  onClickDelete(id) {
    const sparepartReceivingId = this.props.match.params.sparepartReceivingId;
    this.props
      .deleteDataSparepartDetail(id)
      .then((res) => {
        this.props.getDataSparepartByReceivingPerpage(
          sparepartReceivingId,
          1,
          parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE),
        );
      })
      .catch((err) => {});
  }

  renderActions(item, i) {
    // let urlLink = `/repair/accessory-management/spareparts-details/history`;
    const disableDeleteBtn = item.Exported === true;
    return (
      <React.Fragment>
        <div className="row justify-content-center">
          {/*<Link to={urlLink}>
            <Button className="button-action mr-1" color="primary">
              <i className="fa fa-info-circle" aria-hidden="true"></i>{' '}
            </Button>
    </Link>*/}
          <Button
            className="button-action mr-1"
            onClick={() => this.onClickEdit(item)}
            color="warning"
          >
            {" "}
            <i className="fa fa-edit" aria-hidden="true"></i>{" "}
          </Button>
          <DeletePopConfirm
            onOk={() => this.onClickDelete(item.Id)}
            onCancel={() => {}}
            button={{ color: "danger" }}
            confirmTitle={"Thông báo"}
            okText={"Xóa"}
            cancelText={"Hủy"}
            okIcon={"fa fa-check"}
            cancelIcon={"fa fa-times"}
            className="button-action"
            disabled={disableDeleteBtn}
          />
        </div>
      </React.Fragment>
    );
  }

  renderStatus(item) {
    let StatusName = item.Status ? item.Status : null;
    switch (StatusName) {
      case 1:
        return (
          <div className="row justify-content-center">
            <Badge color="success"> {"Mới"}</Badge>
          </div>
        );
      case 2:
        return (
          <div className="row justify-content-center">
            <Badge color="secondary"> {"Đã sử dụng"}</Badge>
          </div>
        );
      default:
        return "";
    }
  }

  DepreciationBackDate(DepreciationTime, ImportDate) {
    let ImportDateMomment = moment(ImportDate);
    let DepreciationDate = ImportDateMomment.add(
      convertToNumber(DepreciationTime),
      "months",
    );
    let result = differenceInCalendarMonths(
      new Date(DepreciationDate),
      new Date(),
    );
    return result < 0 ? 0 : result;
  }

  renderTableContent() {
    const { loading, detailByReceivings, sparepartReceiving } = this.props;
    const dataRender =
      detailByReceivings &&
      detailByReceivings.length > 0 &&
      this.props.pagination &&
      sparepartReceiving
        ? detailByReceivings
        : [];
    return (
      <React.Fragment>
        <CustomizeTable
          id={`${SCREEN_NAME.SPAREPART_DETAIL_MANAGEMENT.key}TableData`}
          hover
          bordered
          striped
          responsive
          loading={loading}
          ref={this.table}
          pageSize={PAGE_SIZE}
          column={this.props.columns}
          className="max-content-carmanage"
          pagination={{
            customizable:
              detailByReceivings.length === 0 ||
              loading ||
              this.props.pagination.totalPage <= 1
                ? true
                : false,
            total: this.props.pagination.totalRecord,
            current: this.props.pagination.pageNo,
            onChange: (e) => this.changePageData(e),
          }}
          dataSource={dataRender.map((item, i) => {
            return {
              ...item,
              STT:
                i +
                1 +
                parseInt(this.props.pagination.pageSize) *
                  (this.props.pagination.pageNo - 1),
              SparepartType:
                item.EquipmentCategory && item.EquipmentCategory.Name
                  ? item.EquipmentCategory.Name
                  : "",
              DepreciationTime:
                item.DepreciationDate !== undefined &&
                item.DepreciationDate !== null
                  ? item.DepreciationDate
                  : "",
              //   RemainTime:
              //     item.DepreciationDate !== undefined && item.DepreciationDate !== null
              //       ? this.DepreciationBackDate(item.DepreciationDate, item?.SparePartReceiving?.SupplementDate)
              //       : '',
              RemainTime: item.DepreciationBackDate
                ? item.DepreciationBackDate
                : "",
              LicensePlate: "",
              Status: this.renderStatus(item),
              ExportPrice:
                item.ExportPrice !== undefined && item.ExportPrice !== null
                  ? fommatCurrency(item.ExportPrice)
                  : "",
              RemainPrice:
                item.ExportBackPrice !== undefined &&
                item.ExportBackPrice !== null
                  ? fommatCurrency(item.ExportBackPrice)
                  : "",
              // Seller: item.Provider ? item.Provider : '',
              ImportDate:
                item.SparePartReceiving &&
                item.SparePartReceiving.SupplementDate
                  ? formmatDateToDDMMYYYYY(
                      item.SparePartReceiving.SupplementDate,
                    )
                  : "",
              Provider:
                sparepartReceiving?.data?.data?.CustomerInfo?.CustomerName ??
                "",
              Export:
                item && item.Exported === true
                  ? "Đã xuất kho"
                  : "Chưa xuất kho",
              MovedOdometerIndex:
                item.MovedOdometerIndex || item.MovedOdometerIndex === 0
                  ? item.MovedOdometerIndex
                  : "",
              UsedTime:
                item.UsedTime || item.UsedTime === 0 ? item.UsedTime : "",

              Action: this.renderActions(item, i),
            };
          })}
          allowSelection
        />
      </React.Fragment>
    );
  }

  render() {
    return (
      <div>
        {" "}
        <Row>
          <Col xl={12}>
            <Card>
              <CardHeader>{this.renderHeader()}</CardHeader>
              <CardBody>
                {/* setup */}
                {this.renderSetupDialog()}
                {this.renderShowAlert()}

                {/* header table */}
                {this.renderHeaderTable()}
                {this.renderFormCreate()}

                {/* content table */}
                {this.renderTableContent()}
              </CardBody>
            </Card>
          </Col>
        </Row>
      </div>
    );
  }
}

const mapStateToProps = (state) => {
  return {
    ...state,
    columns: state.setupDialogStore.displayColumns,
    detailByReceivings: state.sparepartDetailStore.detailByReceivings,
    pagination: state.sparepartDetailStore.pagination,
    isCloseModal: state.sparepartDetailStore.isCloseModal,
    reload: state.sparepartDetailStore.reload,
    loading:
      state.sparepartDetailStore.loading ||
      state.ImportSparePartStore.isLoading,
    isShowMessage: state.sparepartDetailStore.isShowMessage,
    // || state.ImportSparePartStore.isMsg,
    typeMessage:
      state.sparepartDetailStore.typeMessage ||
      state.ImportSparePartStore.typeMessage,
    message:
      state.sparepartDetailStore.message || state.ImportSparePartStore.msg,
    sparepartReceiving: state.ImportSparePartStore.sparepartReceiving,
    displayColumnInfos: state.setupDialogStore.displayColumnInfos,
    dataItems: state.settingInfoStore.dataItems,
  };
};
const mapDispatchToProps = (dispatch) => {
  return {
    fetchSetupDialogColumns: (screenName) =>
      dispatch(fetchSetupDialogColumns(screenName)),
    createDataSparepartDetail: (payload) =>
      dispatch(createDataSparepartDetail(payload)),
    updateDataSparepartDetail: (payload) =>
      dispatch(updateDataSparepartDetail(payload)),
    deleteDataSparepartDetail: (payload) =>
      dispatch(deleteDataSparepartDetail(payload)),
    getDataSparepartByReceivingPerpage: (id, pageNo, pageSize) =>
      dispatch(getDataSparepartByReceivingPerpage(id, pageNo, pageSize)),
    updateShowAlert: () => dispatch(updateShowAlert()),
    getSparepartReceivingById: (id) => dispatch(getSparepartReceivingById(id)),
    getSettingInfoByGroupId: (groupId) =>
      dispatch(getSettingInfoByGroupId(groupId)),
  };
};
export default connect(mapStateToProps, mapDispatchToProps)(SparepartsDetails);
