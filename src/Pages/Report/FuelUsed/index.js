import React from "react";
import { connect } from "react-redux";
import Select, { createFilter } from "react-select";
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
  Nav,
  NavItem,
  NavLink,
  Row,
} from "reactstrap";
import { updateShowAlert, exportExcel } from "actions";
import {
  getDataPerPage,
  getDataPerPageAll,
  updateOilFuelUsageReport,
} from "actions/report/fuelUsageReport";
import { getSettingInfoByGroupId } from "actions/settingInfo";
import { fetchSetupDialogColumns } from "actions/setupDialogAction";
import { actionGetTransportCustomerByType } from "actions/transportCompanyInfo";
import { getInteralVehicles } from "actions/vehicleInfoManagementActions";
import { ConfigProvider, DatePicker, Tooltip } from "antd";
import vi_VN from "antd/locale/vi_VN";
import { checkValueNull } from "commons/checkValueNullAndObject";
import { decodeColumnsTree } from "commons/columnTreeUtils";
import { createPdfTableData, downloadExcel } from "commons/exportUtils";
import { downloadExcelAll } from "commons/exportUtilsAll";
import { GetAllDataDowload } from "commons/GetAllDataDowload";
import { formatNumberToReadableString } from "commons/MathUtils";
import { normalizeToOptions } from "commons/SelectUtils";
import {
  combinePlateNo,
  debounce,
  formatDateToDDMMYYHHmm,
  formmatDateToDDMMYYYYY,
  getMathByFomule,
  renderHeaderReportPrint,
} from "commons/utils";
import {
  DEFAULT_PAGE_SIZE as PAGE_SIZE,
  TIME_SHOW_ALERT_MESS,
} from "const/common";
import {
  headerPaging,
  styleWithCard,
  styleWithScrollTableV2,
} from "const/styleConstant";
import HearderCardTitleAndZoom from "containers/HeaderCardTitleAndZoom";
import dayjs from "dayjs";
import { dataImg } from "file/logo-image";
import moment from "moment";
// pdf
import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";
import InputTable from "views/ContentEdit/InputTable";
import CustomizePaginationNew from "views/CustomizePaginationNew";
import SetupDialog from "views/SetupDialog";
import { CustomBtn } from "views/UtitButton/CustomBtn";

// React DateRangePicker
import "react-dates/initialize";
import "react-dates/lib/css/_datepicker.css";
import "react-toastify/dist/ReactToastify.css";
import "./react_dates_overrides.css";
import "./style.css";
import { FilePdfOutlined, SettingOutlined, UnorderedListOutlined } from '@ant-design/icons';
pdfMake.vfs = pdfFonts;
const CustomizeTable = React.lazy(
  () => import("../../../views/CustomizeTable/CustomizeTable"),
);
const SUMMARY_TAB = "SUMMARY_TAB";
const DETAIL_TAB = "DETAIL_TAB";
const DOWNLOAD_FILE_NAME = "Báo cáo sử dụng nhiên liệu";
const modes = [
  { value: 0, label: "Số xe" },
  { value: 1, label: "Nơi cấp" },
];
const getAllPageSize = 1000000;

