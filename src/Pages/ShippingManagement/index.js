import React from "react";
import ContentEditable from "react-contenteditable";
import { DateRangePicker } from "react-dates";
import { connect } from "react-redux";
import { toast, ToastContainer } from "react-toastify";
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  Col,
  FormGroup,
  InputGroup,
  InputGroupAddon,
  InputGroupText,
  Modal,
  ModalBody,
  ModalHeader,
  Row,
} from "reactstrap";
import { actionGetAllCustomersByType, actionGetRoutes } from "actions";
import { getShippingLine } from "actions/depositShell";
import { getDataNormSetting } from "actions/norm/NormSetting";
import { actionGetSeaTransportConsignment } from "actions/ordermanagement";
import {
  actionChangeContractTransportFeePrice,
  actionChangeRealTransportFeePrice,
  actionCreateShippingManagement,
  actionDeleteShippingManagement,
  actionGetShippingManagement,
  actionUpdateShippingManagement,
} from "actions/report/shippingmanagement";
import { getSettingInfoByGroupId } from "actions/settingInfo.js";
import { fetchSetupDialogColumns } from "actions/setupDialogAction.js";
import { fetchSetupDialogColumnsFormulas } from "actions/setupDialogFormularAction";
import { actionGetAllUsers } from "actions/UserManagementAction";
import { Tooltip } from "antd";
import { downloadExcel } from "commons/exportUtils";
import { convertToNumber } from "commons/formatedNumber";
import { formatNumberToReadableString } from "commons/MathUtils";
import { convertMapToList } from "commons/NormFormulaUtils";
import { getValue, normalizeToOptions } from "commons/SelectUtils";
import {
  CUSTOMER_TYPE,
  SCREEN_NAME,
  SEA_TRANSPORT_FEE_KEY,
  TRUCKING_TYPE,
} from "const/common";
import {
  EMPTY_PAGING_RESULT_MSG,
  EMPTY_SEARCH_RESULT_MSG,
  PAGE_SIZE,
  SEA_TRANSPORT_FEE_SCREEN,
  TIME_SHOW_ALERT_MESS,
} from "const/common.js";
import { styleWithCard, styleWithScrollTable } from "const/styleConstant";
import HeaderCardTitleAndZoom from "containers/HeaderCardTitleAndZoom";
import httpClient from "HttpClient";
import moment from "moment";
import CustomizePaginationNew from "views/CustomizePaginationNew";
import SetupDialog from "views/SetupDialog/index.js";

import MyFormCreateUpdate from "./form/edit";

import "react-dates/initialize";
import "react-dates/lib/css/_datepicker.css";
import "./react_dates_overrides.css";
import "./style.css";

const CustomizeTable = React.lazy(
  () => import("../../views/CustomizeTable/CustomizeTable"),
);
const DeletePopConfirm = React.lazy(
  () => import("../../views/DeletePopConfirm/DeletePopConfirm"),
);
const TITLE_EDIT_FORM = "Cập nhật thông tin vận tải biển";
const TITLE_CREATE_FORM = "Thêm mới thông tin vận tải biển";

