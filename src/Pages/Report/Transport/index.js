import React, { Component } from "react";
import { DateRangePicker } from "react-dates";
import ImageGallery from "react-image-gallery";
import { connect } from "react-redux";
import Select from "react-select";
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
  Row,
} from "reactstrap";
import { getSettingInfoByGroupId } from "actions/settingInfo.js";
import { fetchSetupDialogColumns } from "actions/setupDialogAction.js";
import {
  actionGetTruckingFeePerPage,
  actionSearchByFieldTruckingFee,
  actionSearchTruckingFee,
} from "actions/truckingfee";
import { downloadExcel } from "commons/exportUtils.js";
import { formatNumberToReadableString } from "commons/MathUtils";
import { getDefaultBrowserDateFormatString, isNull } from "commons/utils";
import HearderCardTitleAndZoom from "containers/HeaderCardTitleAndZoom";
import moment from "moment";
import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";
import SetupDialog from "views/SetupDialog";

import {
  styleWithCard,
  styleWithScrollTable,
} from "../../../../const/styleConstant";

import "react-dates/initialize";
import "react-dates/lib/css/_datepicker.css";
import "react-image-gallery/styles/css/image-gallery.css";
import "./react_dates_overrides.css";
import "./style.css";

pdfMake.vfs = pdfFonts;
const CustomizeTable = React.lazy(
  () => import("../../../views/CustomizeTable/CustomizeTable"),
);
const PAGE_SIZE = parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE);

const images = [
  "//placekitten.com/1500/500",
  "//placekitten.com/4000/3000",
  "//placekitten.com/800/1200",
  "//placekitten.com/1500/1500",
];
const images2 = [
  {
    original: "https://picsum.photos/id/1018/1000/600/",
    thumbnail: "https://picsum.photos/id/1018/250/150/",
  },
  {
    original: "https://picsum.photos/id/1015/1000/600/",
    thumbnail: "https://picsum.photos/id/1015/250/150/",
  },
  {
    original: "https://picsum.photos/id/1019/1000/600/",
    thumbnail: "https://picsum.photos/id/1019/250/150/",
  },
];

const fieldSearchOptions = [
  {
    label: "Mã lô",
    value: "ConsignmentCode",
  },
  {
    label: "Số cont",
    value: "ContSerialNo",
  },
  {
    label: "Số xe",
    value: "LicencePlate",
  },
  {
    label: "Khách hàng",
    value: "Customer",
  },
];

class TransportReport extends Component {
  constructor(props) {
    super(props);
    this.state = {
      screenName: "TransportReport",
      isShowSetupModal: false,
      searchPayload: {
        value: "",
        field: "",
        startDate: null,
        endDate: null,
      },
      isDisplaySearchField: false,
      photoIndex: 0,
      isOpen: false,
      dataModal: {},
      dataEquipmentInterchangeReceipt: [],
    };
  }
  componentDidMount() {
    this.props.fetchSetupDialogColumns("TransportReport");
    this.props.getTruckingFeePerPage(1, PAGE_SIZE);
    this.props.getSettingInfoByGroupId(2);
  }
  UNSAFE_componentWillReceiveProps() {}

  changePageData = (pageNo) => {
    // change page data
    this.onSearch(pageNo);
  };

  toFloat(number) {
    const result = Number(parseFloat(number).toFixed(2));
    return !isNaN(result) ? result : null;
  }
  sumContractBulkUnitPrice = (item) => {
    let result = 0;
    const arr = item.ListAddingFee ? item.ListAddingFee : [];
    arr.forEach((element) => {
      if (!element.IsCancel) {
        result = result + element.ContractTransportFeePrice;
      }
    });
    return result;
  };

  renderContSerialNo(cont1, cont2) {
    let result = [];
    if (cont1 && cont1.ContSerialNo) result.push(cont1.ContSerialNo);
    if (cont2 && cont2.ContSerialNo) result.push(cont2.ContSerialNo);
    return result;
  }

  renderContCategory(cont1, cont2) {
    let result = [];
    if (cont1 && cont1.ContCategory && cont1.ContCategory.Abbr)
      result.push(cont1.ContCategory.Abbr);
    if (cont2 && cont2.ContCategory && cont2.ContCategory.Abbr)
      result.push(cont2.ContCategory.Abbr);
    return result;
  }

  renderLossWeight(deliveryWeight, receiveWeight) {
    if (isNull(deliveryWeight) || isNull(receiveWeight)) return null;
    return this.toFloat(receiveWeight) - this.toFloat(deliveryWeight);
  }

