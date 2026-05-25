import React, { memo, useCallback, useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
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
  Modal,
  ModalBody,
  ModalHeader,
  Row,
} from "reactstrap";
import {
  exportExcel,
  fetchAllCustomers,
  fetchSetupDialogColumns,
  getSettingInfoByGroupId,
} from "actions";
import {
  createCustomerCareAction,
  deleteCustomerCareAction,
  getConsimentGoodsTypeAction,
  getCustomerCareAction,
  getCustomerCareActionAll,
  getCustomerInforAction,
  getDeclarationFlow,
  getRouterInfoAction,
  getStandardFeeAction,
  getTruckingTypeInfoAction,
  getUnitAction,
  updateCustomerCareAction,
} from "actions/CustomerServiceAction";
import { downloadExcel } from "commons/exportUtils";
import { convertToNumber } from "commons/formatedNumber";
import { GetAllDataDowload } from "commons/GetAllDataDowload";
import { formatNumberToReadableString } from "commons/MathUtils";
import { getValue } from "commons/SelectUtils";
import { BTN_SAVE_AND_CONTINUE, PAGE_SIZE, SCREEN_NAME } from "const/common";
import { styleWithCard, styleWithScrollTable } from "const/styleConstant";
import HeaderCardTitleAndZoom from "containers/HeaderCardTitleAndZoom";
import CustomizePaginationNew from "views/CustomizePaginationNew";
import CustomizeTable from "views/CustomizeTable/CustomizeTable";
import DeletePopConfirm from "views/DeletePopConfirm/DeletePopConfirm";
import SetupDialog from "views/SetupDialog";
import { CustomBtn } from "views/UtitButton/CustomBtn";

import ModalForm from "./modalForm";
import { Tooltip } from "antd";
import { InfoCircleOutlined, EditOutlined, PlusOutlined, SettingOutlined, CopyOutlined } from '@ant-design/icons';
import { headerPaging } from "const/styleConstant";

const FeeNameType = [
  {
    value: 1,
    Id: 1,
    label: "Phí hải quan",
  },
  {
    value: 2,
    Id: 2,
    label: "Phí chi hộ trả hộ",
  },
  {
    value: 3,
    Id: 3,
    label: "Phí lưu kho",
  },
  {
    value: 4,
    Id: 4,
    label: "Phí",
  },
  {
    value: 8,
    Id: 8,
    label: "Dịch vụ thông quan",
  },
  {
    value: 9,
    Id: 9,
    label: "Chứng từ",
  },
  {
    value: 14,
    Id: 14,
    label: "Phí dịch vụ",
  },
  {
    value: 15,
    Id: 15,
    label: "Cước vận chuyển phát sinh",
  },
];

