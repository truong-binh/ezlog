import React, { useEffect, useMemo, useState } from "react";
import { DateRangePicker } from "react-dates";
import { connect } from "react-redux";
import Select from "react-select";
import { toast } from "react-toastify";
import {
  Button,
  Col,
  FormGroup,
  InputGroupAddon,
  InputGroupText,
  Row,
} from "reactstrap";
import {
  actionGetAllCustomersByType,
  actionGetRealTransportCostPerPage,
  actionSearchByFieldTruckingFee,
  actionSearchRealTransportCost,
  actionSearchTransportCostHistory,
  actionUpdateStandard,
  fetchSetupDialogColumns,
  getAllSettingInfo,
} from "actions";
import { fetchSetupDialogColumnsFormulas } from "actions/setupDialogFormularAction";
import { formatNumberToReadableString } from "commons/MathUtils";
import { normalizeToOptions } from "commons/SelectUtils";
import { getDefaultBrowserDateFormatString } from "commons/utils";
import { CUSTOMER_TYPE, TIME_SHOW_ALERT_MESS } from "const/common";
import moment from "moment";

import TableCharges from "./TableCharges";
import TableDriverPlan from "./TableDriverPlan";

const ChargesRunAgain = (props) => {
  const [focusedInput, setFocusedInput] = useState(null);
  const [searchDate, setSearchDate] = useState({
    startDate: moment(),
    endDate: moment(),
    Customer: "",
    Page: 1,
    PageSize: 50,
    ModeDate: 0,
  });

  const [phaseId, setPhaseId] = useState({});

  const [driverPlanSelected, setDriverPlanSelected] = useState([]);

  const [searchParams, setSearchParams] = useState({});

  const {
    fetchSetupDialogColumns,
    actionGetTransportCostPerPage,
    getAllSettingInfo,
    listPerPage,
    loading,
    isSearch,
    columns,
    pagination,
    fetchSetupDialogColumnsFormulas,
    getAllCustomers,
    columnsRenderSettingDialog,
    searchByFieldTruckingFee,
    truckingFee,
    actionUpdateStandard,
    allCustomers,
    actionSearchTransportCost,
  } = props;

  useEffect(() => {
    fetchSetupDialogColumns("TransportCost")
      .then((res) => {
        actionGetTransportCostPerPage(
          1,
          parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE),
        )
          .then()
          .catch((err) => {
            toast.error("Không thể lấy được dữ liệu !", {
              position: toast.POSITION.TOP_CENTER,
              autoClose: TIME_SHOW_ALERT_MESS,
            });
          });
      })
      .catch((err) => {
        console.log(err);
      });
    getAllSettingInfo();
    fetchSetupDialogColumnsFormulas("TransportCost");
    getAllCustomers(CUSTOMER_TYPE.CUSTOMER);
  }, []);

  const customers = useMemo(() => {
    const result = listPerPage
      .filter(
        (v, i, a) =>
          a.findIndex(
            (v2) =>
              v2?.TransportFeeInfos?.[0]?.CustomerId ===
              v?.TransportFeeInfos[0]?.CustomerId,
          ) === i,
      )
      .map((cus) => ({
        ...cus?.TransportFeeInfos?.[0]?.Customer,
        value: cus?.TransportFeeInfos?.[0]?.Customer?.Id,
        label: cus?.TransportFeeInfos?.[0]?.Customer?.CustomerName,
        routeId: cus?.RouteId,
      }));
    return result;
  }, [listPerPage]);

  useEffect(() => {
    const params = {
      ...searchDate,
      startDate: searchDate?.startDate?.format("YYYY-MM-DD"),
      endDate: searchDate?.endDate?.format("YYYY-MM-DD"),
    };
    searchByFieldTruckingFee(params);
  }, [searchDate]);

  const onClickCheckbox = (value) => {
    setDriverPlanSelected(value);
  };

  const onClickRowTable = (value, index) => {
    setPhaseId({ ...value, index });
  };

  const onSearchData = (page = 1, search = searchParams) => {
    const params = {
      Page: search.Page ?? "",
      PageSize: search.PageSize ?? "",
      customerId: search.customerId || undefined,
      RouteName: search.RouteName || undefined,
      GoodsCategoryName: search.GoodsCategoryName ?? undefined,
      PlateNo: search.PlateNo ?? undefined,
    };
    actionSearchTransportCost({
      ...params,
      page,
      PageSize: parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE),
    })
      .then()
      .catch((err) => {
        toast.error("Không thể lấy được dữ liệu !", {
          position: toast.POSITION.TOP_CENTER,
          autoClose: TIME_SHOW_ALERT_MESS,
        });
      });
    setSearchParams({ params });
  };

  const setSearchParamsAndSearch = (data) => {
    const search = {
      customerId: data.Customer?.Id || "",
      RouteName: data.Route || "",
      GoodsCategoryName: data.GoodType ?? "",
      PlateNo: data.Car ?? "",
    };
    setSearchParams({ ...search });
    const pageNo = 1;
    onSearchData(pageNo, search);
  };

  return (
    <div>
      <TableCharges
        listPerPage={listPerPage}
        loading={loading}
        isSearch={isSearch}
        columns={columns}
        pagination={pagination}
        columnsRenderSettingDialog={columnsRenderSettingDialog}
        allCustomers={allCustomers}
        setSearchParamsAndSearch={setSearchParamsAndSearch}
        onClickRowTable={onClickRowTable}
        phaseId={phaseId}
      />
      <br />
      <Filter
        focusedInput={focusedInput}
        setFocusedInput={setFocusedInput}
        searchDate={searchDate}
        setSearchDate={setSearchDate}
        phaseId={phaseId}
        searchByFieldTruckingFee={searchByFieldTruckingFee}
        actionUpdateStandard={actionUpdateStandard}
        driverPlanSelected={driverPlanSelected}
      />
      <br />
      <TableDriverPlan
        listPerPage={truckingFee}
        charges={listPerPage}
        loading={loading}
        isSearch={isSearch}
        columns={columns}
        pagination={pagination}
        customers={customers}
        onClickCheckbox={onClickCheckbox}
        phaseId={phaseId}
      />
    </div>
  );
};

