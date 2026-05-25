import React, { Component } from "react";
import { DateRangePicker } from "react-dates";
import { connect } from "react-redux";
import { toast } from "react-toastify";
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
  ModalHeader,
  Row,
} from "reactstrap";
import {
  actionGetOrderManagementInputByID,
  actionGetRouteByStartAndEnd,
  createTruckingPlanWorking,
  exportExcel,
  fetchAllRouteAddresses,
  fetchImageEmail,
  getTruckingPlanCommand,
  sendEmail,
  setCloseEmailModal,
  setOpenEmailModal,
  updateInfoVAT,
} from "actions";
import { updateCompanyPaidWeightLoss } from "actions/driverSalaryInfo";
import { getSettingInfoByGroupId } from "actions/settingInfo.js";
import { fetchSetupDialogColumns } from "actions/setupDialogAction.js";
import {
  actionGetTruckingFeePerPage,
  actionSearchByFieldTruckingFeeSortOldToNew,
  actionSearchByFieldTruckingFeeSortOldToNewAll,
  actionSearchTruckingFee,
} from "actions/truckingfee";
import { downloadExcel } from "commons/exportUtils.js";
import { downloadExcelAll } from "commons/exportUtilsAll";
import { convertToNumber } from "commons/formatedNumber";
import { GetAllDataDowload } from "commons/GetAllDataDowload";
import { formatNumberToReadableString } from "commons/MathUtils";
import {
  formmatDateToDDMMYYYYY,
  getFileByUrlAndConvertToBase64,
  isNull,
  mapValueToFieldReport,
} from "commons/utils";
import {
  IS_PRIMARY_COMPANY,
  TIME_SHOW_ALERT_MESS,
  WORKING_GROUP_CUS_ID,
  WORKING_PRIORITY_NORMAL_ID,
  WORKING_STATUS_NEW_ID,
  WORKING_TYPE_SETTLEMENT_ID,
} from "const/common";
import { styleWithCard, styleWithScrollTableV2 } from "const/styleConstant";
import HearderCardTitleAndZoom from "containers/HeaderCardTitleAndZoom";
import httpClient from "HttpClient";
import moment from "moment";
import { QUOTATION_LIST_NOTIFICATION_TOAST } from "Pages/Repair/PurchasingAndQuotation/components";
import { ALL_FIELDS } from "Pages/WorkingManagement/constants";
import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";
import InputTable from "views/ContentEdit/InputTable";
import CustomizePaginationNew from "views/CustomizePaginationNew";
import GalleryImage from "views/GalleryImage/index";
import { toastError } from "views/renderToast";
import SetupDialog from "views/SetupDialog";
import { CustomBtn } from "views/UtitButton/CustomBtn";

import EmailReceipt from "./form/emailForm";
import MyForm from "./form/form";
import PrintDriverPlan, {
  ChargeNormDefault,
  createDocDefinitionDriverPlan,
  createMultiDocDefinitionDriverPlan,
  getRouteByAddingFee,
  OilNormMoreDefault,
} from "./utils";

import "react-dates/initialize";
import "react-dates/lib/css/_datepicker.css";
import "react-image-gallery/styles/css/image-gallery.css";
import "./react_dates_overrides.css";
import "./style.css";
import { EditOutlined, FileOutlined, MailOutlined, PrinterOutlined, SettingOutlined } from '@ant-design/icons';
import { Tooltip } from "antd";

pdfMake.vfs = pdfFonts;
const CustomizeTable = React.lazy(
  () => import("../../../views/CustomizeTable/CustomizeTable"),
);
const PAGE_SIZE = parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE);

// const images = [
//   '//placekitten.com/1500/500',
//   '//placekitten.com/4000/3000',
//   '//placekitten.com/800/1200',
//   '//placekitten.com/1500/1500'
// ];
// const images2 = [
//   {
//     original: 'https://picsum.photos/id/1018/1000/600/',
//     thumbnail: 'https://picsum.photos/id/1018/250/150/'
//   },
//   {
//     original: 'https://picsum.photos/id/1015/1000/600/',
//     thumbnail: 'https://picsum.photos/id/1015/250/150/'
//   },
//   {
//     original: 'https://picsum.photos/id/1019/1000/600/',
//     thumbnail: 'https://picsum.photos/id/1019/250/150/'
//   }
// ];

// const fieldSearchOptions = [
//   //   {
//   //     label: 'Mã lô',
//   //     value: 'ConsignmentCode'
//   //   },
//   //   {
//   //     label: 'Số cont',
//   //     value: 'ContSerialNo'
//   //   },
//   {
//     label: 'Số xe',
//     value: 'LicencePlate'
//   },
//   {
//     label: 'Khách hàng',
//     value: 'Customer'
//   }
// ];