  openLightBox(item) {
    const dataImages = item.EquipmentInterchangeReceipt
      ? item.EquipmentInterchangeReceipt.split(",")
      : [];
    const preUrrl = import.meta.env.REACT_APP_HOST_URL + "/";
    const dataImagesGallety = (dataImages || []).map((item) => {
      return {
        original: `${preUrrl + item}`,
        thumbnail: `${preUrrl + item}`,
      };
    });
    this.setState({
      isOpen: true,
      dataModal: item,
      dataEquipmentInterchangeReceipt: dataImagesGallety,
    });
  }

  renderTableData() {
    const { loading, listPerPage, pagination, columns } = this.props;
    const dataSources =
      listPerPage && listPerPage.length > 0 && pagination ? listPerPage : [];

    return (
      <React.Fragment>
        <CustomizeTable
          bordered
          responsive
          ref={this.table}
          id={`${this.state.screenName}TableData`}
          dataSource={dataSources.map((item, i) => {
            return {
              ...item,
              STT: pagination.pageNo
                ? i + 1 + PAGE_SIZE * (pagination.pageNo - 1)
                : i + 1,
              ConsignmentCode:
                item.Consignment && item.Consignment.ConsignmentCode
                  ? item.Consignment.ConsignmentCode
                  : null,
              DeliveryDate: item.DeliveryDate
                ? moment(item.DeliveryDate).format("DD-MM-YYYY")
                : null,
              Customer:
                item.Consignment &&
                item.Consignment.Customer &&
                item.Consignment.Customer.PreConsignmentCode
                  ? item.Consignment.Customer.PreConsignmentCode
                  : null,
              ShippingLine: item.Consignment?.ShippingLine?.Abbr ?? null,
              VesselNo: item.Consignment?.VesselNo ?? null,
              BillBookingNo:
                item.Consignment && item.Consignment.BillBookingNo
                  ? item.Consignment.BillBookingNo
                  : null,
              Goods:
                item.Consignment &&
                item.Consignment.GoodCategory &&
                item.Consignment.GoodCategory.GoodsCategoryName
                  ? item.Consignment.GoodCategory.GoodsCategoryName
                  : null,
              LicencePlate:
                item.TractorTrailer &&
                item.TractorTrailer.PrePlateNo &&
                item.TractorTrailer.PlateNo
                  ? `${item.TractorTrailer.PrePlateNo} - ${item.TractorTrailer.PlateNo}`
                  : null,
              Route:
                item.StartingPoint &&
                item.StartingPoint.Address &&
                item.Destination &&
                item.Destination.Address
                  ? `${item.StartingPoint.Address} - ${item.Destination.Address}`
                  : null,
              ContSerialNo: this.renderContSerialNo(
                item.ContSerialNo1,
                item.ContSerialNo2,
              ),
              ContCategory: this.renderContCategory(
                item.ContSerialNo1,
                item.ContSerialNo2,
              ),
              LossWeight: this.renderLossWeight(
                item.DeliveryWeight,
                item.ReceiveWeight,
              ),
              ContractBulkUnitPrice:
                item.ContractBulkUnitPrice !== undefined &&
                item.ContractBulkUnitPrice !== null
                  ? formatNumberToReadableString(item.ContractBulkUnitPrice)
                  : "",
              TruckingFeeContract:
                item.TruckingFeeContract !== undefined &&
                item.TruckingFeeContract !== null
                  ? formatNumberToReadableString(item.TruckingFeeContract)
                  : "",
              RentedTruckingFee:
                item.RentedTruckingFee || item.RentedTruckingFee === 0
                  ? formatNumberToReadableString(item.RentedTruckingFee)
                  : "",
              TruckingFee:
                item.TruckingFee || item.TruckingFee === 0
                  ? formatNumberToReadableString(item.TruckingFee)
                  : "",
              Diff:
                item.Diff || item.Diff === 0
                  ? formatNumberToReadableString(item.Diff)
                  : "",
              CollectionIncurred:
                item.CollectionIncurred || item.CollectionIncurred === 0
                  ? formatNumberToReadableString(item.CollectionIncurred)
                  : "",
              CostIncurred:
                item.CostIncurred || item.CostIncurred === 0
                  ? formatNumberToReadableString(item.CostIncurred)
                  : "",

              ContractTransportFeePrice: this.sumContractBulkUnitPrice(item),
              EquipmentInterchangeReceipt: item.EquipmentInterchangeReceipt ? (
                <div className="button-receipt">
                  <Button
                    color="success"
                    onClick={() => this.openLightBox(item)}
                  >
                    <i className="far fa-images"></i>
                  </Button>
                </div>
              ) : null,
            };
          })}
          pageSize={PAGE_SIZE}
          column={columns}
          className={styleWithScrollTable("max-content-carmanage")}
          loading={loading}
          pagination={{
            customizable:
              listPerPage.length === 0 || loading || pagination.totalPage <= 1
                ? true
                : false,
            total:
              pagination && pagination.totalRecord ? pagination.totalRecord : 0,
            current: pagination && pagination.pageNo ? pagination.pageNo : 0,
            onChange: (e) => this.changePageData(e),
          }}
          allowSelection
        />
      </React.Fragment>
    );
  }
  handleCloseSetupModal = () => {
    this.setState({
      isShowSetupModal: false,
    });
  };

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