const Filter = ({
  focusedInput,
  setFocusedInput,
  searchDate,
  setSearchDate,
  phaseId,
  searchByFieldTruckingFee,
  actionUpdateStandard,
  driverPlanSelected,
}) => {
  const genarateTruckingPlansIdText = (truckingPlans) => {
    let result = "";
    truckingPlans.forEach((t, i) => {
      if (i === truckingPlans.length - 1) {
        result = result + t.Id;
      } else result = result + t.Id + ",";
    });
    return result;
  };

  const onUpdateStandard = () => {
    if (phaseId?.PhaseId) {
      const truckingPlansIdText =
        genarateTruckingPlansIdText(driverPlanSelected);
      const payload = {
        PhaseId: phaseId?.PhaseId,
        TruckingPlansId: truckingPlansIdText,
      };
      actionUpdateStandard(payload)
        .then(() => {
          toast.info("Cập nhật thành công");
          searchByFieldTruckingFee({
            ...searchDate,
            startDate: searchDate.startDate.format("YYYY-MM-DD"),
            endDate: searchDate.endDate.format("YYYY-MM-DD"),
          });
        })
        .catch(() => {
          toast.error("Cập nhật thất bại");
        });
    } else {
      toast.error("Vui lòng chọn cước giai đoạn");
    }
  };
  return (
    <Row>
      <Col md={7} lg={7} sm={7}>
        <FormGroup style={{ display: "flex" }}>
          <InputGroupAddon className="searchTextIcon" addonType="prepend">
            <InputGroupText>
              <i className="fa fa-calendar"> Ngày xe đi</i>
            </InputGroupText>
          </InputGroupAddon>
          <DateRangePicker
            startDate={searchDate.startDate}
            startDatePlaceholderText="Từ ngày"
            endDatePlaceholderText="Đến ngày"
            startDateId="startDate"
            endDate={searchDate.endDate}
            endDateId="endDate"
            onDatesChange={({ startDate, endDate }) => {
              setSearchDate({ ...searchDate, startDate, endDate });
            }}
            focusedInput={focusedInput}
            onFocusChange={(focusedInput) => setFocusedInput(focusedInput)}
            isOutsideRange={(day) => false}
            displayFormat={() => getDefaultBrowserDateFormatString()}
            enableOutsideDays
            minimumNights={0}
          />
        </FormGroup>
      </Col>
      <Col md={2} lg={2} sm={2}>
        <Button onClick={onUpdateStandard}>Áp dụng</Button>
      </Col>
    </Row>
  );
};