class FuelUsage extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      title: "Báo cáo nhiên liệu",
      screenName: "FuelUsage",
      isToggleDown: true,
      isShowModal: false,
      exportDropDownOpen: false,
      showSearch: true,
      loading: false,
      searchValue: "",
      searchMode: null,
      startDate: moment().startOf("month").format("YYYY-MM-DD"),
      endDate: moment().format("YYYY-MM-DD"),
      month: moment().format("YYYY-MM"),
      searching: false,
      activeTab: DETAIL_TAB,
      dataSources: [],
      providerId: [],
      carId: [],
      disableExcel: false,
      aggregations: [
        "Distance",
        "FuelAmount",
        "ExistFuel",
        "UsedFuelTotal",
        "FuelAmountTotal",
        "ResidualFuelTotal",
        "StandardOil",
        "StandardOilMoney",
        "FuelMoney",
      ],
    };

    this.table = React.createRef();
  }
  componentDidMount() {
    this.props
      .getSetupDialogColumns(this.state.screenName)
      .then((data) => {})
      .catch((err) => {
        toast.error(this.props.setupDialogAlertMessage, {
          position: toast.POSITION.TOP_CENTER,
          autoClose: TIME_SHOW_ALERT_MESS,
        });
      });
    this.handleSearch(1);
    this.props.getTransportCustomerByType(5);
    this.props
      .getInteralVehicles()
      .then((res) => {})
      .catch((err) => {
        toast.error(this.props.getVehicleAlertMessage, {
          position: toast.POSITION.TOP_CENTER,
          autoClose: TIME_SHOW_ALERT_MESS,
        });
      });
    this.props.getSettingInfoByGroupId(2);
  }
  componentDidUpdate(prevProps, prevState) {
    if (
      prevState.month !== this.state.month ||
      prevState.carId !== this.state.carId ||
      prevState.FuelProviderIds !== this.state.FuelProviderIds
    ) {
      this.handleSearch(1);
    }
  }

  handleSubmit = (payload) => {
    const MonthYear = new Date(payload.MonthYear);
    const monthYear = `${MonthYear.getFullYear()}-${MonthYear.getMonth() + 1}`;
    const tractorTrailerId = payload.Id;
    this.props
      .updateOilFuelUsageReport(monthYear, tractorTrailerId, payload)
      .then(() => {
        this.handleSearch();
        toast.info("Cập nhật dữ liệu thành công!s", {
          position: toast.POSITION.TOP_CENTER,
          autoClose: TIME_SHOW_ALERT_MESS,
        });
      })
      .catch(() => {
        toast.error(this.props.fuelUsageAlertMessage, {
          position: toast.POSITION.TOP_CENTER,
          autoClose: TIME_SHOW_ALERT_MESS,
        });
      });
  };
  // UNSAFE_componentWillReceiveProps(nextProps) {
  //   if (nextProps != this.props) {
  //     const fuelUsageStore = nextProps.fuelUsageStore;
  //     if (fuelUsageStore.isShowMessage && fuelUsageStore.message) {
  //       if (fuelUsageStore.typeMessage === 'error') {
  //         toast.error(fuelUsageStore.message, {
  //           position: toast.POSITION.TOP_CENTER,
  //           autoClose: TIME_SHOW_ALERT_MESS
  //         });
  //       } else {
  //         toast.info(fuelUsageStore.message, {
  //           position: toast.POSITION.TOP_CENTER,
  //           autoClose: TIME_SHOW_ALERT_MESS
  //         });
  //       }
  //       setTimeout(() => {
  //         this.props.updateShowAlert();
  //       }, 2000);
  //     }
  //     const data = fuelUsageStore.listPerPage.map((el) => {
  //       return { ...el };
  //     });
  //     this.setState({
  //       dataSources: data.map((item, i) => {
  //         //Lượng còn dư = Dầu tồn + dầu chạy - dầu đổ + Bù kiểm
  //         const residual = item.OilRemain + item.StandardOil + (item?.AdjustOil || 0) - item.FuelAmount;
  //         const ResidualFuelTotal = Number(Math.round(parseFloat(residual)));
  //         return {
  //           ...item,
  //           STT: i + 1 + (nextProps.pagination.pageSize ?? 20) * ((nextProps.pagination.pageNo ?? 1) - 1),
  //           ShipmentAddress: item.TruckingPlan ? this.getShipmentAddress(item.TruckingPlan) : null,
  //           LicensePlate: `${item?.PrePlateNo ?? ''}-${item?.PlateNo ?? ''}`,
  //           Distance: !checkValueNull(item.TruckingPlan) ? this.getDistance(item.TruckingPlan) : null,
  //           DeliveryDate: item.TruckingPlan ? this.getDeliveryDate(item.TruckingPlan) : null,
  //           StandardOil: !checkValueNull(item.TruckingPlan) ? this.getStandardOil(item.TruckingPlan) : null,
  //           StandardOilPrice: !checkValueNull(item.TruckingPlan) ? this.getStandardOilPrice(item.TruckingPlan) : null,
  //           StandardOilMoney: !checkValueNull(item.TruckingPlan) ? this.getStandardOilMoney(item.TruckingPlan) : null,
  //           FuelPrice: !checkValueNull(item.Fuelings) ? this.getFuelPrice(item.Fuelings) : null,
  //           FuelAmount: !checkValueNull(item.Fuelings) ? this.getFuelAmount(item.Fuelings) : null,
  //           FuelMoney: !checkValueNull(item.Fuelings) ? this.getFuelMoney(item.Fuelings) : null,
  //           FuelingDate: item.Fuelings ? this.getFuelingDate(item.Fuelings) : null,
  //           ExistFuel: !checkValueNull(item.OilRemain) ? Number(Math.round(parseFloat(item.OilRemain))) : null,
  //           UsedFuelTotal: !checkValueNull(item.StandardOil) ? Number(Math.round(parseFloat(item.StandardOil))) : null,
  //           FuelAmountTotal: !checkValueNull(item.FuelAmount) ? Number(Math.round(parseFloat(item.FuelAmount))) : null,
  //           CustomerName: item.TruckingPlan ? this.getCustomer(item.TruckingPlan) : null,
  //           ResidualFuelTotal:
  //             !checkValueNull(item.StandardOil) && !checkValueNull(item.FuelAmount) && !checkValueNull(item.OilRemain)
  //               ? Number(
  //                   Math.round(-parseFloat(item.FuelAmount) + parseFloat(item.StandardOil) + parseFloat(item.OilRemain))
  //                 )
  //               : null,
  //           DriverPlanCode: item.TruckingPlan ? item.TruckingPlan.map((plan) => plan.DriverPlanCode) : null,
  //           TransportCompany: item.TransportCompany?.CustomerName,
  //           Provider: !checkValueNull(item.Fuelings) ? this.getFuelProvider(item.Fuelings) : null,
  //           AdjustOil: (
  //             <InputTable
  //               value={item?.AdjustOil}
  //               fieldName="AdjustOil"
  //               type="Currency"
  //               item={item}
  //               handleSubmit={(payload) => this.handleSubmit(payload)}
  //               isAcceptNegative={true}
  //             />
  //           )
  //         };
  //       })
  //     });
  //   }
  // }
  UNSAFE_componentWillReceiveProps(nextProps) {
    if (nextProps != this.props) {
      const fuelUsageStore = nextProps.fuelUsageStore;
      if (fuelUsageStore.isShowMessage && fuelUsageStore.message) {
        if (fuelUsageStore.typeMessage === "error") {
          toast.error(fuelUsageStore.message, {
            position: toast.POSITION.TOP_CENTER,
            autoClose: 2000,
          });
        } else {
          toast.info(fuelUsageStore.message, {
            position: toast.POSITION.TOP_CENTER,
            autoClose: 2000,
          });
        }
        setTimeout(() => {
          this.props.updateShowAlert();
        }, 2000);
      }
      const data = fuelUsageStore.listPerPage.map((el) => {
        return { ...el };
      });
      this.setState({
        dataSources: this.mapData(data, nextProps),
      });
    }
  }

  mapData(data, nextProps) {
    // const oil = ['OilMoney', 'OilPrice'];fee.FuelPrice.push(item?.OilMoney || 0);
    const columns = ["Fuelings", "TruckingPlan"];
    const dataSources = data.map((item, i) => {
      const oil = item?.TruckingPlan?.reduce(
        (fee, item) => {
          fee.StandardOilPrice.push(
            formatNumberToReadableString(item?.OilPrice || 0),
          );
          fee.StandardOilMoney.push(
            formatNumberToReadableString(item?.OilMoney || 0),
          );
          return fee;
        },
        { StandardOilPrice: [], StandardOilMoney: [], FuelPrice: [] },
      );
      const FuelingsOil = item?.Fuelings?.reduce(
        (fee, item) => {
          fee.FuelPrice.push(formatNumberToReadableString(item?.OilPrice || 0));
          fee.FuelMoney.push(formatNumberToReadableString(item?.OilMoney || 0));
          return fee;
        },
        { FuelPrice: [], FuelMoney: [] },
      );
      return {
        ...item,
        ...oil,
        ...FuelingsOil,
        STT:
          i +
          1 +
          (nextProps?.pagination.pageSize ?? 20) *
            ((nextProps?.pagination.pageNo ?? 1) - 1),
        ShipmentAddress: item.TruckingPlan
          ? this.getShipmentAddress(item.TruckingPlan)
          : null,
        LicensePlate: `${item.PrePlateNo}-${item.PlateNo}`,
        Distance: !checkValueNull(item.TruckingPlan)
          ? this.getDistance(item.TruckingPlan)
          : null,
        DeliveryDate: item.TruckingPlan
          ? this.getDeliveryDate(item.TruckingPlan)
          : null,
        GoodsTakingDate: item.TruckingPlan
          ? this.getGoodsTakingDate(item.TruckingPlan)
          : null,
        StandardOil: !checkValueNull(item.TruckingPlan)
          ? this.getStandardOil(item.TruckingPlan)
          : null,
        FuelAmount: !checkValueNull(item.Fuelings)
          ? this.getFuelAmount(item.Fuelings)
          : null,
        FuelingDate: item.Fuelings ? this.getFuelingDate(item.Fuelings) : null,
        ExistFuel: !checkValueNull(item.OilRemain)
          ? Number(parseFloat(item.OilRemain).toFixed(2))
          : null,
        UsedFuelTotal: !checkValueNull(item.StandardOil)
          ? Number(parseFloat(item.StandardOil).toFixed(2))
          : null,
        FuelAmountTotal: !checkValueNull(item.FuelAmount)
          ? Number(parseFloat(item.FuelAmount).toFixed(2))
          : null,
        CustomerName: item.TruckingPlan
          ? this.getCustomer(item.TruckingPlan)
          : null,
        ResidualFuelTotal:
          !checkValueNull(item.StandardOil) &&
          !checkValueNull(item.FuelAmount) &&
          !checkValueNull(item.OilRemain) &&
          !checkValueNull(item.AdjustOil)
            ? Number(
                //dầu tồn OilRemain + dầu chạy StandardOil+ dầu kiểm AdjustOil - dầu đổ FuelAmount
                (
                  parseFloat(item.AdjustOil) +
                  parseFloat(item.StandardOil) +
                  parseFloat(item.OilRemain) -
                  parseFloat(item.FuelAmount)
                ).toFixed(2),

                // (parseFloat(item.FuelAmount) - parseFloat(item.StandardOil) + parseFloat(item.OilRemain)).toFixed(2)
              )
            : null,
        DriverPlanCode: item.TruckingPlan
          ? item.TruckingPlan.map((plan) => plan.DriverPlanCode)
          : null,
        TransportCompany: item.TransportCompany?.CustomerName,
        AdjustOil: (
          <InputTable
            value={item?.AdjustOil ?? 0}
            fieldName="AdjustOil"
            type="Currency"
            item={item}
            handleSubmit={(payload) => this.handleSubmit(payload)}
            isAcceptNegative={true}
          />
        ),
      };
    });
    return dataSources;
  }

  exportExel = async () => {
    const payload = this.getPayloand();
    const resultsAll = await GetAllDataDowload(
      payload,
      this.props?.getDataPerPageAll,
    );
    this.props.exportExcel({
      data: this.mapData(resultsAll),
      displayColumnInfos: this.props.displayColumns,
      sheetName: `BÁO CÁO SỬ DỤNG NHIÊN LIỆU`,
      title: `BÁO CÁO SỬ DỤNG NHIÊN LIỆU`,
      companyInfo: this.props.dataItems,
      formulas: this.state.aggregations.reduce(
        (a, v) => ({ ...a, [v]: "sum" }),
        {},
      ),
    });
    // downloadExcel(
    //   `${this.state.screenName}TableData`,
    //   `BÁO CÁO SỬ DỤNG NHIÊN LIỆU.xlsx`,
    //   'Data',
    //   this.props.displayColumnInfos,
    //   `${this.state.title}`,
    //   this.props.dataItems
    // );
  };

  onClickDownloadPdf() {
    // const displayColumnInfos = extractDisplayColumnInfo(this.state.displayColumns);
    const displayColumnInfos = this.props.displayColumnInfos;
    const displayColumnsHierachy = decodeColumnsTree(this.props.displayColumns);
    this.downloadUsingPdfMake(
      displayColumnInfos,
      displayColumnsHierachy,
      this.state.dataSources,
    );
  }
  downloadUsingPdfMake(displayColumnInfos, displayColumnsHierachy, reports) {
    const docDefinition = this.createDocDefinition(
      displayColumnInfos,
      displayColumnsHierachy,
      reports,
    );
    pdfMake.createPdf(docDefinition).download(`${DOWNLOAD_FILE_NAME}.pdf`);
  }

  createDocDefinition(displayColumnInfos, displayColumnsHierachy, reports) {
    const columns = this.createPdfColumnsDataSet(displayColumnsHierachy);
    const data = this.createPdfDataDataSet(displayColumnInfos, reports);
    const totalWidth = displayColumnInfos.reduce((acc, element) => {
      return acc + element.Size;
    }, 0);
    const docDefinition = {
      pageSize: "A3",
      pageOrientation: "landscape",
      content: [
        renderHeaderReportPrint(this.props.dataItems, dataImg),
        { text: "Báo cáo nhiên liệu", style: "header" },
        "",
        { text: "Báo cáo nhiên liệu", style: "subtitle" },
        "",
        {
          style: "tableExample",
          table: {
            widths: displayColumnInfos.map((column, index) => {
              let size = (column.Size / totalWidth) * 920;
              if (index === displayColumnInfos.length - 1) {
                size = "*";
              }
              return size;
            }),
            body: [...columns, ...data],
          },
        },
        {
          text: ".........., ngày ..... tháng ..... năm 20.....",
          style: "author",
        },
        {
          text: "Người lập phiếu\u200B\t\u200B\t\u200B\t\u200B\t\u200B\t",
          style: "author",
        },
      ],
      styles: {
        title: {
          fontSize: 18,
          bold: true,
          margin: [100, 0, 0, 5],
          alignment: "left",
        },
        subtitle: {
          fontSize: 14,
          bold: true,
          alignment: "left",
        },
        header: {
          fontSize: 15,
          bold: true,
          margin: [0, 50, 5, 10],
          alignment: "center",
        },
        subheader: {
          fontSize: 14,
          bold: true,
          margin: [100, 0, 0, 5],
          alignment: "left",
        },
        tableExample: {
          margin: [0, 5, 0, 15],
        },
        author: {
          italics: true,
          alignment: "right",
        },
      },
      defaultStyle: {
        // alignment: 'justify'
      },
    };
    return docDefinition;
  }

  createPdfDataDataSet(displayColumnInfos, reports) {
    let data = [[]];
    const mapReport = this.props.mapReport;
    if (reports && reports.length > 0) {
      const { pageNo, pageSize } = this.props.pagination;
      const exportReports = reports.map((report, index) => ({
        ...report,
        STT: (pageNo - 1) * pageSize + index + 1,
      }));
      data = createPdfTableData(displayColumnInfos, exportReports, mapReport);

      // data = reports.map((report) => {
      //   return displayColumnInfos.map((column) => {
      //     const text =
      //       mapReport && mapReport[column.index] && mapReport[column.index].name !== splitByComma.name
      //         ? mapReport[column.index](report[column.index])
      //         : report[column.index];
      //     if (!text) {
      //       return { text: '' };
      //     }
      //     return text;
      //   });
      // });
    } else {
      data = [displayColumnInfos.map((column) => "")];
    }
    return data;
  }

  createPdfColumnsDataSet(displayColumnsHierachy) {
    return displayColumnsHierachy.map((displayColumns) => {
      return displayColumns.map((column, index) => {
        const span = {};
        if (column.colSpan) {
          span.colSpan = column.colSpan;
        }
        if (column.rowSpan) {
          span.rowSpan = column.rowSpan;
        }
        // if (index !== displayColumns.length - 1) {
        //   span.width = '%';
        // }
        // else {
        //   span.width = {wpx: column.Size}
        // }

        return {
          text: column.label,
          alignment: "center",
          width: { wpx: column.Size },
          bold: true,
          fillColor: "#EEEEEE",
          color: "black",
          background: "#EEEEEE",
          ...span,
        };
      });
    });
  }

  onClickSetup = () => {
    this.setState({
      isShowModal: !this.state.isShowModal,
    });
  };

  handleCloseModal = () => {
    this.setState({
      isShowModal: false,
    });
  };

  onHandleDateChange(e = null) {
    const selectMonth = e.target.value;
    var m = selectMonth ? moment(selectMonth) : moment();
    const startDate = m.startOf("month").format("YYYY-MM-DD");
    let endDate = "";
    if (m.month() === moment().month()) {
      endDate = moment().format("YYYY-MM-DD");
    } else {
      endDate = m.endOf("month").format("YYYY-MM-DD");
    }
    this.setState({
      month: m.format("YYYY-MM"),
      startDate: startDate,
      endDate: endDate,
    });
    const page = 1;
    const search = {
      ...this.state,

      startDate: startDate,
      endDate: endDate,
    };
    // this.handleSearch(page, search);
  }

  renderSetupDialog() {
    return (
      <div>
        <SetupDialog
          isShowModal={this.state.isShowModal}
          screenName={this.state.screenName}
          handleCloseModal={() => this.handleCloseModal()}
        />
      </div>
    );
  }

  renderExportFile() {
    return (
      <div>
        <Row>
          <Col md="5" xs="5">
            <HearderCardTitleAndZoom title="Báo cáo sử dụng nhiên liệu" />
          </Col>
          <Col md="7" xs="7">
            <div className="d-flex" style={{ float: "right" }}>
              <Tooltip title="1 trang">
                <Button
                  className="second-btn"
                  onClick={() => this.handleSearch(1, undefined, getAllPageSize)}
                >
                  <UnorderedListOutlined />
                </Button>
              </Tooltip>

              <CustomBtn
                disabled={this.state.disableExcel}
                onHandleClick={() => {
                  this.exportExel();
                }}
              />

              <Button
                className="second-btn"
                onClick={(event) => this.onClickDownloadPdf()}
              >
                <FilePdfOutlined style={{ color: 'red'}}/>
              </Button>
              {/* <Button className="btn">
                <i className="fa fa-print"></i> Print
              </Button> */}
              <Tooltip title='Cài đặt'>
                <Button
                  className="second-btn"
                  onClick={this.onClickSetup}
                >
                  <SettingOutlined/>
                </Button>
              </Tooltip>
              {/* <PrintView ref={el => (this.componentRef = el)} /> */}
            </div>
          </Col>
        </Row>
      </div>
    );
  }

  renderSearchAddForm() {
    const cardBorderStyle = this.state.showSearch
      ? {
          border: "1px solid #c8ced3",
          borderRadius: 5,
        }
      : {
          borderTop: "1px solid #c8ced3",
          borderLeft: "none",
          borderRight: "none",
          borderBottom: "none",
          borderRadius: 0,
        };
    const transportCustomer = this.props?.transportCustomer
      ? this.props.transportCustomer.map((item) => {
          return { value: item.Id, label: item.CustomerName };
        })
      : [];

    return (
      <Row className="mb-1">
        <Col lg={3} md={4} sm={12}>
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
              onChange={(value) => this.onHandleDateChange(value)}
            />
          </InputGroup>
        </Col>
        {/* <Col lg={3} md={4} sm={6}>
          <Select
            placeholder="Chọn trường tìm kiếm"
            value={this.state.searchMode}
            onChange={(values) => this.onChangeSearchMode(values)}
            options={modes}
            isClearable
          />
        </Col>
        {this.state.searchMode?.value === 0 ? (
          <Col>
            <Select
              placeholder={'Tìm kiếm theo xe'}
              value={this.state.carId}
              onChange={(values) => this.onChangeCars(values)}
              options={this.props.allCars.map((car) => {
                return {
                  label: `${car.PrePlateNo}-${car.PlateNo}`,
                  value: car.Id
                };
              })}
              isMulti
              isClearable
            />
          </Col>
        ) : this.state.searchMode?.value === 1 ? ( */}
        <Col lg={3} md={4} sm={12}>
          <Select
            placeholder={"Tìm kiếm theo nơi cấp"}
            value={this.state.providerId}
            onChange={(values) => this.onChangeProviders(values)}
            options={transportCustomer}
            isMulti
            isClearable
            filterOption={createFilter({ ignoreAccents: false })}
          />
        </Col>
        {/* ) : null} */}
        {/* <Col>
          <Button type="button" color="primary" onClick={(event) => this.handleSearch(1)}>
            <i className="fa fa-search" /> Tìm kiếm
          </Button>
        </Col> */}
      </Row>
    );
  }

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
  convertSearchValue(values) {
    let result = [];
    values.forEach((item) => {
      if (item.value) result.push(item.value);
    });
    return result.join();
  }
  getPayloand(page) {
    // let tractorTrailerId = '';
    // if (this.state.searchValue && this.state.searchValue.length > 0) {
    //   this.setState({ searching: true });
    //   tractorTrailerId = this.convertSearchValue(this.state.searchValue);
    // } else {
    //   this.setState({
    //     searching: false
    //   });
    // }
    const { carId, FuelProviderIds } = this.state;
    const monthYear = this.state.month ?? moment().format("YYYY-MM");
    const payload = {
      TractorTrailerIds: carId,
      FuelProviderIds: FuelProviderIds,
      monthYear: this.state.month,

      Page: page,
      Pagesize: PAGE_SIZE,
    };
    return payload;
  }
  handleSearch(page, search = this.state, pageSize = PAGE_SIZE) {
    // let tractorTrailerId = '';
    // if (this.state.searchValue && this.state.searchValue.length > 0) {
    //   this.setState({ searching: true });
    //   tractorTrailerId = this.convertSearchValue(this.state.searchValue);
    // } else {
    //   this.setState({
    //     searching: false
    //   });
    // }
    // const searchMode = this.state.searchMode?.value ?? '';
    // const searchValue = searchMode === 0 ? this.state.carId ?? [] : searchMode === 1 ? this.state.providerId ?? [] : [];
    // const value = searchValue
    //   .map((elem) => {
    //     return elem.value;
    //   })
    //   .join(',');
    // const TractorTrailerIds = search?.carId?.map((item) => item.value).join(',') || '';
    // const FuelProviderIds = search?.providerId?.map((item) => item.value).join(',') || '';
    // const monthYear = search.month ?? moment().format('YYYY-MM');
    // const params = {
    //   monthYear,
    //   Page: page,
    //   TractorTrailerIds,
    //   FuelProviderIds,
    //   pageSize: pageSize
    // };
    // this.props.getDataPerPage(params);
    this.props.getDataPerPage(this.getPayloand(page));
  }

  onChangeSearchMode(values) {
    this.setState({ searchMode: values });
  }

  onChangeCars(values) {
    this.setState({
      carId: values ?? [],
    });
  }

  onChangeProviders(values) {
    const fuelProviderIds = Array.isArray(values)
      ? values.map((item) => item.value).join(",")
      : "";
    this.setState({
      FuelProviderIds: fuelProviderIds,
      providerId: values,
    });
    // const search = { ...this.state, providerId: values };
    // const page = 1;
    // this.handleSearch(page, search);
  }

  handleOnChangePage(pageNo, pageSize) {
    this.handleSearch(pageNo, this.state, pageSize);
  }

  getCustomer(truckingPlan) {
    let customers = [];
    truckingPlan.forEach((plan) => {
      if (plan.CustomerName) customers.push(plan.CustomerName);
      else customers.push("");
    });
    return customers;
  }

  getShipmentAddress(truckingPlan) {
    let addresses = [];
    truckingPlan.forEach((plan) => {
      if (plan.ShipmentAddress) addresses.push(plan.ShipmentAddress);
      else addresses.push("");
    });
    return addresses;
  }

  getDistance(truckingPlan) {
    let distances = [];
    truckingPlan.forEach((plan) => {
      if (plan.LoadDistance && plan.NonLoadDistance)
        distances.push(
          Number(
            (
              parseFloat(plan.LoadDistance) + parseFloat(plan.NonLoadDistance)
            ).toFixed(2),
          ),
        );
      else distances.push("");
    });
    return distances;
  }
  getDeliveryDate(truckingPlan) {
    let deliveryDates = [];
    truckingPlan.forEach((plan) => {
      if (plan.DeliveryDate)
        deliveryDates.push(formmatDateToDDMMYYYYY(plan.DeliveryDate));
      else deliveryDates.push("");
    });
    return deliveryDates;
  }

  getGoodsTakingDate(truckingPlan) {
    let GoodsTakingDates = [];
    truckingPlan.forEach((plan) => {
      if (plan.GoodsTakingDate)
        GoodsTakingDates.push(formmatDateToDDMMYYYYY(plan.GoodsTakingDate));
      else GoodsTakingDates.push("");
    });
    return GoodsTakingDates;
  }

  getStandardOilMoney(truckingPlan) {
    let standardOilMoneys = [];
    truckingPlan.forEach((plan) => {
      if (plan.OilMoney)
        standardOilMoneys.push(
          formatNumberToReadableString(
            Number(Math.round(parseFloat(plan.OilMoney))),
          ),
        );
      else standardOilMoneys.push(0);
    });
    return standardOilMoneys;
  }

  getStandardOilPrice(truckingPlan) {
    let standardOilPrices = [];
    truckingPlan.forEach((plan) => {
      if (plan.OilPrice)
        standardOilPrices.push(
          formatNumberToReadableString(
            Math.round(Number(parseFloat(plan.OilPrice))),
          ),
        );
      else standardOilPrices.push(0);
    });
    return standardOilPrices;
  }

  getStandardOil(truckingPlan) {
    let standardOils = [];
    truckingPlan.forEach((plan) => {
      if (plan.StandardOil) standardOils.push(+plan.StandardOil.toFixed(2));
      else standardOils.push(0);
    });
    return standardOils;
  }

  getFuelMoney(fuelings) {
    let fuelMoneys = [];
    fuelings.forEach((fueling) => {
      if (fueling.OilMoney)
        fuelMoneys.push(
          formatNumberToReadableString(
            Number(Math.round(parseFloat(fueling.OilMoney))),
          ),
        );
      else fuelMoneys.push(0);
    });
    return fuelMoneys;
  }

  getFuelPrice(fuelings) {
    let fuelPrices = [];
    fuelings.forEach((fueling) => {
      if (fueling.OilPrice)
        fuelPrices.push(
          formatNumberToReadableString(
            Math.round(Number(parseFloat(fueling.OilPrice))),
          ),
        );
      else fuelPrices.push(0);
    });
    return fuelPrices;
  }

  getFuelAmount(fuelings) {
    let fuelAmounts = [];
    fuelings.forEach((fueling) => {
      if (fueling.FuelAmount)
        fuelAmounts.push(
          formatNumberToReadableString(
            Number(parseFloat(fueling.FuelAmount).toFixed(2)),
          ),
        );
      else fuelAmounts.push("");
    });
    return fuelAmounts;
  }

  getFuelProvider(fuelings) {
    let fuelProviders = [];
    fuelings.forEach((fueling) => {
      if (fueling.Provider)
        fuelProviders.push(fueling.Provider.CustomerName ?? "");
      else fuelProviders.push("");
    });
    return fuelProviders;
  }

  getFuelingDate(fuelings) {
    let fuelingDates = [];
    fuelings.forEach((fueling) => {
      if (fueling.FuelingDate)
        fuelingDates.push(formatDateToDDMMYYHHmm(fueling.FuelingDate));
      else fuelingDates.push("");
    });
    return fuelingDates;
  }

  setSearchParamsAndSearch = debounce((data) => {
    this.setState({
      carId: data.LicensePlate.map((item) => item.Id).join(","),
    });
    const page = 1;
    const search = {
      ...this.state,
      carId: data.LicensePlate,
    };
    // this.handleSearch(page, search);
  });

  renderTableData() {
    const summaryBy = {
      label: "Tổng",
      aggregations: [
        ...getMathByFomule(this.props.displayColumns),
        {
          index: "AdjustOil",
          func: "sum",
          getValue: functionGetValueInput,
        },
      ],
    };
    const PlateNo = normalizeToOptions(this.props.allCars, combinePlateNo);
    return (
      <React.Fragment>
        <CustomizeTable
          id={`${this.state.screenName}TableData`}
          hover
          bordered
          responsive
          ref={this.table}
          dataSource={this.state.dataSources}
          pageSize={this.props.pagination?.pageSize || PAGE_SIZE}
          column={this.props.displayColumns}
          className={`${styleWithScrollTableV2("max-content-carmanage")} tableScroll_maxV3`}
          pagination={{
            // customizable: this.props.loading || this.props.pagination.totalPage <= 1,
            customizable: true,
            onChange: (e, pageNo) => this.handleOnChangePage(e, pageNo),
            total: this.props.pagination.totalRecord ?? 0,
            current: this.props.pagination.pageNo ?? 1,
          }}
          summaryBy={summaryBy}
          allowSelection
          filterBy={{
            LicensePlate: PlateNo,
            onSearch: this.setSearchParamsAndSearch,
          }}
          loading={this.props.loading}
          striped
          columnsFixed={2}
        />
      </React.Fragment>
    );
  }
  changeActiveTab(tabName) {
    this.setState({
      activeTab: tabName,
    });
  }

  renderNav = () => {
    return (
      <Nav tabs>
        <NavItem>
          <NavLink
            active={this.state.activeTab === DETAIL_TAB}
            onClick={() => {
              this.changeActiveTab(DETAIL_TAB);
            }}
          >
            Báo cáo chi tiết
          </NavLink>
        </NavItem>
        {/* <NavItem>
          <NavLink
            active={this.state.activeTab === SUMMARY_TAB}
            onClick={() => { this.changeActiveTab(SUMMARY_TAB); }}
          >
            Báo cáo tổng hợp
          </NavLink>
        </NavItem> */}
      </Nav>
    );
  };

  render() {
    return (
      <div>
        <Row>
          <Col>
            <Card className={styleWithCard()}>
              <CardHeader>{this.renderExportFile()}</CardHeader>
              <CardBody>
                {this.renderSetupDialog()}
                {this.renderSearchAddForm()}
                {this.renderNav()}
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
  loading: state.fuelUsageStore.loading || state.setupDialogStore.loading,
  displayColumns: state.setupDialogStore.displayColumns,
  fuelUsageAlertMessage: state.fuelUsageStore.message,
  setupDialogAlertMessage: state.setupDialogStore.alertMessage,
  displayColumnInfos: state.setupDialogStore.displayColumnInfos,
  pagination: state.fuelUsageStore.pagination,
  dataSource: state.fuelUsageStore.listPerPage,
  companyId: state.authStore.companyId,
  allCars: state.vehicleInfoStore.allData.data,
  getVehicleAlertMessage: state.vehicleInfoStore.alertMessage,
  dataItems: state.settingInfoStore.dataItems,
  transportCustomer: state.transportCompanyStore.transportCompany.data,
});

const mapDispatchToProps = (dispatch) => {
  return {
    getSetupDialogColumns: (screenName) =>
      dispatch(fetchSetupDialogColumns(screenName)),
    getDataPerPage: (params) => dispatch(getDataPerPage(params)),
    getDataPerPageAll: (params) => dispatch(getDataPerPageAll(params)),
    updateShowAlert: () => dispatch(updateShowAlert()),
    getInteralVehicles: () => dispatch(getInteralVehicles()),
    getSettingInfoByGroupId: (groupId) =>
      dispatch(getSettingInfoByGroupId(groupId)),
    getTransportCustomerByType: (type) =>
      dispatch(actionGetTransportCustomerByType(type)),
    exportExcel: (data) => dispatch(exportExcel(data)),
    updateOilFuelUsageReport: (monthYear, tractorTrailerId, payload) =>
      dispatch(updateOilFuelUsageReport(monthYear, tractorTrailerId, payload)),
  };
};

export default connect(mapStateToProps, mapDispatchToProps)(FuelUsage);
const functionGetValueInput = (value) => {
  return value?.props?.value;
};