class ShippingManagement extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      renderAlert: false,
      listPerPage: [],
      searchValue: "",
      showSearch: true,
      isShowModal: false,
      modalStatus: "create",
      modalData: [],
      isShowModalSetup: false,
      currentPage: 1,
      fromdate: moment().startOf("month"),
      todate: moment(),
      searchPayload: {
        Page: 1,
        PageSize: import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE,
        fromdate: moment().startOf("month").format("yyyy-MM-DD"),
        todate: moment().format("yyyy-MM-DD"),
        RouteId: "",
        ShippingLineId: "",
        ContSerial: "",
      },
      isLoadingSubmitRealFee: false,
      isLoadingSubmitContractFee: false,
      onChangeIndex: -1,
    };
    this.table = React.createRef();
  }

  componentDidMount() {
    this.props.actionGetAllCustomersByType(CUSTOMER_TYPE.CUSTOMER);
    this.props
      .fetchSetupDialogColumns("ShippingManagement")
      .then((res) => {
        this.handleSearch();
        // this.props.getShippingManagement(this.state.searchPayload);
        this.props.fetchSetupDialogColumnsFormulas(SEA_TRANSPORT_FEE_SCREEN);
        this.props.getDataNormSetting();
      })
      .catch((err) => {
        this.toastError();
      });

    this.props.getSettingInfoByGroupId(2);
    this.props.getAllUsers();
    this.props.getShippingLine();
    this.props.actionGetRoutes();
    this.props.getSeaTransportConsignment();
  }

  onClickSetup = () => {
    this.setState({
      isShowModalSetup: !this.state.isShowModalSetup,
    });
  };

  handleOpenModal(status) {
    const item = {
      ExpireDate: moment().format("yyyy-MM-DD"),
      Quantity: 1,
    };
    this.setState({
      isShowModal: !this.state.isShowModal,
      modalStatus: status,
      modalData: item,
    });
  }

  handleCloseModal() {
    this.setState({
      isShowModal: false,
    });
  }

  handleCloseModalSetup() {
    this.setState({
      isShowModalSetup: false,
    });
  }

  onChangeSearchValue = (e) => {
    this.setState({
      searchValue: {
        value: e.target.value,
      },
    });
  };

  onSearchData = (data) => {
    const searchPayload = {
      ...this.state.searchPayload,
      RouteId: data?.Route?.Id ?? "",
      ShippingLineId: data?.ShippingLine?.value ?? "",
      CustomerId: data?.Customers?.value ?? "",
      ConsignmentCode: data?.ConsignmentCode ?? "",
    };
    this.handleSearch(1, searchPayload);
  };

  handleSearch = (page = 1, searchPayload = this.state.searchPayload) => {
    const payload = {
      ...searchPayload,
      fromdate: searchPayload?.fromdate ? searchPayload.fromdate : "",
      todate: searchPayload?.todate ? searchPayload.todate : "",
      page: page || 1,
      pagesize: import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE,
    };
    this.props.getShippingManagement(payload).catch((err) => {
      this.toastError();
    });
  };

  onClickEdit(item, status) {
    this.setState({
      modalData: item,
      isShowModal: true,
      modalStatus: status,
    });
  }

  convertDataCalculateNorm(item) {
    const nextRoutes =
      typeof item.Routes === "number" ? item.Route : item.Routes;
    const nextShippingLine = getValue(item?.ShippingLineId);
    const nextCont = item.ConsignmentContainer;
    const routeId = nextRoutes?.Id ?? null;

    // const startingPoint = nextRoutes?.StartingPointId ?? null;
    // const destinationPoint = nextRoutes?.DestinationId ?? null;
    const params = {
      ...item,
      routes: nextRoutes,
      ShippingLineId: nextShippingLine,
      nextCont: nextCont,
      routeId,
      StatusId: getValue(item.Status),
      IncurredCost: item.OtherFees ? convertToNumber(item.OtherFees) : null,
      ContainerIds: item.ConsignmentContainer
        ? item.ConsignmentContainer.map((e) => {
            return {
              ...e,
              Id: e.value ?? e.Id,
              RealTransportFeePrice: e.RealTransportFeePrice ?? 0,
              ContractTransportFeePrice: e.ContractTransportFeePrice ?? 0,
            };
          })
        : [],
      // startingPoint,
      // destinationPoint
    };
    return params;
  }

  createInputParams(cont, params) {
    // const startingPointId = params.startingPoint;
    // const destinationId = params.destinationPoint;
    const routeId = params.routeId ?? params.routes ?? params.RouteId;
    const containerInfoId = cont.ContCategoryId ?? "";
    const inputParams = {
      ...params,
      //   startingPointId,
      //   destinationId,
      routeId,
      contCategory: containerInfoId + "",
      weight: cont?.Weight,
      shippingLineId: params?.ShippingLineId ?? null,
      truckingTypeId: TRUCKING_TYPE.CONT,
    };

    delete inputParams["nextCont"];

    return inputParams;
  }

  calculatingSeaTransportFee(params, item) {
    const { nextCont } = params;
    const calFunction = this.props.functions[SEA_TRANSPORT_FEE_KEY];
    const settingField =
      this.props.settingFields[SEA_TRANSPORT_FEE_SCREEN].flattedColumns;
    return Promise.allSettled(
      nextCont.map((cont, index) => {
        const inputParams = this.createInputParams(cont, params);
        return calFunction
          ? calFunction(inputParams)(httpClient, {
              convertMapToList,
              settingField,
            }).then((res) => {
              Object.keys(res).forEach((field) => {
                cont[field] = res[field];
              });
              return cont;
            })
          : Promise.resolve(cont);
      }),
    ).finally((res) => {
      const currentCont = nextCont.map((cont) => {
        const newCont = {
          ...cont,
        };
        const TRUCKING_FEE_FIELDS = [
          "RealTransportFeePrice",
          "ContractTransportFeePrice",
          // 'TruckingFee',
          // 'TruckingFeeContract'
        ];
        TRUCKING_FEE_FIELDS.forEach((field) => {
          newCont[field] = cont[field];
        });
        return newCont;
      });
      item.ContSerial = currentCont;
      //   this.setState({ truckingFeeLoading: false });
    });
  }

  trackingNorm = async (params, item) => {
    let itemUpdated = { ...item };
    await this.calculatingSeaTransportFee(params, itemUpdated);

    const promiseAll = [this.calculatingSeaTransportFee(params, itemUpdated)];
    Promise.allSettled(promiseAll)
      .then((res) => {})
      .catch((err) => {})
      .finally(() => {
        this.setState({ loadingSubmitFetchNorm: true });
        clearTimeout(this.timeout);
        this.timeout = setTimeout(() => {
          delete params.routeId;
          params = {
            ...params,
            ShippingLineId: getValue(params.ShippingLineId),
            StatusId: params.Status?.value
              ? params.Status?.value
              : (params.Status?.Id ?? null),
            RouteId: getValue(params.Routes),
            BillNo: params.BillCode ?? "",
            IncurredCost: params.OtherFees
              ? convertToNumber(params.OtherFees)
              : null,
            ContainerIds: params.ConsignmentContainer
              ? params.ConsignmentContainer.map((e) => {
                  return { ...e, Id: e.value ?? e.Id };
                })
              : [],
            EndDate: params.DestinationTime ?? null,
          };
          console.log(
            "🚀 ~ file: index.js ~ line 306 ~ ShippingManagement ~ this.timeout=setTimeout ~ params",
            params,
          );

          delete params.Status;
          const action = params.Id
            ? this.props.updateShippingManagement(params)
            : this.props.createShippingManagement(params);
          action
            .then((res) => {
              this.handleSearch(1);
              this.handleCloseModal();
              this.toastSuccess();
            })
            .catch((err) => this.toastError());
        }, 1000);
      });
  };

  onHandleSubmit = (payload, isRefreshNorm) => {
    const params = this.convertDataCalculateNorm(payload);
    if (isRefreshNorm) {
      this.trackingNorm(params, payload);
    } else {
      if (payload.IsUpdated) {
        delete params.Status;
        this.props.updateShippingManagement(params).then((res) => {
          this.handleSearch(1);
          this.handleCloseModal();
          this.toastSuccess();
        });
      } else {
        this.trackingNorm(params, payload);
      }
    }
  };

  refetchNorm = (item) => {
    const payload = { ...item, Routes: item.RouteId };
    this.onHandleSubmit(payload, true);
  };

  toastSuccess = () => {
    if (this.toast) {
      toast.dismiss(this.toast);
    }
    this.toast = toast.info(this.props.message, {
      containerId: "annualFeeShippingManagementToast",
      autoClose: TIME_SHOW_ALERT_MESS,
    });
  };

  toastError = () => {
    if (this.toast) {
      toast.dismiss(this.toast);
    }
    this.toast = toast.error(this.props.message, {
      containerId: "annualFeeShippingManagementToast",
      autoClose: TIME_SHOW_ALERT_MESS,
    });
  };

  onClickDelete(id) {
    this.props
      .deleteShippingManagement(id)
      .then((res) => {
        let pageNo = this.props.pagination.pageNo;
        if (this.props.listPerPage.length === 1 && pageNo !== 1) {
          pageNo--;
        }
        const searchPayload = { ...this.state.searchPayload, page: pageNo };
        this.handleSearch();
        // this.props.getShippingManagement(searchPayload);
        this.toastSuccess();
      })
      .catch((err) => {
        this.toastError();
      });
  }

  onChangePage(e) {
    this.setState({
      currentPage: e,
    });
    this.handleSearch(e);
  }

  exportExel() {
    downloadExcel(
      `${SCREEN_NAME.SHIPPING_MANAGEMENT.key}TableData`,
      `${SCREEN_NAME.SHIPPING_MANAGEMENT.value}.xlsx`,
      "Data",
      this.props.columns,
      "Vận tải biển",
      this.props.dataItems,
    );
  }

  renderShowAlert() {
    return (
      <React.Fragment>
        <ToastContainer
          enableMultiContainer
          containerId={"notificationToast"}
          position={toast.POSITION.TOP_CENTER}
        />
      </React.Fragment>
    );
  }

  renderActions(item) {
    return (
      <React.Fragment>
        <Tooltip title="Lấy lại định mức">
          <Button
            color="warning"
            onClick={() => this.refetchNorm(item)}
            size={"sm"}
          >
            <i className="fa fa-refresh" aria-hidden="true"></i>
          </Button>
        </Tooltip>
        <Tooltip title="Cập nhật">
          <Button
            className="button-action mr-1"
            onClick={() => this.onClickEdit(item, "edit")}
            color="warning"
          >
            {" "}
            <i className="fa fa-edit" aria-hidden="true"></i>{" "}
          </Button>
        </Tooltip>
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
        />
      </React.Fragment>
    );
  }

  renderSetupDialog() {
    return (
      <div>
        <SetupDialog
          isShowModal={this.state.isShowModalSetup}
          screenName="ShippingManagement"
          handleCloseModal={() => this.handleCloseModalSetup()}
        />
      </div>
    );
  }

  renderExportFile() {
    return (
      <div>
        <Row>
          <Col md="3" xs="3">
            <HeaderCardTitleAndZoom title="Vận tải biển" />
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
                ></i>{" "}
                Excel
              </Button>
              {/* <Button
                className="btn ml-2"
                onClick={(event) => this.onClickDownloadPdf()}
                disabled={this.props.listPerPage ? false : true}
              >
                <i className="fa fa-file-pdf" style={{ color: 'red' }}></i> Pdf
              </Button> */}

              <Button
                color="secondary"
                className="btn ml-2"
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

  renderHeaderTable() {
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row className="mt-1">
            <Col sm={12} md={12} lg={12} xl={4}>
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
                  <MyFormCreateUpdate
                    modalStatus={this.state.modalStatus}
                    defaultValue={this.state.modalData}
                    handleCloseModal={() => this.handleCloseModal()}
                    onHandleSubmit={(payload) => this.onHandleSubmit(payload)}
                    users={this.props.users}
                    listShippingLine={this.props.listShippingLine}
                    listRoute={this.props.listRoute}
                    listSeaConsignment={this.props.listSeaConsignment}
                  />
                </ModalBody>
              </Modal>
            </Col>
          </Row>
        </Col>
      </Row>
    );
  }

  mapReceivers = (receivers) => {
    const listConsignment = [];
    const listGroup = [];
    const listUser = [];
    receivers.forEach((element) => {
      if (element.User) {
        listUser.push(element.User.FullName);
      } else if (element.Consignment) {
        listConsignment.push(element.Consignment.ConsignmentCode);
      } else if (element.Group) {
        listGroup.push(element.Group.GroupName);
      }
    });
    const list = listGroup.concat(listUser).concat(listConsignment);
    return list.join(", ");
  };

  onHandleDateChange(startDate, endDate) {
    const currentSearchPayload = this.state.searchPayload;
    this.setState({
      searchPayload: {
        ...currentSearchPayload,
        fromdate: startDate?.format("yyyy-MM-DD"),
        todate: endDate?.format("yyyy-MM-DD"),
      },
      fromdate: startDate,
      todate: endDate,
    });
    const searchPayload = {
      ...currentSearchPayload,
      fromdate: startDate?.format("yyyy-MM-DD"),
      todate: endDate?.format("yyyy-MM-DD"),
    };
    this.handleSearch(1, searchPayload);
  }

  onChangeFee(e, index, type) {
    let { isLoadingSubmitContractFee, isLoadingSubmitRealFee } = this.state;
    if (type === 0) {
      isLoadingSubmitRealFee = true;
    } else {
      isLoadingSubmitContractFee = true;
    }
    this.setState({
      isLoadingSubmitRealFee: isLoadingSubmitRealFee,
      isLoadingSubmitContractFee: isLoadingSubmitContractFee,
      onChangeIndex: index,
    });
  }

  submitRealTransportFeePrice = (event, childIndex, parentIndex) => {
    const { listPerPage } = this.props;
    const RealTransportFeePrice = event?.target?.textContent
      ? convertToNumber(event.target.textContent)
      : 0;
    let isUpdate = true;
    let itemParent = listPerPage[parentIndex];
    let consignmentContainer = itemParent?.ConsignmentContainer ?? [];
    const itemUpdate = consignmentContainer[childIndex] ?? {};
    const itemUpdated = {
      ...itemUpdate,
      RealTransportFeePrice: RealTransportFeePrice,
    };
    let consignmentContainerUpdated = [...consignmentContainer];
    consignmentContainerUpdated.splice(childIndex, 1, itemUpdated);
    const dataSubmit = {
      ...itemParent,
      IsUpdated: true,
      ContainerIds: consignmentContainerUpdated,
      //   ContainerIds: item.ConsignmentContainer
      //     ? item.ConsignmentContainer.map((e) => {

      //         if (e.Id === el.Id && RealTransportFeePrice !== e.RealTransportFeePrice) {
      //           isUpdate = true;
      //           return {
      //             ...e,
      //             RealTransportFeePrice: RealTransportFeePrice
      //           };
      //         } else return e;
      //       })
      //     : []
    };

    if (isUpdate) {
      this.props
        .updateShippingManagement(dataSubmit)
        .then((res) => {
          this.handleSearch(1);
          this.toastSuccess();
          this.setState({ isLoadingSubmitRealFee: false, onChangeIndex: -1 });
        })

        .catch((err) => {
          this.toastError();
        });
    }
  };

  submitContractTransportFeePrice(event, childIndex, parentIndex) {
    const { listPerPage } = this.props;
    const ContractTransportFeePrice = event?.target?.textContent
      ? convertToNumber(event.target.textContent)
      : 0;
    let isUpdate = true;
    let itemParent = listPerPage[parentIndex];
    let consignmentContainer = itemParent?.ConsignmentContainer ?? [];
    const itemUpdate = consignmentContainer[childIndex] ?? {};
    const itemUpdated = {
      ...itemUpdate,
      ContractTransportFeePrice: ContractTransportFeePrice,
    };
    let consignmentContainerUpdated = [...consignmentContainer];
    consignmentContainerUpdated.splice(childIndex, 1, itemUpdated);
    const dataSubmit = {
      ...itemParent,
      IsUpdated: true,
      ContainerIds: consignmentContainerUpdated,
      //   ContainerIds: item.ConsignmentContainer
      //     ? item.ConsignmentContainer.map((e) => {

      //         if (e.Id === el.Id && RealTransportFeePrice !== e.RealTransportFeePrice) {
      //           isUpdate = true;
      //           return {
      //             ...e,
      //             RealTransportFeePrice: RealTransportFeePrice
      //           };
      //         } else return e;
      //       })
      //     : []
    };
    if (isUpdate) {
      this.props
        .updateShippingManagement(dataSubmit)
        .then((res) => {
          this.handleSearch(1);
          this.toastSuccess();
          this.setState({
            isLoadingSubmitContractFee: false,
            onChangeIndex: -1,
          });
        })

        .catch((err) => {
          this.toastError();
        });
    }
  }

  renderSearchAddForm() {
    return (
      <Row className="align-items-center">
        <Col lg={12} md={12} sm={12}>
          <div>
            <Row
              form
              style={{ display: "flex", justifyContent: "space-between" }}
            >
              <Col lg={5} md={12} sm={12}>
                <FormGroup>
                  <InputGroup>
                    <InputGroupAddon addonType="prepend">
                      <InputGroupText>
                        <i className="fa fa-calendar"></i>
                        <span
                          style={{ fontStyle: "italic", marginLeft: "5px" }}
                        >
                          Ngày giờ đi
                        </span>
                      </InputGroupText>
                    </InputGroupAddon>
                    <DateRangePicker
                      startDate={
                        this.state.fromdate ? this.state.fromdate : null
                      }
                      startDatePlaceholderText="Từ ngày"
                      endDatePlaceholderText="Đến ngày"
                      startDateId="startDate"
                      endDate={this.state.todate ? this.state.todate : null}
                      endDateId="endDate"
                      onDatesChange={({ startDate, endDate }) =>
                        this.onHandleDateChange(startDate, endDate)
                      }
                      focusedInput={this.state.focusedInput}
                      onFocusChange={(focusedInput) => {
                        this.setState({ focusedInput });
                      }}
                      isOutsideRange={(day) => false}
                      displayFormat="DD/MM/YYYY"
                      enableOutsideDays
                      showClearDates
                      minimumNights={0}
                    />
                  </InputGroup>
                </FormGroup>
              </Col>
              <Col lg={7} md={12} sm={12}>
                <InputGroup style={{ justifyContent: "flex-end" }}>
                  <Button
                    className="float-right"
                    color="success"
                    onClick={() => this.handleOpenModal("create")}
                  >
                    <i className="fa fa-plus" /> Vận tải biển
                  </Button>
                  <InputGroupAddon
                    addonType="prepend"
                    style={{ marginLeft: 5 }}
                  >
                    <CustomizePaginationNew
                      {...this.props.pagination}
                      onChange={(page) => this.onChangePage(page)}
                    />{" "}
                  </InputGroupAddon>
                </InputGroup>
              </Col>
            </Row>
          </div>
        </Col>
      </Row>
    );
  }

  getRenderInputValue = (item) => {
    const isNotHtmlObject = typeof item !== "object";
    const result = isNotHtmlObject ? item : (item?.props?.html ?? "");
    return result;
  };

  renderTableData() {
    const { loading } = this.props;
    const { pagination, listPerPage } = this.props;
    // const { isLoadingSubmitContractFee, isLoadingSubmitRealFee, onChangeIndex } = this.state;
    const ShippingLine = this.props?.listShippingLine?.map((e) => {
      return {
        value: e.Id,
        label: e.ShippingLine,
      };
    });
    const listCustomers = this.props?.allCustomers?.map((item) => {
      return { value: item.Id, label: item.CustomerName };
    });
    return (
      <React.Fragment>
        <CustomizeTable
          id={`${SCREEN_NAME.SHIPPING_MANAGEMENT.key}TableData`}
          bordered
          responsive
          ref={this.table}
          pageSize={parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE)}
          column={this.props.columns}
          className={styleWithScrollTable("max-content-carmanage")}
          loading={loading}
          messageOnEmpty={
            this.props.isSearch
              ? EMPTY_SEARCH_RESULT_MSG
              : EMPTY_PAGING_RESULT_MSG
          }
          dataSource={listPerPage.map((item, i) => {
            return {
              ...item,
              STT: i + 1 + PAGE_SIZE * (this.props.pagination.pageNo - 1),
              Actions: this.renderActions(item),
              Route: item.Route?.RouteName ?? "",
              ShippingLine: item.ShippingLine?.ShippingLine ?? "",
              DepartureDate: item.DepartureDate
                ? moment(item.DepartureDate).format("DD/MM/yyyy")
                : "",
              ContSerial: item.ConsignmentContainer
                ? item.ConsignmentContainer.map((e) => e.ContSerialNo)
                : [],
              ConsignmentCode: item.ConsignmentContainer
                ? item.ConsignmentContainer.map(
                    (e) => e.Consignment?.ConsignmentCode ?? "",
                  )
                : [],
              Customers: item.ConsignmentContainer
                ? item.ConsignmentContainer.map(
                    (e) => e.Consignment?.Customer?.CustomerName ?? "",
                  )
                : [],
              RealTransportFeePrice: item.ConsignmentContainer
                ? item.ConsignmentContainer.map((el, childIndex) => {
                    return (
                      <ContentEditable
                        key={i}
                        className="edit-content"
                        html={String(
                          el.RealTransportFeePrice
                            ? formatNumberToReadableString(
                                el.RealTransportFeePrice,
                              )
                            : "",
                        )}
                        onBlur={(event) =>
                          this.submitRealTransportFeePrice(event, childIndex, i)
                        }
                        // disabled={isLoadingSubmitRealFee && onChangeIndex !== childIndex}
                        // onChange={(e) => this.onChangeFee(e, childIndex, 0)}
                      />
                    );
                  })
                : [],
              ContractTransportFeePrice: item.ConsignmentContainer
                ? item.ConsignmentContainer.map((el, childIndex) => {
                    return (
                      <ContentEditable
                        key={i}
                        className="edit-content"
                        html={String(
                          el.ContractTransportFeePrice
                            ? formatNumberToReadableString(
                                el.ContractTransportFeePrice,
                              )
                            : "",
                        )}
                        onBlur={(event) =>
                          this.submitContractTransportFeePrice(
                            event,
                            childIndex,
                            i,
                          )
                        }
                        // disabled={isLoadingSubmitContractFee && onChangeIndex !== childIndex}
                        // onChange={(e) => this.onChangeFee(e, childIndex, 1)}
                      />
                    );
                  })
                : [],
              ContCategory: item.ConsignmentContainer
                ? item.ConsignmentContainer.map(
                    (e) => e.ContCategory?.Abbr ?? "",
                  )
                : [],
              Category: item.Status?.StatusName ?? "",
              VesselNo: item.ShipName ?? "",
            };
          })}
          pagination={{
            customizable: true,
          }}
          allowSelection
          filterBy={{
            ShippingLine: { options: ShippingLine, isNotMulti: true },
            Route: { options: this.props.listRoute, isNotMulti: true },
            Customers: { options: listCustomers, isNotMulti: true },
            ConsignmentCode: "input",
            onSearch: this.onSearchData,
          }}
          summaryBy={{
            label: "Tổng",
            aggregations: [
              "ContractTransportFeePrice",
              "RealTransportFeePrice",
            ].map((item) => {
              return {
                index: item,
                func: "sum",
                getValue: this.getRenderInputValue,
              };
            }),
          }}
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
            <Card className={styleWithCard()}>
              {this.renderSetupDialog()}
              <CardHeader>{this.renderExportFile()}</CardHeader>
              <CardBody>
                {this.renderHeaderTable()}
                {this.renderSearchAddForm()}
                {this.renderTableData()}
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
    ...state.shippingManagementStore,
    listPerPage: state.shippingManagementStore.listPerPage,
    pagination: state.shippingManagementStore.pagination,
    message: state.shippingManagementStore.message,
    columns: state.setupDialogStore.displayColumns,
    displayColumnInfos: state.setupDialogStore.displayColumnInfos,
    dataItems: state.settingInfoStore.dataItems,
    formulas: state.normSettingStore.formulas,
    functions: state.normSettingStore.functions,
    settingFields: state.setupDialogFormularStore.settingFields,
    users: state.userStore.users,
    listShippingLine: state.depositShellReducers.listShippingLine,
    listRoute: normalizeToOptions(state.oilNormReducers.listRoute, "RouteName"),
    allCustomers: state.customerStore.allCustomersByType?.data,
    listSeaConsignment: normalizeToOptions(
      state.orderManagementStore?.customsCleanrances?.data ?? [],
      (item) => item.ConsignmentCode,
    ),
  };
};