const mapStateToProps = (state) => ({
  ...state,
  listPerPage: state.transportCostReducers.listPerPage.map((item) => ({
    ...item,
    UnitPrice: formatNumberToReadableString(item.UnitPrice),
  })),
  listContCategory: state.transportCostReducers.listContCategory,
  listCustomer: state.customerStore.allCustomersByType,
  listRoute: state.transportCostReducers.listRoute,
  loading: state.transportCostReducers.loading || state.customerStore.isLoading,
  pagination: state.transportCostReducers.pagination,
  typeMessage: state.transportCostReducers.typeMessage,
  message: state.transportCostReducers.message,
  isShowMessage: state.transportCostReducers.isShowMessage,
  isCloseModal: state.transportCostReducers.isCloseModal,
  isSearch: state.transportCostReducers.isSearch,
  TransportFeePhase: state.transportCostReducers.TransportFeePhase,
  columns: state.setupDialogStore.displayColumns,
  columnsFormulas: state.setupDialogFormularStore.columns,
  flattedColumns: state.setupDialogFormularStore.flattedColumns,
  reload: state.setupDialogFormularStore.reload,
  displayColumnInfos: state.setupDialogStore.displayColumnInfos,
  dataSettings: state.settingInfoStore.dataSettings,
  columnsRenderSettingDialog: state.setupDialogStore.columns,
  dataItems: state.settingInfoStore.dataItems,
  allSettingInfos: state.settingInfoStore.dataSettings,
  allCustomers: normalizeToOptions(
    state.customerStore?.allCustomersByType?.data ?? [],
    "CustomerName",
  ),
  truckingFee: state.truckingFeeStore.truckingFee,
});

const mapDispatchToProps = (dispatch) => {
  return {
    actionSearchTransportCost: (params, pageNo, pageSize) =>
      dispatch(actionSearchRealTransportCost(params, pageNo, pageSize)),
    actionSearchTransportCostHistory: (params) =>
      dispatch(actionSearchTransportCostHistory(params)),
    fetchSetupDialogColumns: (screenName) =>
      dispatch(fetchSetupDialogColumns(screenName)),
    fetchSetupDialogColumnsFormulas: (screenName) =>
      dispatch(fetchSetupDialogColumnsFormulas(screenName)),
    actionGetTransportCostPerPage: (pageNo, pageSize) =>
      dispatch(actionGetRealTransportCostPerPage(pageNo, pageSize)),
    getAllSettingInfo: () => dispatch(getAllSettingInfo()),
    getAllCustomers: (Id) => dispatch(actionGetAllCustomersByType(Id)),
    searchByFieldTruckingFee: (params) =>
      dispatch(actionSearchByFieldTruckingFee(params)),
    actionUpdateStandard: (body) => dispatch(actionUpdateStandard(body)),
  };
};

export default connect(mapStateToProps, mapDispatchToProps)(ChargesRunAgain);
