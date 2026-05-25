import React, { memo, useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import Select from "react-select";
import { toast } from "react-toastify";
import {
  Button,
  Col,
  FormGroup,
  InputGroupAddon,
  InputGroupText,
  Row,
  Spinner,
} from "reactstrap";
import {
  actionGetAllCustomersByType,
  actionSearchByFieldTruckingFee,
  actionSearchRealTransportCost,
  actionUpdateStandard,
  fetchSetupDialogColumns,
  getAllSettingInfo,
  getTransportFeePhase,
} from "actions";
import { getValue, normalizeToOptions } from "commons/SelectUtils";
import {
  debounce,
  getDefaultBrowserDateFormatString,
  isNullOrEmpty,
} from "commons/utils";
import { CUSTOMER_TYPE, PHASE_CATEGORY_ID } from "const/common";
import moment from "moment";
import TableCharges from "Pages/ExtendFunctions/tab/TableCharges";
import TableDriverPlan from "Pages/ExtendFunctions/tab/TableDriverPlan";

import DateRange from "./DateRange";

import "react-dates/initialize";
import "react-dates/lib/css/_datepicker.css";
import "react-toastify/dist/ReactToastify.css";
import "./react_dates_overrides.css";

const RunningTransportCost = () => {
  const dispatch = useDispatch();

  const [searchParams, setSearchParams] = useState({
    startDate: moment(),
    endDate: moment(),
    CustomerId: null,
    Page: 1,
    PageSize: 100,
    ModeDate: 4,
    PhaseId: null,
    Customer: null,
  });
  const [truckingFeePage, setTruckingFeePage] = useState(1);
  const [pageCharges, setPageCharges] = useState(1);
  // const listPerPage = useSelector((state) =>
  //   state.transportCostReducers.listPerPage.map((item) => ({
  //     ...item,
  //     UnitPrice: formatNumberToReadableString(item.UnitPrice)
  //   }))
  // );
  const [driverPlanSelected, setDriverPlanSelected] = useState([]);
  const [isUpdateSatandard, setIsUpdateSatandard] = useState(false);
  // const loading = useSelector((state) => state.transportCostReducers.loading || state.customerStore.isLoading);
  // const listCustomer = useSelector((state) => state.customerStore.allCustomersByType);
  const {
    pagination,
    //  typeMessage,
    //   message, isShowMessage,
    //    isCloseModal,
    isSearch,
  } = useSelector((state) => state.transportCostReducers);

  // const columnsFormulas = useSelector((state) => state.setupDialogFormularStore.columns);
  // const { flattedColumns, reload } = useSelector((state) => state.setupDialogFormularStore.flattedColumns);
  // const displayColumnInfos = useSelector((state) => state.setupDialogStore.displayColumnInfos);
  // const { dataSettings, dataItems } = useSelector((state) => state.settingInfoStore.dataSettings);
  const transportFeePhase = useSelector((state) =>
    normalizeToOptions(
      state.transportCostReducers?.TransportFeePhase,
      "PhaseName",
    ),
  );
  const columns = useSelector((state) => state.setupDialogStore.displayColumns);
  const columnsRenderSettingDialog = useSelector(
    (state) => state.setupDialogStore.columns,
  );
  const allCustomers = useSelector((state) =>
    normalizeToOptions(
      state.customerStore?.allCustomersByType?.data ?? [],
      "CustomerName",
    ),
  );
  useEffect(() => {
    dispatch(fetchSetupDialogColumns("TransportCost"))
      // .then((res) => {
      //   dispatch(actionSearchTransportCost(searchParams))
      //     .then()
      //     .catch((err) => {
      //       toast.error('Không thể lấy được dữ liệu !', {
      //         position: toast.POSITION.TOP_CENTER,
      //         autoClose: TIME_SHOW_ALERT_MESS
      //       });
      //     });
      // })
      .catch((err) => {
        console.log(err);
      });
    dispatch(getAllSettingInfo());
    dispatch(actionGetAllCustomersByType(CUSTOMER_TYPE.CUSTOMER));
    dispatch(
      getTransportFeePhase({
        PhaseCategoryId: PHASE_CATEGORY_ID.TRANSPORT_FEE,
      }),
    );
  }, []);
  // useEffect(() => {
  //   setSearchParams({ ...searchParams, Customer: allCustomers?.[0] });
  // }, [allCustomers]);

  const getSearchParams = () => {
    const customerName = searchParams?.CustomerId?.label ?? null;
    const preConsigmentCode =
      searchParams?.CustomerId?.PreConsignmentCode || customerName;
    return {
      ...searchParams,
      Customer: null,
      startDate: searchParams?.startDate?.format("YYYY-MM-DD"),
      endDate: searchParams?.endDate?.format("YYYY-MM-DD"),
      PageSize: 100,
      CustomerId: getValue(searchParams?.Customer),
      PhaseId: getValue(searchParams?.PhaseId),
    };
  };

  useEffect(() => {
    const params = getSearchParams();
    delete params.PhaseId;

    params.Page = truckingFeePage;
    params.PageSize = 200;
    if (params?.CustomerId)
      debounce(dispatch(actionSearchByFieldTruckingFee(params)));
  }, [searchParams, truckingFeePage]);

  useEffect(() => {
    const params = getSearchParams();
    delete params.startDate;
    delete params.endDate;
    delete params.ModeDate;
    params.Page = pageCharges;
    if (params?.CustomerId)
      debounce(dispatch(actionSearchRealTransportCost(params)));
  }, [searchParams, pageCharges]);

  const onClickCheckbox = (value) => {
    setDriverPlanSelected(value);
  };

  const changeCustomer = (item) => {
    setSearchParams({ ...searchParams, Customer: item });
  };

  const changePhaseId = (item) => {
    setSearchParams({ ...searchParams, PhaseId: item });
  };

  const generateTruckingPlansIdText = (truckingPlans) => {
    let result = "";
    truckingPlans.forEach((t, i) => {
      if (i === truckingPlans.length - 1) {
        result = result + t.Id;
      } else result = result + t.Id + ",";
    });
    return result;
  };

  const onClickApply = () => {
    const truckingPlansIdText = generateTruckingPlansIdText(driverPlanSelected);
    const payload = {
      PhaseId: getValue(searchParams?.PhaseId),
      TruckingPlansId: truckingPlansIdText,
    };
    setIsUpdateSatandard(true);
    dispatch(actionUpdateStandard(payload))
      .then(() => {
        toast.info("Cập nhật thành công");
        const params = getSearchParams();
        delete params.PhaseId;
        setIsUpdateSatandard(false);
        params.Page = truckingFeePage;
        params.PageSize = 200;
        dispatch(actionSearchByFieldTruckingFee(params));
      })
      .catch(() => {
        setIsUpdateSatandard(false);
        toast.error("Cập nhật thất bại");
      });
  };
  return (
    <div className="p-3">
      <Row style={{padding: '0 15px'}}>
        <h5>Lựa chọn điều kiện tìm kiếm</h5>
      </Row>
      <Row>
        <Col style={{ zIndex: 5 }} xs="12" sm="6" md="3">
          <FormGroup style={{ display: "flex" }}>
            <InputGroupAddon className="searchTextIcon" addonType="prepend">
              <InputGroupText>
                <i className="fa fa-calendar"> Ngày xe đi</i>
              </InputGroupText>
            </InputGroupAddon>
            <DateRange
              startDatePlaceholderText="Từ ngày"
              endDatePlaceholderText="Đến ngày"
              startDateId="startDate"
              endDateId="endDate"
              searchParams={searchParams}
              onDatesChange={({ startDate, endDate }) => {
                setSearchParams({ ...searchParams, startDate, endDate });
              }}
              //focusedInput={focusedInput}
              // onFocusChange={(focusedInput) => setFocusedInput(focusedInput)}
              isOutsideRange={(day) => false}
              displayFormat={() => getDefaultBrowserDateFormatString()}
              enableOutsideDays
              minimumNights={0}
            />
          </FormGroup>
        </Col>
        <Col style={{ zIndex: 4 }} xs="12" sm="6" md="3">
          <FormGroup style={{ display: "flex" }}>
            <InputGroupAddon className="searchTextIcon" addonType="prepend">
              <InputGroupText>
                <i className="fa fa-calendar"> Khách hàng</i>
              </InputGroupText>
            </InputGroupAddon>
            <div style={{ width: "100%" }}>
              <Select
                placeholder="Chọn trường để tìm kiếm"
                options={allCustomers}
                isClearable
                value={searchParams?.Customer}
                onChange={changeCustomer}
              />
            </div>
          </FormGroup>
        </Col>
        <Col style={{ zIndex: 4 }} xs="12" sm="6" md="3">
          <FormGroup style={{ display: "flex" }}>
            <InputGroupAddon className="searchTextIcon" addonType="prepend">
              <InputGroupText>
                <i className="fa fa-calendar"> Giai đoạn cước</i>
              </InputGroupText>
            </InputGroupAddon>
            <div style={{ width: "100%" }}>
              <Select
                placeholder="Chọn trường để tìm kiếm"
                options={transportFeePhase}
                isClearable
                value={searchParams?.PhaseId}
                onChange={changePhaseId}
              />
            </div>
          </FormGroup>
        </Col>
        <Col xs="12" sm="6" md="1">
          <Button
            color="primary"
            onClick={onClickApply}
            disabled={
              isNullOrEmpty(searchParams?.Customer?.Id) ||
              isNullOrEmpty(searchParams?.PhaseId) ||
              isNullOrEmpty(driverPlanSelected)
            }
          >
            Áp dụng{" "}
            {isUpdateSatandard ? (
              <Spinner animation="grow" role="secondary" size="sm"></Spinner>
            ) : null}
          </Button>
        </Col>
        <Col xs="12" sm="6" md="2"></Col>
      </Row>
      <hr />
      <TableCharges
        // listPerPage={listPerPage}
        onChangePagination={setPageCharges}
        // loading={loading}
        // isSearch={isSearch}
        columns={columns}
        pagination={pagination}
        columnsRenderSettingDialog={columnsRenderSettingDialog}
      />

      <hr />

      <TableDriverPlan
        // listPerPage={truckingFee}
        // loading={loading}
        setTruckingFeePage={setTruckingFeePage}
        isSearch={isSearch}
        pagination={pagination}
        onClickCheckbox={onClickCheckbox}
      />
    </div>
  );
};

export default memo(RunningTransportCost);