  onClickSetup = () => {
    this.setState({
      isShowSetupModal: true,
    });
  };

  exportExel() {
    downloadExcel(
      `${this.state.screenName}TableData`,
      `BÁO CÁO VẬN CHUYỂN.xlsx`,
      "Data",
      this.props.columnInfos,
      "Báo cáo vận chuyển",
      this.props.dataItems,
    );
  }

  renderCardHeader() {
    return (
      <div>
        <Row className="mb-1">
          <Col md="3" xs="3">
            <HearderCardTitleAndZoom title="Báo cáo vận chuyển" />
          </Col>
          <Col md="9" xs="9">
            <div className="d-flex" style={{ float: "right" }}>
              <Button
                color="secondary"
                className="btn"
                onClick={() => this.exportExel()}
              >
                <i
                  className="fa fa-file-excel"
                  aria-hidden="true"
                  style={{ color: "green" }}
                />{" "}
                Excel
              </Button>

              <Button
                color="secondary"
                className="btn"
                onClick={this.onClickSetup}
              >
                <i className="fa fa-cog" aria-hidden="true" /> Cài đặt
              </Button>
            </div>
          </Col>
        </Row>
      </div>
    );
  }

  onSearch(pageNo) {
    const { startDate, endDate, field, value } = this.state.searchPayload;
    const startDateString = startDate ? startDate.format("YYYY-MM-DD") : "";
    const endDateString = endDate ? endDate.format("YYYY-MM-DD") : "";
    if (value === "" && startDateString === "" && endDateString === "") {
      this.props.getTruckingFeePerPage(pageNo, PAGE_SIZE);
      return;
    }
    this.props.searchByFieldTruckingFee(
      field,
      value,
      startDateString,
      endDateString,
      pageNo,
      PAGE_SIZE,
    );
  }

  onChangeSearchValue = (e) => {
    const value = e.target.value;
    this.setState({
      searchPayload: {
        ...this.state.searchPayload,
        value: value,
      },
    });
  };

  onTextSearchKeyUp = (event) => {
    if (event.key === "Enter") {
      this.onSearch(1);
    }
  };

  onChangeFieldSearch(item) {
    if (item) {
      if (item.value != this.state.searchPayload.field)
        this.setState({
          isDisplaySearchField: true,
          searchPayload: {
            ...this.state.searchPayload,
            field: item.value,
            value: "",
          },
        });
    } else {
      this.setState({
        isDisplaySearchField: false,
        searchPayload: {
          ...this.state.searchPayload,
          field: "",
          value: "",
        },
      });
    }
  }
  onHandleDateChange(startDate, endDate) {
    // const startDateString = startDate ? startDate.format('YYYY-MM-DD') : null;
    // const endDateString = endDate ? endDate.format('YYYY-MM-DD') : null;
    const currentSearchPayload = this.state.searchPayload;
    this.setState({
      searchPayload: {
        ...currentSearchPayload,
        startDate: startDate,
        endDate: endDate,
      },
    });
  }

