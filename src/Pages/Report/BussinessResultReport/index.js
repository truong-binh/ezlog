import React, { Fragment } from 'react';
import { connect } from 'react-redux';
import { toast, ToastContainer } from 'react-toastify';
import {
  Button,
  Col,
  Input,
  InputGroup,
  InputGroupAddon,
  InputGroupText,
  Modal,
  ModalBody,
  ModalHeader,
  Nav,
  NavItem,
  NavLink,
  Row
} from 'reactstrap';
import {
  actionGetAllVehicles,
  addRowInlanMiningYardReport,
  addRowInlanRevunueReport,
  createDataBusineesReport,
  deleteItemReportResult,
  fetchBusinessResultReports,
  fetchSetupDialogColumns,
  handelChangeValueInput,
  removeRowInlanRevunueReport,
  removeRowMiningRevunueReport,
  setBusinessResultReportsSearchParams,
  updateDataBusineesReport
} from 'actions';
import { getAllDepartment } from 'actions/report/importRepairPayment';
import { getMessageValidate, validateEditableField } from 'commons/ValidateEditable';
import { TIME_SHOW_ALERT_MESS } from 'const/common';
import moment from 'moment';

import ReportForm from './Form';
import FormAddMinningYardReport from './Form/addDataMinningYardData';
import {
  convertColumnsDisplayPdf,
  footerPrintPdfInlandRevunue,
  getValueBusineesRevunueExportFile,
  getValueInlandRevunueExportFile,
  getValueMiningYardReportExportFile
} from './Form/exportFileUtils';
import {
  BUSSINESS_RESULT_TAB,
  INLAND_REVUNUE_TAB,
  mangementFeeData,
  MINING_YARD_TAB,
  preprocessingReportsForBusinessResultReport,
  preprocessingReportsForBusinessResultReportCustom,
  preprocessingReportsForInlandRevunueReport,
  preprocessingReportsForMiningYardReport,
  SHOW_BTN_SAVE,
  URL_CREATE_BUSINESS_REPORT,
  URL_CREATE_INLAND_REVUNUE,
  URL_CREATE_MINING_REPORT,
  URL_DELETE_BUSINESS_REPORT,
  URL_DELETE_INLAND_REVUNUE,
  URL_DELETE_MINING_REPORT,
  URL_SEARCH_BUSINESS_REPORT,
  URL_SEARCH_INLAND_REVUNUE,
  URL_SEARCH_MINING_REPORT,
  URL_UPDATE_BUSINESS_REPORT,
  URL_UPDATE_INLAND_REVUNUE,
  URL_UPDATE_MINING_REPORT
} from './Form/utils';

import 'Pages/Report/Form/react_dates_overrides.css';
import 'react-dates/lib/css/_datepicker.css';
import 'react-toastify/dist/ReactToastify.css';

// const ExcelColumn = ReactExport.ExcelFile.ExcelColumn;

export const TAB_INFO = [
  {
    screenName: 'BusinessResultReport',
    screenTitle: 'Báo cáo kết quả kinh doanh ',
    isConvertFlattedData: false
  },
  {
    screenName: 'InlandRevenue',
    screenTitle: 'Báo cáo doanh thu nội địa',
    isConvertFlattedData: false
  },
  {
    screenName: 'MiningYardsReport',
    screenTitle: 'Báo cáo khai thác bãi',
    isConvertFlattedData: true
  }
];