const Index = () => {
  const dispatch = useDispatch();
  const {
    data,
    pagination,
    routerInfor,
    truckingTypeInfo,
    consimentGoodsType,
    unit,
    standardFee,
    loading,
    DeclarationFlow,
  } = useSelector((state) => state.CustomerServiceReducer);
  const { displayColumnInfos } = useSelector((state) => state.setupDialogStore);
  const { allCustomers } = useSelector((state) => state.customerStore);
  const { dataItems } = useSelector((state) => state.settingInfoStore);
  const [state, setState] = useState({
    total: PAGE_SIZE,
    isShowModal: false,
    typeShowModal: "create",
    initialValues: {},
    isShowModalSetup: false,
    modalData: [],
    listPerPage: [],
    searchValue: {},
    TITLE_FORM: "Thêm mới",
    page: 1,
  });
  const tableRef = useRef();
  const [disableExcel, setDisableExcel] = useState(false);

  const renderShowAlert = () => {
    return (
      <React.Fragment>
        <ToastContainer
          enableMultiContainer
          containerId={"notificationToast"}
          position={toast.POSITION.TOP_CENTER}
        />
      </React.Fragment>
    );
  };

  const onClickSetup = () => {
    setState({
      ...state,
      isShowModalSetup: true,
    });
  };

  const handleCloseModalSetup = () => {
    setState({
      ...state,
      isShowModalSetup: false,
    });
  };

  const onChangePage = (e, size) => {
    setState({ ...state, page: e });
    onSearch(e, size);
  };
  const handleChangeSearch = (e) => {
    setState({ ...state, searchValue: e });
  };

  const renderSetupDialog = () => {
    return (
      <div>
        <SetupDialog
          isShowModal={state.isShowModalSetup}
          screenName={`${SCREEN_NAME.CUSTOMER_SERVICER.key}`}
          handleCloseModal={() => handleCloseModalSetup()}
        />
      </div>
    );
  };

  const onClickDelete = (item) => {
    dispatch(deleteCustomerCareAction(item)).then((res) => {
      onSearch();
      toast.info("Xóa dữ liệu thành công");
    });
  };

  const renderActions = (item) => {
    return (
      <div className="action-btn">
        <Button
          className="button-action mr-1"
          onClick={() => {
            handleOpenModal("update", item, "Cập nhật");
          }}
        >
          <EditOutlined/>
        </Button>
        <DeletePopConfirm
          onOk={() => onClickDelete(item.Id)}
          onCancel={() => {}}
          confirmTitle={"Thông báo"}
          okText={"Xóa"}
          cancelText={"Hủy"}
          okIcon={"fa fa-check"}
          cancelIcon={"fa fa-times"}
          className="button-action"
        />
      </div>
    );
  };
  const mapData = (data) => {
    const dataRender = data
      ? data.map((item, index) => {
          return {
            ...item,
            STT: index + 1,
            CustomerName: item?.CustomerInfo?.CustomerName,
            DeclarationFlow: item?.FlowOfDeclaration?.Name,
            RouteName: item?.RouteInfo?.RouteName,
            GoodType: item?.SysConsignmentGoodsType?.ConsignmentGoodsType,
            TransportType: item?.TruckingTypeInfo?.TruckingType,
            UnitPrice: item?.Unit?.UnitName,
            FeeName: item?.SysStandardFee?.FeeName,
            ContractNumber: formatNumberToReadableString(item?.ContractPrice),
            Cost: formatNumberToReadableString(item?.Price),
            TypeFee: item?.SysStandardFeeCategory?.FeeCategoryName,
            Note: item?.Description,
            actions: renderActions(item),
          };
        })
      : [];
    return dataRender;
  };

  const renderTableData = () => {
    const dataRender = data
      ? data.map((item, index) => {
          return {
            ...item,
            STT: index + 1,
            CustomerName: item?.CustomerInfo?.CustomerName,
            DeclarationFlow: item?.FlowOfDeclaration?.Name,
            RouteName: item?.RouteInfo?.RouteName,
            GoodType: item?.SysConsignmentGoodsType?.ConsignmentGoodsType,
            TransportType: item?.TruckingTypeInfo?.TruckingType,
            UnitPrice: item?.Unit?.UnitName,
            FeeName: item?.SysStandardFee?.FeeName,
            ContractNumber: formatNumberToReadableString(item?.ContractPrice),
            Cost: formatNumberToReadableString(item?.Price),
            TypeFee: item?.SysStandardFeeCategory?.FeeCategoryName,
            Note: item?.Description,
            actions: renderActions(item),
          };
        })
      : [];
    return (
      <React.Fragment>
        <CustomizeTable
          id={`${SCREEN_NAME.CUSTOMER_SERVICER.key}TableData`}
          hover
          bordered
          striped
          responsive
          ref={tableRef}
          loading={loading}
          dataSource={mapData(dataRender)}
          column={displayColumnInfos}
          className={styleWithScrollTable("max-content-carmanage")}
          pageSize={parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE)}
          pagination={{
            // customizable: this.state.isLoading,
            customizable: true,
            total: pagination?.totalRecord,
            current: pagination?.pageNo,
            onChange: (e) => onChangePage(e),
            // onChangePageSize: this.props.allowChangePageSize ? this.handleOnChangePageSize : null
          }}
          allowSelection
          filterBy={{
            CustomerName: "input",
            RouteName: "input",
            FeeName: "input",
            TransportType: "input",
            GoodType: "input",
            TypeFee: "input",
            onSearch: (e) => {
              handleChangeSearch(e);
            },
          }}
          columnsFixed={4}
          // customizable: listPerPage.length === 0 || loading || this.props.pagination.totalPage === 1 ? true : false,
          //   messageOnEmpty={this.props.isSearch ? EMPTY_SEARCH_RESULT_MSG : EMPTY_PAGING_RESULT_MSG}
          // current: this.props.pagination.pageNo,
        />
      </React.Fragment>
    );
  };

  // const exportExcel = () => {
  //   downloadExcel(
  //     `${SCREEN_NAME.CUSTOMER_SERVICER.key}TableData`,
  //     `${SCREEN_NAME.CUSTOMER_SERVICER.value}.xlsx`,
  //     'Data',
  //     displayColumnInfos,
  //     'Dịch vụ khách hàng',
  //     dataItems
  //   );
  // };

  const exportExcelAll = async () => {
    const getAll = (payload) => dispatch(getCustomerCareActionAll(payload));

    try {
      let { searchValue } = state;
      // setDisableExcel(true);
      const page = 1;
      const pageSize = 500;
      const params = { value: searchValue, page, pageSize };

      const resultAll = await GetAllDataDowload(params, getAll);
      await dispatch(
        exportExcel({
          data: mapData(resultAll),
          displayColumnInfos: displayColumnInfos,
          sheetName: `${SCREEN_NAME.CUSTOMER_SERVICER.value}`,
          title: `${SCREEN_NAME.CUSTOMER_SERVICER.value}`,
          companyInfo: dataItems,
          // formulas: aggregations
        }),
      );
      await setDisableExcel(false);
    } catch (error) {
      console.log(error);
      setDisableExcel(false);
    }
  };

  const renderExportFile = () => {
    return (
      <div>
        <Row>
          <Col md="6" xs="6">
            <HeaderCardTitleAndZoom title="Dịch vụ khách hàng" />
          </Col>
          <Col md="6" xs="6">
            <div className="d-flex" style={{ float: "right" }}>
              <Button
                className="btn-primary"
                onClick={() => handleOpenModal("create", "", "Thêm mới")}
              >
                <PlusOutlined /> Thêm mới
              </Button>
              <CustomBtn
                disabled={disableExcel}
                onHandleClick={() => {
                  setDisableExcel(true);
                  exportExcelAll();
                }}
              />
              <Tooltip title="Cài đặt">
                <Button
                  onClick={onClickSetup}
                  className="second-btn"
                >
                  <SettingOutlined />
                </Button>
              </Tooltip>
            </div>
          </Col>
        </Row>
      </div>
    );
  };

  const handleOpenModal = (typeShowModal, item, title) => {
    setState({
      ...state,
      typeShowModal: typeShowModal,
      initialValues: item,
      isShowModal: !state.isShowModal,
      TITLE_FORM: title,
    });
  };

  const renderPagination = () => {
    return (
      <Row>
        <Col sm={12}>
          <InputGroup className={headerPaging}>
            <CustomizePaginationNew 
              onChange={(page, pageSize) => onChangePage(page, pageSize)} 
              onShowSizeChange={(page, pageSize) => onChangePage(page, pageSize)}
              {...pagination}
            />
          </InputGroup>
        </Col>
      </Row>
    )
  };

  const handleSubmitModal = (payload) => {
    const { DeclarationFlow, DeclarationLine, feeName, ...result } = payload;
    if (state.typeShowModal === "create") {
      Promise.all(
        DeclarationLine.map((item) => {
          return dispatch(
            createCustomerCareAction({
              // ...item,
              // ...result,
              FeeId: getValue(feeName),
              price: convertToNumber(item.price),
              contractPrice: convertToNumber(item.contractPrice),
              DeclarationFlow: getValue(item.DeclarationFlow),
              SysStandardFeeId: getValue(result.sysStandardFeeCategory),
              RouteId: result.routeInfo ? getValue(result.routeInfo) : null,
              CustomerId: getValue(result.customerInfo),
              TruckingTypeId: getValue(result.truckingTypeInfo),
              SysConsignmentGoodsTypeId: getValue(
                result.sysConsignmentGoodsType,
              ),
              UnitId: getValue(result.unit),
              Description: result?.description ?? "",
            }),
          );
        }),
      )
        .then((res) => {
          onSearch();
          if (payload.BTN_SAVE_AND_CONTINUE !== BTN_SAVE_AND_CONTINUE) {
            handleOpenModal();
          }
          toast.info("Tạo mới dữ liệu thành công");
        })
        .catch((err) => {
          toast.error("Tạo mới dữ thất bại");
        });
    } else {
      dispatch(
        updateCustomerCareAction({
          // ...result,
          Id: result.Id,
          Price: Number(result.price),
          FeeId: getValue(feeName),
          ContractPrice: Number(result.contractPrice),
          CustomerId: getValue(result.customerInfo),
          RouteId: getValue(result.routeInfo),
          TruckingTypeId: getValue(result.truckingTypeInfo),
          SysConsignmentGoodsTypeId: getValue(result.sysConsignmentGoodsType),
          UnitId: getValue(result.unit),
          DeclarationFlow: getValue(DeclarationFlow),
          SysStandardFeeId: getValue(result.sysStandardFeeCategory),
          Description: result?.description ?? "",
        }),
      )
        .then((res) => {
          onSearch();
          if (payload.BTN_SAVE_AND_CONTINUE !== BTN_SAVE_AND_CONTINUE) {
            handleOpenModal();
          }
          toast.info("Cập nhật dữ liệu thành công");
        })
        .catch((err) => {
          toast.error("Cập nhật dữ liệu thất bại");
        });
    }
  };

  const renderModal = () => {
    return (
      <Row className="align-items-center">
        <Modal
          backdrop="static"
          isOpen={state.isShowModal}
          toggle={() => handleOpenModal()}
          className={"modal-primary modal-lg "}
        >
          <ModalHeader toggle={() => handleOpenModal()}>
            {state.TITLE_FORM}
          </ModalHeader>
          <ModalBody>
            <ModalForm
              optionDeclarationFlow={DeclarationFlow}
              customerInfor={allCustomers}
              routerInfor={routerInfor}
              truckingTypeInfo={truckingTypeInfo}
              consimentGoodsType={consimentGoodsType}
              unit={unit}
              standardFee={standardFee}
              handleSubmitModal={handleSubmitModal}
              defaultValue={state.initialValues}
              handleOpenModal={handleOpenModal}
              FeeNameType={FeeNameType}
              typeShowModal={state.typeShowModal}
            />
          </ModalBody>
        </Modal>
      </Row>
    );
  };

  const onSearch = (page = state.page, size) => {
    const pageSize = size || parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE);
    const { searchValue } = state;
    dispatch(
      getCustomerCareAction({ page, pageSize: pageSize, ...searchValue }),
    );
  };

  useEffect(() => {
    onSearch(1);
  }, [state.searchValue]);

  useEffect(() => {
    dispatch(fetchSetupDialogColumns(`${SCREEN_NAME.CUSTOMER_SERVICER.key}`));
    dispatch(getSettingInfoByGroupId(2));
    dispatch(
      getCustomerCareAction({
        page: 1,
        pageSize: parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE),
      }),
    );
    dispatch(fetchAllCustomers());
    dispatch(getRouterInfoAction());
    dispatch(getTruckingTypeInfoAction());
    dispatch(getConsimentGoodsTypeAction());
    dispatch(getUnitAction());
    dispatch(getStandardFeeAction());
    dispatch(getDeclarationFlow());
  }, []);

  return (
    <div>
      <Row>
        {renderShowAlert()}
        <Col>
          <Card className={styleWithCard()}>
            {renderSetupDialog()}
            <CardHeader>{renderExportFile()}</CardHeader>
            <CardBody>
              {renderModal()}
              {renderTableData()}
              {renderPagination()}
            </CardBody>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default memo(Index);