const mapDispatchToProps = (dispatch) => {
  return {
    getShippingManagement: (payload) =>
      dispatch(actionGetShippingManagement(payload)),
    getSettingInfoByGroupId: (id) => dispatch(getSettingInfoByGroupId(id)),
    fetchSetupDialogColumns: (screenName) =>
      dispatch(fetchSetupDialogColumns(screenName)),
    createShippingManagement: (payload) =>
      dispatch(actionCreateShippingManagement(payload)),
    updateShippingManagement: (payload) =>
      dispatch(actionUpdateShippingManagement(payload)),
    deleteShippingManagement: (id) =>
      dispatch(actionDeleteShippingManagement(id)),
    fetchSetupDialogColumnsFormulas: (screenName) => {
      dispatch(fetchSetupDialogColumnsFormulas(screenName));
    },
    getDataNormSetting: (screenName) => {
      dispatch(getDataNormSetting(screenName));
    },
    getAllUsers: () => dispatch(actionGetAllUsers()),
    getShippingLine: () => dispatch(getShippingLine()),
    actionGetRoutes: () => dispatch(actionGetRoutes()),
    actionGetAllCustomersByType: (type) =>
      dispatch(actionGetAllCustomersByType(type)),
    getSeaTransportConsignment: () =>
      dispatch(actionGetSeaTransportConsignment()),
    actionChangeRealTransportFeePrice: (value, contId, shipmentId, list) =>
      dispatch(
        actionChangeRealTransportFeePrice(value, contId, shipmentId, list),
      ),
    actionChangeContractTransportFeePrice: (value, contId, shipmentId, list) =>
      dispatch(
        actionChangeContractTransportFeePrice(value, contId, shipmentId, list),
      ),
  };
};
export default connect(mapStateToProps, mapDispatchToProps)(ShippingManagement);