class TransportReport extends Component {
  constructor(props) {
    super(props);
    this.state = {
      screenName: "ReceiptManagement",
      isShowSetupModal: false,
      searchPayload: {
        value: "",
        field: "",
        startDate: moment(),
        endDate: moment(),
      },
      isDisplaySearchField: false,
      photoIndex: 0,
      isOpen: false,
      dataModal: {},
      dataEquipmentInterchangeReceipt: [],
      isShowModal: false,
      modalUD: {},
      isPrint: false,
      itemPrint: null,
      dataRoute: [],
      consignmentDetail: {},
      searchImage: {
        startDate: moment().startOf("M"),
        endDate: moment(),
        page: 1,
      },
      selectedDriverPLan: [],
      searchValues: {
        Customer: null,
        LicencePlate: null,
      },
      stampDataUrl: null,
      isLoading: false,
      allAddressesById: {},
      dataItems: [],
    };
  }
  componentDidMount() {
    this.props.fetchSetupDialogColumns("ReceiptManagement").then((res) => {
      this.onSearch();
    });
    this.props.getSettingInfoByGroupId(2).then((res) => {
      this.setState({ dataItems: res?.value?.data?.data ?? [] });
    });
    this.props.fetchAllRouteAddresses();
    // this.props.getAllMoocs();
  }
  UNSAFE_componentWillReceiveProps(nextProps) {
    if (
      this.props.dataItems !== nextProps.dataItems &&
      nextProps.dataItems?.length
    ) {
      let imageUrl = mapValueToFieldReport(
        nextProps.dataItems,
        "Receipt_Management_Signature_Image_Url",
      );
      imageUrl = imageUrl
        ? import.meta.env.REACT_APP_HOST_URL + "/" + imageUrl
        : imageUrl;
      getFileByUrlAndConvertToBase64(imageUrl, (dataUrl) =>
        this.setState({ stampDataUrl: dataUrl }),
      );
    }
    if (this.props.allAddresses !== nextProps.allAddresses) {
      const allAddressesById = {};
      nextProps.allAddresses.forEach((address) => {
        allAddressesById[address.Id] = address;
      });
      this.setState({ allAddressesById });
    }
  }