class BusinessResultReport extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      // exportDropDownOpen: false,
      // isShowModelDetail: false,
      ...TAB_INFO[0],
      title: 'Báo cáo kết quả kinh doanh',
      reportUrl: URL_SEARCH_BUSINESS_REPORT,
      searchUrl: URL_SEARCH_BUSINESS_REPORT,
      deleteUrl: URL_DELETE_BUSINESS_REPORT,
      createUrl: URL_CREATE_BUSINESS_REPORT,
      updateUrl: URL_UPDATE_BUSINESS_REPORT,
      reportTitle: 'Thống kê kết quả kinh doanh',
      tableTitle: 'Bảng kết quả kinh doanh',
      searchPlaceHolder: 'Nhập thông tin xe',
      showSearch: true,
      preprocessingReportsFunc: preprocessingReportsForBusinessResultReport,
      getValueExportFileFunc: getValueBusineesRevunueExportFile,
      preprocessingReportsFuncCustom: preprocessingReportsForBusinessResultReportCustom,

      activeTab: BUSSINESS_RESULT_TAB,
      tableExtends: mangementFeeData,
      isShowModal: false,
      isShowBtnSave: !SHOW_BTN_SAVE,
      footerPrintPdf: footerPrintPdfInlandRevunue,
      isConvertFlattedData: false
    };
  }

  componentDidMount() {
    this.handleSearch(1);
    // this.props
    //   .actionGetAllVehicles(this.props.companyId)
    //   .then((res) => {})
    //   .catch((err) => {
    //     toast.error(this.props.alertMessage, { containerId: 'bussinessResultReportNotificationToast' });
    //   });
    this.props.getAllDepartment();
  }

  componentWillReceiveProps(nextProps) {
    if (this.props.isReload !== nextProps.isReload) {
      this.handleSearch(1);
    }
  }

  handleOnMonthChange(event) {
    const value = event.target.value;
    this.props.setBusinessResultReportsSearchParams({
      month: value
    });
    const pageNo = 1;
    const search = { ...this.props.search, month: value };
    this.handleSearch(pageNo, search);
  }

  //   onChangeCarSelect = (value) => {
  //     this.props.setBusinessResultReportsSearchParams({
  //       searchValue: value
  //     });
  //   };

  extractSearchParams(search) {
    const searchParams = {
      //   tractorTrailerId: search.searchValue
      //     ? search.searchValue.reduce((acc, element, index) => {
      //         if (index === 0) {
      //           return `${element.value}`;
      //         } else {
      //           return `${acc},${element.value}`;
      //         }
      //       }, '')
      //     : '',
      monthYear: search.month
    };
    return searchParams;
  }

  handleSearch = (page = 1, search = this.props.search) => {
    const searchParams = this.extractSearchParams(search);
    const paramsPagination = { pageNumber: page, pageSize: this.props.pagination.pageSize };
    this.fetchReports(this.state.searchUrl, paramsPagination, searchParams);
    this.setState({ searching: true });
  };

  refetchDataActiveTab = (page, url) => {
    const searchParams = this.extractSearchParams(this.props.search);
    const paramsPagination = { pageNumber: page, pageSize: this.props.pagination.pageSize };
    this.fetchReports(url, paramsPagination, searchParams);
    this.setState({ searching: true });
  };

  fetchReports(url, paramsPagination, searchParams) {
    this.props
      .fetchBusinessResultReports(url, paramsPagination, searchParams)
      .then((res) => {})
      .catch((err) => {
        toast.error(this.props.reportAlertMessage, {
          containerId: 'bussinessResultReportNotificationToast',
          autoClose: TIME_SHOW_ALERT_MESS
        });
      });
  }

  onShowHideSearch = () => {
    const currentValue = !this.state.showSearch;
    this.setState({ showSearch: currentValue });
  };

  addRowDataReportInlandRevuenue() {
    this.props.addRowInlanRevunueReport();
  }

  handleOpenModal() {
    this.setState({
      isShowModal: !this.state.isShowModal
    });
  }

  handleCloseModal() {
    this.setState({
      isShowModal: false
    });
  }

  openModalAddDataMinningYard() {
    this.setState({
      isShowModal: !this.state.isShowModal
    });
  }

  renderBtnCreateFormData() {
    const { activeTab } = this.state;
    if (activeTab === INLAND_REVUNUE_TAB) {
      return (
        <Col style={{ float: 'right' }}>
          <Button
            type="button"
            color="success"
            className="float-right"
            disabled={!this.props.search.searchValue && !this.props.search.month}
            onClick={(event) => this.addRowDataReportInlandRevuenue()}
          >
            <i className="fa fa-plus-circle" /> Thêm mới
          </Button>
        </Col>
      );
    }
    // else if (activeTab === MINING_YARD_TAB) {
    //   return (
    //     <Col lg={3} md={3} sm={12}>
    //       <Button
    //         type="button"
    //         color="success"
    //         className="float-right"
    //         disabled={!this.props.search.searchValue && !this.props.search.month}
    //         onClick={(e) => this.openModalAddDataMinningYard()}
    //       >
    //         <i className="fa fa-plus-circle" /> Thêm mới
    //       </Button>
    //     </Col>
    //   );
    // }
    else {
      return;
    }
  }

  onClickBtnSaveMinningYarData(payload) {}

  renderModalAddDataMinningYard() {
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row className="mt-1">
            <Col sm={12} md={12} lg={12} xl={8}></Col>
            <Col sm={12} md={12} lg={12} xl={4}>
              <Modal
                backdrop='static'
                isOpen={this.state.isShowModal}
                toggle={() => this.handleOpenModal()}
                className={'modal-primary modal-lg ' + this.props.className}
              >
                <ModalHeader toggle={() => this.handleOpenModal()}>Thêm mới dữ liệu báo cáo khai thác bãi</ModalHeader>
                <ModalBody>
                  <FormAddMinningYardReport
                    handleCloseModal={() => this.handleCloseModal()}
                    onClickBtnSaveMinningYarData={(payload) => this.onClickBtnSaveMinningYarData(payload)}
                  />
                </ModalBody>
              </Modal>
            </Col>
          </Row>
        </Col>
      </Row>
    );
  }

  renderSearchForm = () => {
    // const cardBorderStyle = this.state.showSearch
    //   ? {
    //       border: '1px solid #c8ced3',
    //       borderRadius: 5
    //     }
    //   : {
    //       borderTop: '1px solid #c8ced3',
    //       borderLeft: 'none',
    //       borderRight: 'none',
    //       borderBottom: 'none',
    //       borderRadius: 0
    //     };
    // console.log('selectRef', this.searchSelectRef);

    return (
      <Row className="mb-1">
        <Col lg={3} md={6} sm={6}>
          <InputGroup>
            <InputGroupAddon addonType="prepend">
              <InputGroupText>
                <i className="fa fa-calendar"></i>
              </InputGroupText>
            </InputGroupAddon>
            <Input
              type="month"
              value={this.props.search.month}
              max={moment().format('YYYY-MM')}
              onChange={(value) => this.handleOnMonthChange(value)}
            />
          </InputGroup>
        </Col>
        {/*<Col lg={4} md={3} sm={12}>
                      <Select
                        ref={(ref) => (this.searchSelectRef = ref)}
                        placeholder={'Chọn xe'}
                        value={this.props.search.searchValue}
                        onChange={(values) => this.onChangeCarSelect(values)}
                        options={this.props.allCars.map((car) => ({
                          label: `${car.PrePlateNo}-${car.PlateNo}`,
                          value: car.Id
                        }))}
                        isMulti
                      />
                    </Col>*/}
        {/* <Col lg={3} md={3} sm={12}>
          <Button
            type="button"
            color="primary"
            disabled={!this.props.search.searchValue && !this.props.search.month}
            onClick={(event) => this.handleSearch(1)}
          >
            <i className="fa fa-search" /> Tìm kiếm
          </Button>
        </Col> */}
        {this.renderBtnCreateFormData()}
      </Row>
    );
  };

  changeActiveTab(
    activeTabId,
    preprocessingReportsFunc,
    tableExtends,
    searchUrl,
    deleteUrl,
    createUrl,
    updateUrl,
    isShowBtnSave,
    getValueExportFileFunc,
    preprocessingReportsFuncCustom
  ) {
    this.setState({
      activeTab: activeTabId,
      preprocessingReportsFunc: preprocessingReportsFunc,
      tableExtends: tableExtends,
      deleteUrl: deleteUrl,
      isShowBtnSave: isShowBtnSave,
      createUrl: createUrl,
      updateUrl: updateUrl,
      searchUrl: searchUrl,
      getValueExportFileFunc: getValueExportFileFunc,
      isConvertFlattedData: TAB_INFO[activeTabId].isConvertFlattedData,
      preprocessingReportsFuncCustom: preprocessingReportsFuncCustom
    });
    this.props.fetchSetupDialogColumns(TAB_INFO[activeTabId].screenName);
    this.refetchDataActiveTab(1, searchUrl);
  }

  renderNav = () => {
    return (
      <Nav tabs>
        <NavItem>
          <NavLink
            style={{ cursor: 'pointer' }}
            active={this.state.activeTab === BUSSINESS_RESULT_TAB}
            onClick={() => {
              this.changeActiveTab(
                BUSSINESS_RESULT_TAB,
                preprocessingReportsForBusinessResultReport,
                mangementFeeData,
                URL_SEARCH_BUSINESS_REPORT,
                URL_DELETE_BUSINESS_REPORT,
                URL_CREATE_BUSINESS_REPORT,
                URL_UPDATE_BUSINESS_REPORT,
                !SHOW_BTN_SAVE,
                getValueBusineesRevunueExportFile,
                preprocessingReportsForBusinessResultReportCustom
              );
            }}
          >
            Báo cáo kết quả kinh doanh
          </NavLink>
        </NavItem>
        <NavItem>
          <NavLink
            style={{ cursor: 'pointer' }}
            active={this.state.activeTab === INLAND_REVUNUE_TAB}
            onClick={() => {
              this.changeActiveTab(
                INLAND_REVUNUE_TAB,
                preprocessingReportsForInlandRevunueReport,
                null,
                URL_SEARCH_INLAND_REVUNUE,
                URL_DELETE_INLAND_REVUNUE,
                URL_CREATE_INLAND_REVUNUE,
                URL_UPDATE_INLAND_REVUNUE,
                SHOW_BTN_SAVE,
                getValueInlandRevunueExportFile
              );
            }}
          >
            Báo cáo doanh thu nội địa
          </NavLink>
        </NavItem>
        <NavItem>
          <NavLink
            style={{ cursor: 'pointer' }}
            active={this.state.activeTab === MINING_YARD_TAB}
            onClick={() => {
              this.changeActiveTab(
                MINING_YARD_TAB,
                preprocessingReportsForMiningYardReport,
                null,
                URL_SEARCH_MINING_REPORT,
                URL_DELETE_MINING_REPORT,
                URL_CREATE_MINING_REPORT,
                URL_UPDATE_MINING_REPORT,
                SHOW_BTN_SAVE,
                getValueMiningYardReportExportFile
              );
            }}
          >
            Báo cáo khai thác bãi
          </NavLink>
        </NavItem>
      </Nav>
    );
  };

  createDataMiningReport(parentId) {
    this.props.addRowInlanMiningYardReport(parentId);
  }

  onChangeRenderField(event, fieldName, index, lengthValidate, validateFuncs, type, item) {
    const value = event.target.value;
    const valueCheckValidate = [value, lengthValidate];
    const validateResult = validateEditableField(validateFuncs, valueCheckValidate);
    const validateMessage = getMessageValidate(validateResult);

    const dataEdit = {
      value: value,
      fieldName: fieldName,
      index: index,
      message: validateMessage,
      type: type,
      item: item,
      tabActive: this.state.activeTab,
      isEditable: true
    };

    this.props.handelChangeValueInput(dataEdit);
  }

  onClickDeleteBtn(id, index, parentId) {
    if (id) {
      this.props
        .deleteItemReportResult(this.state.deleteUrl, id)
        .then((res) => {
          toast.info(this.props.reportAlertMessage, {
            containerId: 'bussinessResultReportNotificationToast',
            autoClose: TIME_SHOW_ALERT_MESS
          });
        })
        .catch((err) => {
          toast.error(this.props.reportAlertMessage, {
            containerId: 'bussinessResultReportNotificationToast',
            autoClose: TIME_SHOW_ALERT_MESS
          });
        });
    } else {
      if (parentId) {
        this.props.removeRowMiningRevunueReport(index, parentId);
      } else {
        this.props.removeRowInlanRevunueReport(index);
      }
    }
  }

  extractPayloadCreate(payload) {
    const dataCreate = payload.filter((el) => {
      return !el.Id;
    });

    return dataCreate;
  }

  extractPayloadUpdate(payload) {
    const dataUpdate = payload.filter((el) => {
      return el.Id;
    });

    return dataUpdate;
  }

  findDataSubmit(payload) {
    const data = payload.filter((el) => {
      return el.isEdit === true;
    });

    return data;
  }

  processingDataSubmitFunc() {
    switch (this.state.activeTab) {
      case BUSSINESS_RESULT_TAB:
        return;
      case INLAND_REVUNUE_TAB:
        return this.handelSubmitDataInlandRevunue();
      case MINING_YARD_TAB:
        return this.handelSubmitDataMinningYardReport();
    }
  }

  handelSubmitDataInlandRevunue() {
    const { reports } = this.props;
    const dataSubmit = this.findDataSubmit(reports);
    const dataCreate = this.extractPayloadCreate(dataSubmit);
    const dataUpdate = this.extractPayloadUpdate(dataSubmit);
    const createFuncs =
      dataCreate && dataCreate.length === 0
        ? []
        : dataCreate.map((el) => {
            return this.props.createDataBusineesReport(this.state.createUrl, el);
          });
    const updateFuncs =
      !dataUpdate && dataUpdate.length === 0
        ? []
        : dataUpdate.map((el) => {
            return this.props.updateDataBusineesReport(this.state.updateUrl, el);
          });
    if (dataCreate.length > 0 || dataUpdate.length > 0) {
      const submitAll = Promise.all([...createFuncs, ...updateFuncs]);
      return submitAll
        .then((res) => {
          toast.info(this.props.reportAlertMessage, {
            containerId: 'bussinessResultReportNotificationToast',
            autoClose: TIME_SHOW_ALERT_MESS
          });
        })
        .catch((err) => {
          toast.error(this.props.reportAlertMessage, {
            containerId: 'bussinessResultReportNotificationToast',
            autoClose: TIME_SHOW_ALERT_MESS
          });
        });
    }
  }

  handelSubmitDataMinningYardReport() {
    const { reports } = this.props;
    this.props
      .createDataBusineesReport(this.state.createUrl, reports)
      .then((res) => {
        toast.info(this.props.reportAlertMessage, {
          containerId: 'bussinessResultReportNotificationToast',
          autoClose: TIME_SHOW_ALERT_MESS
        });
      })
      .catch((err) => {
        toast.error(this.props.reportAlertMessage, {
          containerId: 'bussinessResultReportNotificationToast',
          autoClose: TIME_SHOW_ALERT_MESS
        });
      });
  }

  onClickBtnSave() {
    this.processingDataSubmitFunc();
  }

  render() {
    const searchDate = this.props.search.month ? `tháng ${moment(this.props.search.month).format('MM-YYYY')}` : '';
    return (
      <Fragment>
        {this.renderModalAddDataMinningYard()}
        <ToastContainer containerId={'bussinessResultReportNotificationToast'} position={toast.POSITION.TOP_CENTER} />
        <ReportForm
          {...TAB_INFO[this.state.activeTab]}
          title={this.state.title}
          exportTitle={`${TAB_INFO[this.state.activeTab]?.screenTitle} ${searchDate}`}
          reportUrl={this.state.reportUrl}
          searchUrl={this.state.searchUrl}
          reportTitle={`${TAB_INFO[this.state.activeTab]?.screenTitle} ${searchDate}`}
          tableTitle={`${this.state.tableTitle} ${searchDate}`}
          searchPlaceHolder={this.state.searchPlaceHolder}
          customNav={{ render: this.renderNav }}
          preprocessingReportsFunc={this.state.preprocessingReportsFunc}
          customSearch={{
            render: this.renderSearchForm,
            extractSearchParams: this.extractSearchParams,
            searching: this.state.searching
          }}
          tableExtends={this.state.tableExtends}
          footerPrintPdf={this.state.footerPrintPdf}
          mapReport={{}}
          mapValueExportFile={this.state.getValueExportFileFunc}
          isShowBtnSave={this.state.isShowBtnSave}
          onClickBtnSave={() => this.onClickBtnSave()}
          onChangeFunc={(value, fieldName, index, lengthValidate, validateFuncs, type, item) =>
            this.onChangeRenderField(value, fieldName, index, lengthValidate, validateFuncs, type, item)
          }
          onDeleteFunc={(id, index, parentId) => this.onClickDeleteBtn(id, index, parentId)}
          createDataMiningReport={(parentId) => this.createDataMiningReport(parentId)}
          isConvertFlattedData={this.state.isConvertFlattedData}
          fixedPdfColumns={convertColumnsDisplayPdf(this.props.displayColumns)}
          haveTypesIndex={this.state.activeTab === BUSSINESS_RESULT_TAB}
          formatRow={
            this.state.activeTab === BUSSINESS_RESULT_TAB
              ? [
                  {
                    condition: (record, index) => !Number(record.no),
                    style: {
                      fontWeight: 600
                      // backgroundColor: '#ced2d8'
                    }
                  }
                ]
              : null
          }
          preprocessingReportsFuncCustom={this.state.preprocessingReportsFuncCustom}
          tabActive={this.state.activeTab}
        />
      </Fragment>
    );
  }
}

function mapStateToProps(state) {
  return {
    ...state.businessResultReportStore,
    allCars: state.vehicleInfoStore.allData.data,
    pagination: state.reportStore.pagination,
    alertMessage: state.vehicleInfoStore.alertMessage,
    search: state.businessResultReportStore.search,
    companyId: state.authStore.companyId,
    reportAlertMessage: state.reportStore.alertMessage || state.businessResultReportStore.alertMessage,
    reports: state.businessResultReportStore.reports,
    displayColumns: state.setupDialogStore.displayColumns
  };
}

export default connect(mapStateToProps, {
  actionGetAllVehicles,
  fetchBusinessResultReports,
  setBusinessResultReportsSearchParams,
  fetchSetupDialogColumns,
  addRowInlanRevunueReport,
  handelChangeValueInput,
  deleteItemReportResult,
  createDataBusineesReport,
  updateDataBusineesReport,
  removeRowInlanRevunueReport,
  addRowInlanMiningYardReport,
  removeRowMiningRevunueReport,
  getAllDepartment
})(BusinessResultReport);