  renderHeaderTable = () => {
    return (
      <div>
        <Row className="align-items-center" form>
          <Col lg={5} md={6} sm={9}>
            <InputGroup>
              <InputGroupAddon className="searchTextIcon" addonType="prepend">
                <InputGroupText>
                  <i className="fa fa-calendar"></i>
                </InputGroupText>
              </InputGroupAddon>
              <DateRangePicker
                startDate={this.state.searchPayload.startDate}
                startDatePlaceholderText="Từ ngày"
                startDateId="startDate"
                endDate={this.state.searchPayload.endDate}
                endDatePlaceholderText="Đến ngày"
                endDateId="endDate"
                onDatesChange={({ startDate, endDate }) =>
                  this.onHandleDateChange(startDate, endDate)
                }
                focusedInput={this.state.focusedInput}
                onFocusChange={(focusedInput) =>
                  this.setState({ focusedInput })
                }
                isOutsideRange={(day) => false}
                displayFormat={() => getDefaultBrowserDateFormatString()}
                enableOutsideDays
                minimumNights={0}
                showClearDates
              />
            </InputGroup>
          </Col>
          <Col lg={3} md={3} sm={6} style={{ marginLeft: -70 }}>
            <Select
              placeholder={"Chọn trường tìm kiếm"}
              // value={this.state.searchValue}
              onChange={(value) => this.onChangeFieldSearch(value)}
              options={fieldSearchOptions}
              // isMulti
              isClearable
            />
          </Col>
          {this.state.isDisplaySearchField === true && (
            <Col lg={3} md={3} sm={6}>
              <Input
                type="text"
                value={this.state.searchPayload.value}
                placeholder="Nhập thông tin tìm kiếm"
                onChange={(e) => this.onChangeSearchValue(e)}
                onKeyUp={(e) => this.onTextSearchKeyUp(e)}
              />
            </Col>
          )}
          <InputGroupAddon addonType="prepend">
            <Button
              type="button"
              color="primary"
              onClick={() => this.onSearch(1)}
            >
              <i className="fa fa-search" /> Tìm kiếm
            </Button>
          </InputGroupAddon>
        </Row>
      </div>
    );
  };
  closeBox() {
    this.setState({
      isOpen: false,
    });
  }

  renderEquipmentInterchangeReceipt() {
    const { isOpen, photoIndex, dataModal, dataEquipmentInterchangeReceipt } =
      this.state;
    const isEmpty = !dataEquipmentInterchangeReceipt.length;
    return (
      <>
        <Row className="align-items-center">
          <Col sm={12}>
            <Row className="mt-1">
              <Col sm={12} md={12} lg={12} xl={4}>
                <Modal
                  isOpen={this.state.isOpen}
                  toggle={() => this.closeBox()}
                  className={"modal-primary modal-lg " + this.props.className}
                >
                  <ModalBody>
                    <div style={{ minHeight: 200 }}>
                      <ImageGallery
                        items={dataEquipmentInterchangeReceipt}
                        showPlayButton={false}
                        showFullscreenButton={false}
                        showBullets={true}
                        showIndex={!isEmpty}
                      />
                      {isEmpty ? (
                        <div className="gallery-empty">
                          Không có phơi phiếu nào
                        </div>
                      ) : null}
                    </div>
                  </ModalBody>
                </Modal>
              </Col>
            </Row>
          </Col>
        </Row>
      </>
    );
  }

  render() {
    return (
      <div>
        {this.renderEquipmentInterchangeReceipt()}
        <Row>
          <Col>
            <Card className={styleWithCard()}>
              {this.renderSetupDialog()}

              <CardHeader>{this.renderCardHeader()}</CardHeader>

              <CardBody>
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
  loading: state.settingInfoStore.loading || state.setupDialogStore.loading,
  columns: state.setupDialogStore.displayColumns,
  pagination: state.truckingFeeStore.truckingFee.pagination,
  listPerPage: state.truckingFeeStore.truckingFee.data,
  dataItems: state.settingInfoStore.dataItems,
  columnInfos: state.setupDialogStore.displayColumnInfos,
});

const mapDispatchToProps = (dispatch) => {
  return {
    fetchSetupDialogColumns: (screenName) =>
      dispatch(fetchSetupDialogColumns(screenName)),
    getTruckingFeePerPage: (pageNo, pageSize) =>
      dispatch(actionGetTruckingFeePerPage(pageNo, pageSize)),
    searchTruckingFee: (value, pageNo, pageSize) =>
      dispatch(actionSearchTruckingFee(value, pageNo, pageSize)),
    getSettingInfoByGroupId: (groupId) =>
      dispatch(getSettingInfoByGroupId(groupId)),
    searchByFieldTruckingFee: (
      field,
      value,
      startDate,
      endDate,
      pageNo,
      pageSize,
    ) =>
      dispatch(
        actionSearchByFieldTruckingFee(
          field,
          value,
          startDate,
          endDate,
          pageNo,
          pageSize,
        ),
      ),
  };
};

export default connect(mapStateToProps, mapDispatchToProps)(TransportReport);