  onClickEdit(item) {
    this.setState({
      modalUD: item,
      isShowModal: true,
    });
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

  changePageData = (pageNo, pageSize) => {
    // change page data
    this.onSearch(pageNo, pageSize);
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
      const splitUrl = item.split("\\");
      const Name = splitUrl[splitUrl.length - 1];
      return {
        original: `${preUrrl + item}`,
        thumbnail: `${preUrrl + item}`,
        src: `${preUrrl + item}`,
        alt: Name,
      };
    });
    this.setState({
      isOpen: true,
      dataModal: item,
      dataEquipmentInterchangeReceipt: dataImagesGallety,
    });
  }

  onHandleSubmit(payload) {
    const data = {
      Id: payload.Id,
      EIRReceiveDate: payload?.EIRReceiveDate ?? "",
      EIRReceiverNotice: payload?.EIRReceiverNotice ?? "",
    };
    httpClient
      .put("/TruckingFee/updateEIR", data)
      .then((res) => {
        this.onSearch(1);
        toast.info("Cập nhật thông tin thành công !", {
          position: toast.POSITION.TOP_CENTER,
          autoClose: TIME_SHOW_ALERT_MESS,
        });
        this.handleCloseModal();
      })
      .catch((err) => {
        toast.error("Cập nhật thông tin thất bại", {
          position: toast.POSITION.TOP_CENTER,
          autoClose: TIME_SHOW_ALERT_MESS,
        });
      });
  }

  concatContSerialNo(report) {
    const contSerialNo1 = report?.ContSerialNo1?.ContSerialNo ?? "";
    const contSerialNo2 = report?.ContSerialNo2?.ContSerialNo ?? "";
    const cont = contSerialNo2
      ? contSerialNo1 + " ," + contSerialNo2
      : contSerialNo1;
    return cont;
  }

  renderEditTable() {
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
                <ModalHeader toggle={() => this.handleOpenModal()}>
                  Cập nhật thông tin phơi phiếu
                </ModalHeader>
                <ModalBody>
                  <MyForm
                    defaultValue={this.state.modalUD}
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
  onClickMultiPrint = () => {
    const dataExtend = {
      employee: this.props.employeeFullName,
      stampDataUrl: this.state.stampDataUrl,
      pageBreakAfter: true,
      allAddressesById: this.state.allAddressesById,
    };
    const docDefinition = createMultiDocDefinitionDriverPlan(
      this.state.selectedDriverPLan,
      this.state.dataItems,
      dataExtend,
    );
    pdfMake.createPdf(docDefinition).print();
  };
  onPrintDriverPlanNotVat = (payload, itemPrint) => {
    const { employeeFullName } = this.props;
    const { dataItems } = this.state;
    const dataExtend = {
      employee: employeeFullName,
      stampDataUrl: this.state.stampDataUrl,
      allAddressesById: this.state.allAddressesById,
    };
    const docDefinition = createDocDefinitionDriverPlan(
      itemPrint,
      dataItems,
      payload,
      dataExtend,
    );
    pdfMake.createPdf(docDefinition).print();
    this.setState({ isPrint: false });
  };
  onPrintDriverPlanHaveVat = (payload) => {
    if (payload.typePrint) {
      const { itemPrint, stampDataUrl, dataItems } = this.state;
      const { employeeFullName } = this.props;
      const dataExtend = {
        employee: employeeFullName,
        stampDataUrl,
        allAddressesById: this.state.allAddressesById,
      };
      const docDefinition = createDocDefinitionDriverPlan(
        itemPrint,
        dataItems,
        payload,
        dataExtend,
      );
      pdfMake.createPdf(docDefinition).print();
      this.setState({ isPrint: false });
    } else {
      payload.ChargeNorm = convertToNumber(payload.ChargeNorm);
      payload.OilNormMore = convertToNumber(payload.OilNormMore);
      this.props
        .updateInfoVAT(payload)
        .then(() => {
          this.setState({ isPrint: false });
          this.onSearch(1);
          toast.info("Cập nhật dữ liệu thành công", {
            position: toast.POSITION.TOP_CENTER,
            autoClose: TIME_SHOW_ALERT_MESS,
          });
        })
        .catch((err) => {
          toast.error("Đã xảy ra lỗi", {
            position: toast.POSITION.TOP_CENTER,
            autoClose: TIME_SHOW_ALERT_MESS,
          });
        });
    }
  };
  onClickOpenPrintPdf = (item, index) => {
    if (item.Consignment.Vat) {
      this.setState({
        isPrint: true,
        itemPrint: { ...item, index },
      });
    } else {
      this.onPrintDriverPlanNotVat({ typePrint: 1 }, { ...item, index });
    }
  };

  onClickClosePrintModal = () => {
    this.setState({
      isPrint: !this.state.isPrint,
    });
  };
  renderPrintDriverPlanModal() {
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row className="mt-1">
            <Col sm={12} md={12} lg={12} xl={4}>
              <Modal
                backdrop="static"
                isOpen={this.state.isPrint}
                toggle={() => this.onClickClosePrintModal()}
                className={"modal-primary modal-lg " + this.props.className}
              >
                <ModalHeader toggle={() => this.onClickClosePrintModal()}>
                  In lệnh điều xe
                </ModalHeader>
                <ModalBody>
                  <PrintDriverPlan
                    // moocs={this.props.moocs}
                    // record = {this.state.itemPrint}
                    handleCloseModal={() => this.onClickClosePrintModal()}
                    onHandleSubmit={(payload) =>
                      this.onPrintDriverPlanHaveVat(payload)
                    }
                    defaultValue={this.state.itemPrint}
                  />
                  {/* {PrintDriverPlan()} */}
                </ModalBody>
              </Modal>
            </Col>
          </Row>
        </Col>
      </Row>
    );
  }

  onCrateFileDriverPlanNotVat = (payload, itemPrint) => {
    const { employeeFullName } = this.props;
    const { dataItems } = this.state;
    const dataExtend = {
      employee: employeeFullName,
      stampDataUrl: this.state.stampDataUrl,
      allAddressesById: this.state.allAddressesById,
    };
    const docDefinition = createDocDefinitionDriverPlan(
      itemPrint,
      dataItems,
      payload,
      dataExtend,
    );
    return pdfMake.createPdf(docDefinition);
  };
  onAttachPdf = (item) => {
    return this.onCrateFileDriverPlanNotVat({ typePrint: 1 }, item);
  };
  handleApproval = async (item) => {
    let formData = new FormData();
    const DriverPlanCode = item.DriverPlanCode;
    let fileBlob = null;
    const pdfDocGenerator = this.onAttachPdf(item);
    // const pdfDocGenerator = pdfMake.createPdf(docDefinition);
    const wait = (pdfData) =>
      new Promise((resolve) => {
        pdfData.getBlob((blob) => {
          fileBlob = blob;
          resolve();
        });
      });
    await wait(pdfDocGenerator);
    const payload = {
      Subject: "Thanh toán lệnh điều xe " + DriverPlanCode,
      WorkingTypeId: WORKING_TYPE_SETTLEMENT_ID,
      WorkGroupId: WORKING_GROUP_CUS_ID,
      WorkingStatusId: WORKING_STATUS_NEW_ID,
      WorkingPriorityId: WORKING_PRIORITY_NORMAL_ID,
      StartDate: moment().format("YYYY-MM-DD"),
      DueDate: moment().format("YYYY-MM-DD"),
      // files: [fileBlob]
    };

    formData.append("files", fileBlob, `${payload.Subject}.pdf`);
    await ALL_FIELDS.forEach((field) => {
      if (payload[field]) {
        formData.append(field, payload[field]);
      }
    });
    this.props
      .createTruckingPlanWorking(formData, item.Id)
      .then(() => {
        toast.info("Tạo dữ liệu thành công", {
          position: toast.POSITION.TOP_CENTER,
          autoClose: TIME_SHOW_ALERT_MESS,
        });
        this.onSearch(1);
      })
      .catch(() => {
        toast.error("Tạo dữ liệu thất bại", {
          position: toast.POSITION.TOP_CENTER,
          autoClose: TIME_SHOW_ALERT_MESS,
        });
      });
  };

  checkDisplayBtnPrintTruckingPlanReport(item) {
    if (item?.TractorTrailer) {
      return item?.TractorTrailer?.TransportCompanyId === IS_PRIMARY_COMPANY;
    } else {
      return true;
    }
  }
  renderActions(item, index) {
    // Chinhnv remove condition item.HasReceivedTravelFee
    const isDisplayBtnPrintAction =
      this.checkDisplayBtnPrintTruckingPlanReport(item);
    return (
      <React.Fragment>
        <div className="action-btn">
          {isDisplayBtnPrintAction ? (
            <Button
              className="button-action"
              onClick={(event) => this.onClickOpenPrintPdf(item, index)}
            >
              <PrinterOutlined/>
            </Button>
          ) : null}
          <Button
            className="button-action"
            onClick={() => this.onClickEdit(item)}
          >
            <EditOutlined/>
          </Button>
          <Button
            className="button-action"
            onClick={() => this.handleApproval(item, index)}
            disabled={!item.TractorTrailerId}
          >
            <FileOutlined/>
          </Button>
        </div>
      </React.Fragment>
    );
  }

  onClickCheckbox = (data) => {
    const list = [];
    this.props.listPerPage.forEach((record, index) => {
      const itemSelected = data.find((item) => item.Id === record.Id);
      if (itemSelected) {
        list.push({ ...record, index: itemSelected.STT });
      }
    });
    this.setState({ selectedDriverPLan: list });
  };

  handleSubmitInputTable = (payload) => {
    this.props
      .updateCompanyPaidWeightLoss(payload)
      .then(() => {
        this.onSearch(1, false);
        toast.info("Cập nhật dữ liệu thành công!", {
          position: toast.POSITION.TOP_CENTER,
          autoClose: TIME_SHOW_ALERT_MESS,
        });
      })
      .catch(() => {
        toast.error("Cập nhật dữ liệu thất bại!", {
          position: toast.POSITION.TOP_CENTER,
          autoClose: TIME_SHOW_ALERT_MESS,
        });
      });
  };

  mapData(dataSources, pagination) {
    return dataSources.map((item, i) => {
      const STT = pagination
        ? i + 1 + PAGE_SIZE * (pagination.pageNo - 1)
        : i + 1;
      const ConsignmentCode =
        item.Consignment && item.Consignment.ConsignmentCode
          ? item.Consignment.ConsignmentCode
          : null;
      const TruckingDate = formmatDateToDDMMYYYYY(item?.TruckingDate);
      const EIRReceiveDate = formmatDateToDDMMYYYYY(item?.EIRReceiveDate);
      const Customer =
        item.Consignment &&
        item.Consignment.Customer &&
        item.Consignment.Customer.PreConsignmentCode
          ? item.Consignment.Customer.PreConsignmentCode
          : null;
      const LicencePlate =
        item.TractorTrailer &&
        item.TractorTrailer.PrePlateNo &&
        item.TractorTrailer.PlateNo
          ? `${item.TractorTrailer.PrePlateNo} - ${item.TractorTrailer.PlateNo}`
          : null;
      const Route = getRouteByAddingFee(item.ListAddingFee, "RelatedAddress");
      const EquipmentInterchangeReceipt = item.EquipmentInterchangeReceipt ? (
        <div className="button-receipt">
          <Button color="success" onClick={() => this.openLightBox(item)}>
            <i className="far fa-images"></i>
          </Button>
        </div>
      ) : null;
      const HasReceivedTravelFee = pagination ? (
        item.HasReceivedTravelFee ? (
          <div style={{ textAlign: "center" }}>
            <i className="fa fa-check" style={{ color: "green" }}></i>
          </div>
        ) : (
          <div style={{ textAlign: "center" }}>
            <i className="fa fa-times" style={{ color: "red" }}></i>
          </div>
        )
      ) : item.HasReceivedTravelFee ? (
        "v"
      ) : (
        "x"
      );
      const ReceivingTravelFeeDate = item.ReceivingTravelFeeDate
        ? moment(item.ReceivingTravelFeeDate).format("HH:mm DD/MM/yyyy")
        : "";
      item.index = STT;
      const actions = this.renderActions(item, STT);
      const TyreFee = formatNumberToReadableString(item.TyreFee);
      const ApprovalStatus = item.WorkingStatus;
      const TruckingType = item?.Consignment?.TruckingType?.TruckingType || "";
      const Driver = item.Employee;
      const ContSerials = this.concatContSerialNo(item);
      const ChargeNorm =
        item?.Consignment?.ChargeNorm ?? convertToNumber(ChargeNormDefault);
      const OilNormMore = item?.Consignment?.OilNormMore ?? OilNormMoreDefault;
      const Vat = item?.Consignment?.Vat;
      const DistanceTotal =
        (item.LoadDistance || 0) + (item.NonLoadDistance || 0);
      const isOuterCar = item?.TractorTrailer?.TransportCompanyId !== 1;
      const StandardOil = Math.round(item.StandardOil - item.AdditionalOil);
      const dauTieuHaoVat = Math.round(OilNormMore * DistanceTotal);
      const dauTieuHaoNotVat = StandardOil;
      const greater = item.ReceiveWeight
        ? Math.round(item.ReceiveWeight * 100) / 100
        : 0;
      const smaller = item.DeliveryWeight
        ? Math.round(item.DeliveryWeight * 100) / 100
        : 0;
      const LossWeight = Math.round((greater - smaller) * 100) / 100;
      const DriverPaidWeightLoss = LossWeight - item.CompanyPaidWeightLoss;
      const compensationPrice = item?.Consignment?.CompensationPrice ?? 0;
      const DriverPaidLoss = Math.round(
        DriverPaidWeightLoss > 0 ? DriverPaidWeightLoss * compensationPrice : 0,
      );
      let AllowModifyTruckingCompensationPrice = this.props.dataItems?.filter(
        (item) => item.Name === "Allow_Modify_Trucking_Compensason_Price",
      )[0]?.CurrentValue;
      AllowModifyTruckingCompensationPrice =
        AllowModifyTruckingCompensationPrice
          ? parseInt(AllowModifyTruckingCompensationPrice)
          : 0;
      const GoodsTakingDate = formmatDateToDDMMYYYYY(item?.GoodsTakingDate);

      return {
        ...item,
        disabledSelectButton:
          !this.checkDisplayBtnPrintTruckingPlanReport(item),
        STT,
        ConsignmentCode,
        TruckingDate,
        EIRReceiveDate,
        Customer,
        LicencePlate,
        Route,
        EquipmentInterchangeReceipt,
        actions,
        HasReceivedTravelFee,
        ReceivingTravelFeeDate,
        TyreFee,
        ApprovalStatus,
        TruckingType,
        Driver,
        ContSerials,
        Vat,
        GoodsTakingDate,
        OilReality: isOuterCar ? 0 : (item.StandardOil ?? 0),
        OilIncludeVat: isOuterCar
          ? 0
          : Vat
            ? (Math.round(dauTieuHaoVat + item.AdditionalOil) ?? 0)
            : 0,
        TravelAllowanceReality: isOuterCar
          ? 0
          : (formatNumberToReadableString(
              item.TravelAllowance - item.OtherFee,
            ) ?? 0),
        TravelAllowanceIncludeVat: isOuterCar
          ? 0
          : Vat
            ? (formatNumberToReadableString(item.TicketFee + ChargeNorm) ?? 0)
            : 0,
        DeliveryWeight: formatNumberToReadableString(item.DeliveryWeight ?? 0),
        ReceiveWeight: formatNumberToReadableString(item.ReceiveWeight ?? 0),
        WastageRate: item?.Consignment?.WastageRate,
        LossWeight:
          LossWeight > 0 ? formatNumberToReadableString(LossWeight ?? 0) : 0,
        DriverPaidWeightLoss:
          DriverPaidWeightLoss > 0
            ? formatNumberToReadableString(DriverPaidWeightLoss ?? 0)
            : 0,
        DriverPaidLoss: formatNumberToReadableString(DriverPaidLoss ?? 0),
        CompensationPrice: pagination ? (
          <InputTable
            type="Currency"
            value={formatNumberToReadableString(compensationPrice)}
            fieldName="CompensationPrice"
            item={item}
            handleSubmit={this.handleSubmitInputTable}
            disabled={!AllowModifyTruckingCompensationPrice}
          />
        ) : (
          formatNumberToReadableString(compensationPrice)
        ),
        CompanyPaidWeightLoss: pagination ? (
          <InputTable
            type="Currency"
            value={formatNumberToReadableString(item.CompanyPaidWeightLoss)}
            fieldName="CompanyPaidWeightLoss"
            item={item}
            handleSubmit={this.handleSubmitInputTable}
          />
        ) : (
          formatNumberToReadableString(item.CompanyPaidWeightLoss)
        ),
        HasReceivedTravelFeeAmount: formatNumberToReadableString(
          item.HasReceivedTravelFeeAmount,
        ),
      };
    });
  }

  renderTableData() {
    const {
      listPerPage,
      pagination,
      columns,
      isLoading,
      loading,
      isLoadingFetchList,
    } = this.props;
    const dataSources =
      listPerPage && listPerPage.length > 0 && pagination ? listPerPage : [];
    const tableLoading = isLoading;
    return (
      <React.Fragment>
        <CustomizeTable
          bordered
          responsive
          ref={this.table}
          id={`${this.state.screenName}TableData`}
          dataSource={this.mapData(dataSources, pagination)}
          pageSize={PAGE_SIZE}
          column={columns}
          className={styleWithScrollTableV2("max-content-carmanage")}
          loading={isLoadingFetchList}
          pagination={{
            customizable:
              listPerPage.length === 0 ||
              tableLoading ||
              pagination?.totalPage <= 1
                ? true
                : false,
            total:
              pagination && pagination.totalRecord ? pagination.totalRecord : 0,
            current: pagination && pagination.pageNo ? pagination.pageNo : 0,
            onChange: (e) => this.changePageData(e),
          }}
          deleteBulk={{
            field: "Id",
            onClickCheckbox: this.onClickCheckbox,
            isRenderRowDelete: false,
          }}
          striped
          hover
          allowSelection
          filterBy={{
            Customer: "input",
            LicencePlate: "input",
            ContSerials: "input",
            Route: "input",
            ConsignmentCode: "input",

            onSearch: this.setValueSearchAndSearch,
          }}
          summaryBy={{
            label: "Tổng",
            aggregations: this.summaryBy.map((field) => ({
              index: field,
              func: "sum",
            })),
          }}
          columnsFixed={3}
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
  summaryBy = [
    "DeliveryWeight",
    "ReceiveWeight",
    "LossWeight",
    // 'CompanyPaidWeightLoss',
    "DriverPaidWeightLoss",
    "DriverPaidLoss",
    "OilReality",
    "OilIncludeVat",
    "TravelAllowanceReality",
    "TravelAllowanceIncludeVat",
  ];
  exportExel = async () => {
    try {
      this.setState({ disableExcel: true });
      const { params } = this.state;
      const resultsAll = await GetAllDataDowload(
        params,
        this.props?.searchByFieldTruckingFeeAll,
      );

      this.props.exportExcel({
        data: this.mapData(resultsAll),
        displayColumnInfos: this.props.columnInfos,
        sheetName: "Quản lý phơi phiếu",
        title: "Quản lý phơi phiếu",
        companyInfo: this.props.dataItems,
        formulas: this.summaryBy?.reduce((a, v) => ({ ...a, [v]: "sum" }), {}),
      });

      // downloadExcelAll(
      //   this.mapData(resultsAll),
      //   `Quản lý phơi phiếu.xlsx`,
      //   'Data',
      //   this.props.columnInfos,
      //   'Quản lý phơi phiếu',
      //   this.props.dataItems
      // );
      this.setState({ disableExcel: false });
    } catch (err) {
      console.log(err);
      this.setState({ disableExcel: false });
      this.toastError("Lấy dữ liệu thất bại");
    }
  };

  toastError = (msg = this.props.alertMessage) => {
    toastError(this, msg, QUOTATION_LIST_NOTIFICATION_TOAST);
  };

  renderCardHeader() {
    return (
      <div>
        <Row>
          <Col md="6" xs="6">
            <HearderCardTitleAndZoom title="Quản lý phơi phiếu" />
          </Col>
          <Col md="6" xs="6">
            <div className="d-flex" style={{ float: "right" }}>
              <Tooltip title='In lệnh điều xe'>
                <Button
                  className="second-btn"
                  disabled={
                    !this.state.selectedDriverPLan ||
                    !this.state.selectedDriverPLan.length
                  }
                  onClick={(event) => this.onClickMultiPrint("In")}
                >
                  <PrinterOutlined/>
                </Button>
              </Tooltip>
              <Tooltip title="Email">
                <Button
                  className="second-btn"
                  onClick={() => this.onClickMail()}
                >
                  <MailOutlined/>
                </Button>
              </Tooltip>
              <CustomBtn
                disabled={this.state.disableExcel}
                onHandleClick={() => {
                  this.exportExel();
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
  onClickMail = () => {
    // const emailFile = await this.handleCreateDefaultFile();
    // const Email = this.props.consignmentInfos?.Customer?.Email
    //   ? this.props.consignmentInfos.Customer.Email.split(',')
    //   : null;
    this.props.setOpenEmailModal({
      // fileDefaultInfo: emailFile,
      // Subject: 'Thông báo về lô hàng ' + this.props.match?.params?.name || '',
      // Tos: Email ? Email : null
    });
  };

  handelOnPress(e) {
    if (e.key === "Enter") {
      this.onSearch(1);
    }
  }

  onSearch(pageNo = 1, pageSize = PAGE_SIZE) {
    const { startDate, endDate } = this.state.searchPayload;
    const { searchValues } = this.state;
    const startDateString = startDate
      ? moment(startDate).format("YYYY-MM-DD")
      : moment().format("YYYY-MM-DD");
    const endDateString = endDate
      ? moment(endDate).format("YYYY-MM-DD")
      : moment().format("YYYY-MM-DD");
    const params = {
      startDate: startDateString,
      endDate: endDateString,
      ...searchValues,
      page: pageNo,
      pageSize: pageSize,
    };
    // const searchValuesIsNull = Object.keys(searchValues).every((el) => {
    //   isNull(el);
    // });
    // if (searchValuesIsNull && startDateString === '' && endDateString === '') {
    //   this.props.getTruckingFeePerPage(pageNo, PAGE_SIZE);
    //   return;
    // }
    this.props.searchByFieldTruckingFee(params);
    this.setState({ params });
  }

  setValueSearchAndSearch = (data) => {
    this.setState(
      {
        searchValues: {
          ...this.state.searchValues,
          Customer: data.Customer || null,
          LicencePlate: data.LicencePlate || null,
          Route: data.Route || null,
          ContSerials: data.ContSerials || null,
          ConsignmentCode: data.ConsignmentCode || null,
        },
      },
      () => {
        this.onSearch(1);
      },
    );
  };

  onChangeSearchValue = (e) => {
    const value = e.target.value;
    this.setState({
      searchPayload: {
        ...this.state.searchPayload,
        value: value,
      },
    });
  };

  onChangeFieldSearch(item) {
    if (item) {
      if (item.value !== this.state.searchPayload.field)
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
    this.setState(
      {
        searchPayload: {
          ...currentSearchPayload,
          startDate: startDate,
          endDate: endDate,
        },
      },
      () => this.onSearch(1),
    );
  }

  onChangeDate = (date) => {
    const currentSearchPayload = this.state.searchPayload;
    this.setState({
      searchPayload: {
        ...currentSearchPayload,
        startDate: date.target.value,
        endDate: date.target.value,
      },
    });
  };

  renderHeaderTable = () => {
    return (
      <div>
        <Row className="align-items-center mb-3" form>
          <Col lg={12} md={12} sm={12}>
            <InputGroup>
              <InputGroupAddon addonType="prepend">
                <InputGroupText>
                  <i className="fa fa-calendar"></i>
                  <span style={{ fontStyle: "italic", marginLeft: "5px" }}>
                    Ngày xe đi
                  </span>
                </InputGroupText>
              </InputGroupAddon>
              {/* <Input type="date" onChange={this.onChangeDate} value={this.state.searchPayload.startDate} /> */}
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
                displayFormat="DD/MM/YYYY"
                enableOutsideDays
                minimumNights={0}
                showClearDates
              />
            </InputGroup>
          </Col>
          {/* <Col lg={3} md={3} sm={6} >
            <Select
              placeholder={'Chọn trường tìm kiếm'}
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
                onKeyDown={(e) => this.handelOnPress(e)}
              />
            </Col>
          )} */}
          {/* <Col>
            <InputGroup className="header-table-actions-and-paging">
              <InputGroupAddon addonType="prepend">
                <CustomizePaginationNew
                  onChange={(page) => this.changePageData(page)}
                  {...this.props.pagination}
                />
              </InputGroupAddon>
            </InputGroup>
          </Col> */}
        </Row>
      </div>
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
  closeBox = () => {
    this.setState({
      isOpen: false,
    });
  };

  renderEquipmentInterchangeReceipt() {
    const { dataEquipmentInterchangeReceipt } = this.state;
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
                  style={{ minWidth: "797px" }}
                >
                  <ModalBody>
                    <div style={{ minHeight: 200 }}>
                      {/* <ImageGallery
                        items={dataEquipmentInterchangeReceipt}
                        showPlayButton={false}
                        showFullscreenButton={false}
                        showBullets={true}
                        showIndex={!isEmpty}
                      /> */}
                      <GalleryImage
                        onClose={this.closeBox}
                        images={dataEquipmentInterchangeReceipt}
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
        <Row>
          <Col>
            {this.renderEquipmentInterchangeReceipt()}
            {this.renderEditTable()}

            <Card className={styleWithCard()}>
              {this.renderSetupDialog()}
              <CardHeader>{this.renderCardHeader()}</CardHeader>
              <CardBody>
                {this.renderHeaderTable()}
                {this.renderTableData()}
                {this.renderPagination()}
              </CardBody>
            </Card>

            {this.renderPrintDriverPlanModal()}
            <EmailReceipt selectedDriverPLan={this.state.selectedDriverPLan} />
          </Col>
        </Row>
      </div>
    );
  }
}

const mapStateToProps = (state) => ({
  ...state,
  ...state.EmailStore,
  loading: state.settingInfoStore.loading || state.setupDialogStore.loading,
  columns: state.setupDialogStore.displayColumns,
  pagination: state.truckingFeeStore.truckingFee.pagination,
  listPerPage: state.truckingFeeStore.truckingFee.data,
  dataItems: state.settingInfoStore.dataItems,
  columnInfos: state.setupDialogStore.displayColumnInfos,
  consignmentDetail: state.orderManagementStore.inputDetail?.data,
  isLoading: state.truckingFeeStore.isLoading,
  isLoadingFetchList: state.truckingFeeStore.isLoadingFetchList,
  // moocs: state.moocStore.moocData.data,
  employeeFullName: state.authStore.employeeFullName,
  allAddresses: state.addressStore.allAddresses,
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
    searchByFieldTruckingFee: (params) =>
      dispatch(actionSearchByFieldTruckingFeeSortOldToNew(params)),
    searchByFieldTruckingFeeAll: (params) =>
      dispatch(actionSearchByFieldTruckingFeeSortOldToNewAll(params)),
    actionGetRouteByStartAndEnd: (startingPointId, destinationId, isMatching) =>
      dispatch(
        actionGetRouteByStartAndEnd(startingPointId, destinationId, isMatching),
      ),
    getOrderManagementInputByID: (id) =>
      dispatch(actionGetOrderManagementInputByID(id)),
    getTruckingPlanCommand: (id) => dispatch(getTruckingPlanCommand(id)),
    // getAllMoocs: () => dispatch(actionGetAllMoocs()),
    updateInfoVAT: (payload) => dispatch(updateInfoVAT(payload)),
    createTruckingPlanWorking: (payload, truckingId) =>
      dispatch(createTruckingPlanWorking(payload, truckingId)),
    setOpenEmailModal: (payload) => dispatch(setOpenEmailModal(payload)),
    setCloseEmailModal: () => dispatch(setCloseEmailModal()),
    fetchImageEmail: (url) => dispatch(fetchImageEmail(url)),
    sendEmail: (payload) => dispatch(sendEmail(payload)),
    updateCompanyPaidWeightLoss: (payload) =>
      dispatch(updateCompanyPaidWeightLoss(payload)),
    exportExcel: (data) => dispatch(exportExcel(data)),
    fetchAllRouteAddresses: () => dispatch(fetchAllRouteAddresses()),
  };
};

export default connect(
  mapStateToProps,
  mapDispatchToProps,
)(React.memo(TransportReport, areEqual));
function areEqual(prevProps, nextProps) {
  const isChangeField = ["truckingFeeStore"].some(
    (field) => prevProps[field] === nextProps[field],
  );
  if (isChangeField) {
    return true;
  } else {
    return false;
  }
}
