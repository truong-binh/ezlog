import React, { useEffect, useMemo, useRef, useState } from "react";
import { DateRangePicker } from "react-dates";
import { useDispatch, useSelector } from "react-redux";
import Select from "react-select";
import { toast } from "react-toastify";
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  Col,
  Dropdown,
  DropdownItem,
  DropdownMenu,
  DropdownToggle,
  FormGroup,
  Input,
  Modal,
  ModalBody,
  ModalHeader,
  Nav,
  NavItem,
  NavLink,
  Row,
  TabContent,
  TabPane,
} from "reactstrap";
import { exportExcel, fetchSetupDialogColumns } from "actions";
import {
  createBankInfoForFunds,
  deleteBankInfoForFunds,
  getAllBankAccount,
  getBankInfoForFunds,
  getDebtAllBanks,
  getDebtFund,
  getIncurredAllDebt2Action,
  seachDebt2Action,
  seachDebt2ByQuarterAction,
  updateBankInfoForFunds,
  updateCustomerSettlementByCustomerId,
  updateDebt2Action,
  updateDebtsStartPeriod,
  updateFreightDebts,
  updateLockDebts,
  updatelockedFundsById,
  updatelockedFundsByIddateRange,
  updateUnLockDebts,
} from "actions/Debt2";
import { Tooltip } from "antd";
import { convertToNumber } from "commons/formatedNumber";
import { getValue, normalizeToOptions } from "commons/SelectUtils";
import { formmatDateToYYYYMMDD } from "commons/utils";
import { SCREEN_NAME } from "const/common";
import { styleWithCard, styleWithScrollTableV2 } from "const/styleConstant";
import HeaderCardTitleAndZoom from "containers/HeaderCardTitleAndZoom";
import moment from "moment";
import { pushCallBackQueueRunByStep } from "services/utils";
import CustomizeTable from "views/CustomizeTable/CustomizeTable";
import DeletePopConfirm from "views/DeletePopConfirm/DeletePopConfirm";
import SetupDialog from "views/SetupDialog";
import { CustomBtn } from "views/UtitButton/CustomBtn";

import BarCharDebt from "./BarCharDebt";
import FormDebtFund from "./Form/FormDebtFund";
import LineCharDebt from "./LineCharDebt";
import {
  mapDataMonth,
  mapDataQuarterAndYear,
  mapDebtBankInfo,
  mapDebtFund,
  SUM_DEBT,
} from "./util/mapData";

import "react-dates/initialize";
import "react-dates/lib/css/_datepicker.css";
import "./react_dates_overrides.css";

const MONTH = 1;
const QUARTER = 2;
const YEAR = 3;

const DATE_MODE = [
  { value: MONTH, label: "Tháng" },
  { value: QUARTER, label: "Quý" },
  { value: YEAR, label: "Năm" },
];

const OPTION_COLUMNS = [
  {
    value: 1,
    label: "Công nợ phải trả",
    filterBy: (callBack) => ({
      CustomerCode: "input",
      CustomerName: "input",
      onSearch: callBack,
    }),
  },
  {
    value: 2,
    label: "Công nợ phải thu",
    filterBy: (callBack) => ({
      CustomerCode: "input",
      CustomerName: "input",
      onSearch: callBack,
    }),
  },
  {
    value: 3,
    label: "Quỹ",
    filterBy: (callBack) => ({
      BankInfo: "input",
      BankAccount: "input",
      DocumentNumber: "input",
      Interpret: "input",
    }),
  },
  {
    value: 4,
    label: "Quản lý ngân hàng",
    filterBy: (callBack) => ({
      BankInfo: "input",
      BankAccount: "input",
      DocumentNumber: "input",
      Interpret: "input",
    }),
  },
];

const QUARTERS = [
  { value: 1, label: "Qúy một" },
  { value: 2, label: "Quý hai" },
  { value: 3, label: "Quý ba" },
  { value: 4, label: "Quý bốn" },
];

const getDefaultOptionColumn = () => {
  const optionColumn = JSON.parse(localStorage.getItem("optionColumnDebt2"));
  const findOptionColumn = OPTION_COLUMNS.find(
    (item) => item?.value === optionColumn?.value,
  );

  const defaultOptionColumn = findOptionColumn
    ? findOptionColumn
    : OPTION_COLUMNS[0];
  return defaultOptionColumn;
};

export default function Index() {
  const tableRef = useRef();
  const focusRef = useRef({});
  const focusName = useRef({});
  const dispatch = useDispatch();
  const isAdmin = JSON.parse(localStorage.getItem("IsAdmin"));
  const monthYearDebt2 = localStorage.getItem("monthYearDebt2");
  const screenNameDebt2 = localStorage.getItem("screenNameDebt2");
  const loadingColumns = useSelector((state) => state.setupDialogStore.loading);
  const { displayColumns } = useSelector((state) => state.setupDialogStore);
  const { dataItems } = useSelector((state) => state.settingInfoStore);
  const { data, dataIncurred, loading, banks, bankAccount } = useSelector(
    (state) => state.Debt2Store,
  );
  console.log("🚀 ~ Index ~ data:", data);
  const [disableExcel, setDisableExcel] = useState(false);
  const [dateMode, setDateMode] = useState(DATE_MODE[0]);
  const [isOpen, setIsOpen] = useState(false);
  const [openModal, setOpenModal] = useState({
    isOpen: false,
    item: {},
    isEdit: false,
  });
  const [tab, setTab] = useState(1);
  const [listLockedFunds, setListLockedFunds] = useState([]);
  const [focusedInput, setFocusedInput] = useState(null);
  const [valueInput, setValueInput] = useState({});
  const defaultOptionColumn = getDefaultOptionColumn();
  console.log(defaultOptionColumn);
  const [state, setState] = useState({
    isShowModalSetup: false,
    searchValue: {
      monthYear: monthYearDebt2 ? monthYearDebt2 : moment().format("YYYY-MM"),
      quarter: QUARTERS[0],
      optionColumn: defaultOptionColumn,
      IsTransportCompany: getValue(defaultOptionColumn) === 1 ? true : false,
      screenName: screenNameDebt2
        ? JSON.parse(screenNameDebt2)
        : SCREEN_NAME.DEBT131,
      startDate: moment().startOf("month"),
      endDate: moment().endOf("month"),
    },
  });

  const toggle = () => setIsOpen(!isOpen);

  const lockDebt = useMemo(() => data.find((item) => item.LockedFunds), [data]);

  const onClickSetup = () => {
    setState({
      ...state,
      isShowModalSetup: true,
    });
  };

  const exportExcelAll = async () => {
    try {
      await dispatch(
        exportExcel({
          data: mapData(data, true),
          displayColumnInfos: displayColumns,
          sheetName: `${state?.searchValue?.optionColumn?.label}`,
          title: `${state?.searchValue?.optionColumn?.label}`,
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
            <HeaderCardTitleAndZoom
              title={`${state?.searchValue?.optionColumn?.label ?? "Báo cáo công nợ"}`}
            />
          </Col>
          <Col md="6" xs="6">
            <div className="d-flex" style={{ float: "right" }}>
              <CustomBtn
                icon={"fa fa-file-excel"}
                name={"Excel"}
                disabled={disableExcel}
                onHandleClick={() => {
                  setDisableExcel(true);
                  exportExcelAll();
                }}
              />

              <Button
                color="secondary"
                onClick={onClickSetup}
                className="btn ml-2"
              >
                <i className="fa fa-cog" aria-hidden="true"></i> Cài đặt
              </Button>
            </div>
          </Col>
        </Row>
      </div>
    );
  };

  const handleCloseModalSetup = () => {
    setState({
      ...state,
      isShowModalSetup: false,
    });
  };

  const renderSetupDialog = () => {
    return (
      <div>
        <SetupDialog
          isShowModal={state.isShowModalSetup}
          screenName={state.searchValue.screenName.key}
          handleCloseModal={() => handleCloseModalSetup()}
        />
      </div>
    );
  };

  const onSubmit = ({ item, event }) => {
    const { value, name } = event.target;
    const newItem = { ...item, [name]: value };
    //Khi dùng các trường này các trường trong if về 0
    if (name === "StartPeriodResidualDebt") {
      newItem.StartPeriodResidualAmount = 0;
    }
    if (name === "StartPeriodResidualAmount") {
      newItem.StartPeriodResidualDebt = 0;
    }
    if (name === "StartPeriodResidualAmountByCustomer") {
      newItem.StartPeriodResidualDebtByCustomer = 0;
    }
    if (name === "StartPeriodResidualDebtByCustomer") {
      newItem.StartPeriodResidualAmountByCustomer = 0;
    }
    const mapPayload = {
      ...newItem,
      StartPeriodResidualAmount: Number(newItem.StartPeriodResidualAmount ?? 0),
      StartPeriodResidualDebt: Number(newItem.StartPeriodResidualDebt ?? 0),
      StartPeriodResidualDebtByCustomer: Number(
        newItem.StartPeriodResidualDebtByCustomer ?? 0,
      ),
      StartPeriodResidualAmountByCustomer: Number(
        newItem.StartPeriodResidualAmountByCustomer ?? 0,
      ),
    };
    dispatch(updateDebt2Action(mapPayload)).then((res) => {
      onSearch();
      setValueInput({});
    });
  };

  useEffect(() => {
    const name = focusName.current;
    if (focusRef?.current?.[name] && name) {
      focusRef.current[name].focus();
    }
  }, [data]);

  const handleChangeValue = (value, field) => {
    setValueInput({ [field]: value });
  };

  const getInput = ({ item, value, field, type = "text", index, disabled }) => {
    return (
      <Input
        innerRef={(input) => {
          focusRef.current[`${field}${index}`] = input;
        }}
        onFocus={(focus) => {
          focusName.current = `${field}${index}`;
        }}
        name={field}
        type={type}
        // defaultValue={value}
        value={valueInput[`${field}${index}`] ?? value}
        onChange={(e) => {
          const value = e.target.value;
          handleChangeValue(value, `${field}${index}`);
        }}
        disabled={disabled}
        onBlur={(event) => {
          if (
            (type === "number" && item[field] !== Number(event.target.value)) ||
            (type === "text" && item[field] !== event.target.value) ||
            (type === "date" && item[field] !== event.target.value)
          ) {
            onSubmit({ item, event });
          }
        }}
      />
    );
  };

  const handelChangeLockedFunds = ({ item, event }) => {
    const { value, name } = event.target;
    const index = listLockedFunds.findIndex((it) => it.Id === item.Id);
    if (index === -1) {
      const newListLockFunds = [...listLockedFunds];
      newListLockFunds.push({
        Id: item.Id,
        LockedFromDate:
          item.LockedFromDate ??
          moment(state.searchValue.monthYear)
            .startOf("month")
            .format("YYYY-MM-DD"),
        LockedToDate:
          item.LockedToDate ??
          moment(state.searchValue.monthYear)
            .endOf("month")
            .format("YYYY-MM-DD"),
        [name]: value,
      });
      setListLockedFunds(newListLockFunds);
    } else {
      const newListLockFunds = [...listLockedFunds];
      newListLockFunds[index] = { ...newListLockFunds[index], [name]: value };
      setListLockedFunds(newListLockFunds);
    }
  };

  const getInputLockedFunds = ({
    item,
    value,
    field,
    type = "text",
    index,
    disabled,
  }) => {
    return (
      <Input
        innerRef={(input) => {
          focusRef.current[`${field}${index}`] = input;
        }}
        onFocus={() => {
          focusName.current = `${field}${index}`;
        }}
        name={field}
        type={type}
        defaultValue={formmatDateToYYYYMMDD(value)}
        disabled={disabled}
        onChange={(event) => {
          handelChangeLockedFunds({ item, field, event });
          // onSubmitLockedFunds({ item, event });
        }}
      />
    );
  };

  const submitUnLockedFundsById = (item) => {
    const newPayload = { ...item, LockedFunds: false };
    dispatch(updatelockedFundsById(newPayload)).then((res) => {
      onSearch();
      const newListLockFunds = listLockedFunds.filter(
        (it) => it.Id !== item.Id,
      );
      setListLockedFunds(newListLockFunds);
    });
  };

  const submitLockedFundsById = (item) => {
    const lockedFund = listLockedFunds.find((it) => it.Id === item.Id);
    const payload = {
      Id: item.Id,
      fromDate: lockedFund?.LockedFromDate
        ? lockedFund?.LockedFromDate
        : moment(state.searchValue.monthYear)
            .startOf("month")
            .format("YYYY-MM-DD"),
      toDate: lockedFund?.LockedToDate
        ? lockedFund?.LockedToDate
        : moment(state.searchValue.monthYear)
            .endOf("month")
            .format("YYYY-MM-DD"),
    };
    const payloadUnlock = { ...item, LockedFunds: false };
    dispatch(updatelockedFundsById(payloadUnlock)).then((res) => {
      dispatch(updatelockedFundsByIddateRange(payload)).then((res) => {
        onSearch();
      });
    });
  };

  const handleUpdatefreightDebt = (item) => {
    const payload = {
      customerId: item?.CustomerId,
      MonthYear: state?.searchValue?.monthYear,
    };
    dispatch(updateCustomerSettlementByCustomerId(payload))
      .then((res) => {
        onSearch();
        toast.info("Cập nhật cước thành công");
      })
      .catch((err) => {
        toast.error("Cập nhật cước thất bại");
      });
  };

  const getActions = (item) => {
    return (
      <>
        {item.LockedFunds ? (
          <Tooltip placement="leftTop" title="Mở khóa công nợ">
            <Button
              onClick={() => {
                submitUnLockedFundsById(item);
              }}
              className="button-action mr-1 "
              color="success"
              disabled={!isAdmin}
            >
              <i className="fa fa-unlock" aria-hidden="true"></i>
            </Button>
          </Tooltip>
        ) : (
          <Tooltip placement="leftTop" title="Khóa khóa công nợ">
            <Button
              onClick={() => {
                submitLockedFundsById(item);
              }}
              className="button-action mr-1 "
            >
              <i className="fa fa-lock text-dark" aria-hidden="true"></i>
            </Button>
          </Tooltip>
        )}
        <Tooltip placement="leftTop" title="Cập nhật cước">
          <Button
            color="success"
            disabled={item.LockedFunds}
            onClick={() => {
              handleUpdatefreightDebt(item);
            }}
            className="button-action mr-1 "
          >
            <i className="fa fa-refresh " aria-hidden="true"></i>
          </Button>
        </Tooltip>
      </>
    );
  };

  const handleDeleteBankInfo = (Id) => {
    dispatch(deleteBankInfoForFunds(Id))
      .then((res) => {
        onSearch();
        toast.info("Xóa tài khoản ngân hàng thành công");
      })
      .catch((err) => {
        toast.error("Xóa tài khoản ngân hàng thất bại");
      });
  };

  const getActionsBankInfo = (item) => {
    return (
      <div className="d-flex flex-wrap justify-content-center align-items-center ">
        <Tooltip title="Cập nhật">
          <Button
            className="button-action mr-1"
            onClick={() => handleOpenModal(item, true)}
            color="warning"
          >
            <i className="fa fa-edit" aria-hidden="true"></i>{" "}
          </Button>
        </Tooltip>
        <Tooltip title="Xóa">
          <DeletePopConfirm
            onOk={() => handleDeleteBankInfo(item.Id)}
            onCancel={() => {}}
            button={{
              color: "danger",
            }}
            confirmTitle={"Thông báo"}
            okText={"Xóa"}
            cancelText={"Hủy"}
            okIcon={"fa fa-check"}
            cancelIcon={"fa fa-times"}
            className="button-action"
          />
        </Tooltip>
      </div>
    );
  };

  const mapData = (data, excel) => {
    switch (state.searchValue.optionColumn.value) {
      case 3:
        return mapDebtFund(data);
      case 4:
        return mapDebtBankInfo({ data, getActionsBankInfo });
      default:
        switch (dateMode.value) {
          //map theo tháng
          case MONTH:
            return mapDataMonth({
              data,
              excel,
              state,
              getInputLockedFunds,
              getInput,
              getActions,
            });
          //map theo quý với năm
          case QUARTER:
            return mapDataQuarterAndYear({ data, excel });
          case YEAR:
            return mapDataQuarterAndYear({ data, excel });
          default:
            break;
        }
    }
  };

  //search theo tháng
  const onChangeDate = (value) => {
    const searchValue = {
      ...state.searchValue,
      monthYear: value?.target?.value || value,
    };
    setState({
      ...state,
      searchValue: searchValue,
    });
    onSearch(searchValue);
    localStorage.setItem("monthYearDebt2", value?.target?.value || value);
  };

  const handleSetColumns = (value) => {
    // value = 1 lấy theo nợ khách hàng, ngược lại
    let searchValue = {};
    switch (getValue(value)) {
      case 1:
        getColumn(SCREEN_NAME.DEBT131);
        searchValue = {
          ...state.searchValue,
          optionColumn: value,
          screenName: SCREEN_NAME.DEBT131,
          IsTransportCompany: true,
        };
        break;
      case 2:
        getColumn(SCREEN_NAME.DEBT331);
        searchValue = {
          ...state.searchValue,
          optionColumn: value,
          screenName: SCREEN_NAME.DEBT331,
          IsTransportCompany: false,
        };
        break;

      case 3:
        getColumn(SCREEN_NAME.DEBT_FUND);
        searchValue = {
          ...state.searchValue,
          optionColumn: value,
          screenName: SCREEN_NAME.DEBT_FUND,
        };
        break;
      case 4:
        getColumn(SCREEN_NAME.DEBT_BANK_INFO);
        searchValue = {
          ...state.searchValue,
          optionColumn: value,
          screenName: SCREEN_NAME.DEBT_BANK_INFO,
        };
        break;
      default:
        break;
    }
    setState({
      ...state,
      searchValue: searchValue,
    });
    onSearch(searchValue);
    localStorage.setItem("optionColumnDebt2", JSON.stringify(value));
    localStorage.setItem(
      "screenNameDebt2",
      JSON.stringify(searchValue.screenName),
    );
  };

  const handleUpdateDebtsStartPeriod = () => {
    pushCallBackQueueRunByStep(
      "/debts/Call/sync-debts-start-period",
      "/debts/Call/task-status",
      {
        Month: state.searchValue.monthYear,
        url: "/Debts/updateDebts/startPeriodByCustomerId",
        Ids: data?.map((el) => el.CustomerId),
      },
      onSearch,
    );
    // dispatch(updateDebtsStartPeriod({ MonthYear: state.searchValue.monthYear }))
    //   .then((res) => {
    //     onSearch();
    //     toast.info('Tính lại số dư thành công');
    //   })
    //   .catch((err) => {
    //     toast.error('Tính lại số dư thất bại');
    //   });
  };

  // search theo quý
  const handleQuarter = (value) => {
    let FromDate, ToDate;
    const year = moment().format("YYYY");
    switch (getValue(value)) {
      case 1:
        FromDate = moment(new Date(year, 0)).startOf("month");
        ToDate = moment(new Date(year, 2)).endOf("month");
        break;
      case 2:
        FromDate = moment(new Date(year, 3)).startOf("month");
        ToDate = moment(new Date(year, 5)).endOf("month");
        break;
      case 3:
        FromDate = moment(new Date(year, 6)).startOf("month");
        ToDate = moment(new Date(year, 8)).endOf("month");
        break;
      case 4:
        FromDate = moment(new Date(year, 9)).startOf("month");
        ToDate = moment(new Date(year, 11)).endOf("month");
        break;
      default:
        FromDate = moment(new Date(year, 0)).startOf("month");
        ToDate = moment(new Date(year, 2)).endOf("month");
    }
    FromDate = moment(FromDate).format("YYYY-MM-DD");
    ToDate = moment(ToDate).format("YYYY-MM-DD");
    const searchValue = {
      ...state.searchValue,
      FromDate,
      ToDate,
      quarter: value,
    };
    setState({ ...state, searchValue });
    onSearch(searchValue);
  };

  //search theo năm
  const onChangeYear = (value) => {
    const year = value?.target?.value || value || moment().format("YYYY");
    const FromDate = moment(year).startOf("year").format("YYYY-MM-DD");
    const ToDate = moment(year).endOf("year").format("YYYY-MM-DD");
    if (Number(year) > 2000 && Number(year) < 2099) {
      const searchValue = {
        ...state.searchValue,
        ToDate,
        FromDate,
        year,
      };
      setState({
        ...state,
        searchValue: searchValue,
      });
      onSearch(searchValue);
    }
  };

  const renderMonthQuarterYear = () => {
    switch (dateMode.value) {
      case MONTH:
        return (
          <FormGroup>
            <Input
              value={state.searchValue.monthYear}
              onChange={(value) => {
                onChangeDate(value);
              }}
              type="month"
            />
          </FormGroup>
        );
      case QUARTER:
        return (
          <FormGroup>
            <Select
              value={state.searchValue.quarter}
              placeholder={"Chọn quý"}
              onChange={(values) => handleQuarter(values)}
              options={QUARTERS}
            />
          </FormGroup>
        );
      case YEAR:
        return (
          <FormGroup>
            <Input
              value={state.searchValue.year}
              onChange={(value) => {
                onChangeYear(value);
              }}
              placeholder={"(lớn hơn 2000 và bé hơn 2099 )"}
              type="number"
              min="2000"
              max="2099"
              step="1"
            />
          </FormGroup>
        );

      default:
        break;
    }
  };

  const handleDateMode = (values) => {
    setDateMode(values);
  };

  //date mode thay đổi thì gọi api
  useEffect(() => {
    switch (dateMode.value) {
      case MONTH:
        onChangeDate(state.searchValue.monthYear);
        break;
      case QUARTER:
        handleQuarter(state.searchValue.quarter);
        break;
      case YEAR:
        onChangeYear(state.searchValue.year);
        break;

      default:
        break;
    }
  }, [dateMode]);

  const handleLockDebt = () => {
    dispatch(updateLockDebts({ MonthYear: state.searchValue.monthYear }))
      .then((res) => {
        onSearch();
        toast.info("Khóa công nợ thành công");
      })
      .catch((err) => {
        toast.error("Khóa công nợ thất bại");
      });
  };

  const handleUnLockDebt = () => {
    dispatch(updateUnLockDebts({ MonthYear: state.searchValue.monthYear }))
      .then((res) => {
        onSearch();
        toast.info("Mở công nợ thành công");
      })
      .catch((err) => {
        toast.error("Mở công nợ thất bại");
      });
  };

  const handleUpdatefreightDebts = () => {
    pushCallBackQueueRunByStep(
      "/debts/Call/task",
      "/debts/Call/task-status",
      {
        Ids: data?.map((el) => el.CustomerId),
        Month: state.searchValue.monthYear,
        url: "/Debts/createCustomerSettlementByCustomerId",
      },
      onSearch,
    );
    // dispatch(updateFreightDebts({ MonthYear: state.searchValue.monthYear }))
    //   .then((res) => {
    //     onSearch();
    //     toast.info('Cập nhật cước thành công');
    //   })
    //   .catch((err) => {
    //     toast.error('Cập nhật cước thất bại');
    //   });
  };

  const getPayloadBankInfo = (payload) => {
    return {
      ...payload,
      BankAccountBranchId: getValue(payload.BankAccountBranchId),
      TotalMoney: convertToNumber(payload.TotalMoney),
    };
  };

  const handleSubmitBankInfo = (payload) => {
    const newPayload = getPayloadBankInfo(payload);

    if (openModal.isEdit) {
      dispatch(updateBankInfoForFunds(newPayload))
        .then((res) => {
          onSearch();
          closeOpenModal();
          toast.info("Cập nhật tài khoản ngân hàng thành công");
        })
        .catch((err) => {
          toast.error("Cập nhật tài khoản ngân hàng thất bại");
        });
    } else {
      dispatch(createBankInfoForFunds(newPayload))
        .then((res) => {
          onSearch();
          closeOpenModal();
          toast.info("Thêm mới tài khoản ngân hàng thành công");
        })
        .catch((err) => {
          toast.error("Thêm mới tài khoản ngân hàng thất bại");
        });
    }
  };

  const handleOpenModal = (item, isEdit) => {
    setOpenModal({ isOpen: true, item, isEdit });
  };

  const closeOpenModal = () => {
    setOpenModal({ isOpen: false, isEdit: false });
  };

  const renderModalDebtFund = () => {
    return (
      <Modal isOpen={openModal.isOpen} className={"modal-primary modal-lg "}>
        <ModalHeader
          toggle={() => {
            closeOpenModal();
          }}
        >
          {openModal.isEdit ? "Cập nhật ngân hàng" : "Thêm mới ngân hàng"}
        </ModalHeader>
        <ModalBody>
          <FormDebtFund
            initialValues={openModal?.item}
            closeOpenModal={closeOpenModal}
            handleSubmitBankInfo={handleSubmitBankInfo}
          />
        </ModalBody>
      </Modal>
    );
  };

  const onHandleDateChange = (startDate, endDate) => {
    const searchValue = {
      ...state,
      searchValue: {
        ...state.searchValue,
        startDate: startDate,
        endDate: endDate,
      },
    };
    setState(searchValue);
    onSearch(searchValue.searchValue);
  };

  // const getBankAccount = (value) => {
  //   const searchValue = {
  //     ...state,
  //     searchValue: {
  //       ...state.searchValue,
  //       bankBranchId: getValue(value),
  //       bankInfoId: null,
  //       bankInfo: null
  //     }
  //   };
  //   setState(searchValue);
  //   onSearch(searchValue.searchValue);
  //   if (getValue(value)) {
  //     dispatch(getDebtBankAccountById(getValue(value)));
  //   } else {
  //     dispatch(getAllBankAccount());
  //   }
  // };

  const searchAddFormDebtFund = () => {
    return (
      <Row>
        <Col className="align-items-center">
          <Row style={{ display: "flex", justifyContent: "flex-start" }}>
            <Col md={8}>
              <Row>
                <Col lg={3}>
                  <FormGroup>
                    <Select
                      placeholder={"Chọn công nợ"}
                      value={state.searchValue.optionColumn}
                      onChange={(values) => handleSetColumns(values)}
                      options={OPTION_COLUMNS}
                      // defaultValue={status[0]}
                    />
                  </FormGroup>
                </Col>
                <Col md={12} lg={6} xl={4}>
                  <FormGroup>
                    <DateRangePicker
                      startDate={state.searchValue.startDate}
                      endDate={state.searchValue.endDate}
                      startDatePlaceholderText="Từ ngày"
                      endDatePlaceholderText="Đến ngày"
                      startDateId="startDate"
                      endDateId="endDate"
                      onDatesChange={({ startDate, endDate }) => {
                        onHandleDateChange(startDate, endDate);
                      }}
                      focusedInput={focusedInput}
                      onFocusChange={(focusedInput) =>
                        setFocusedInput(focusedInput)
                      }
                      isOutsideRange={(day) => false}
                      // displayFormat={() => getDefaultBrowserDateFormatString()}
                      enableOutsideDays
                      minimumNights={0}
                    />
                  </FormGroup>
                </Col>
                <Col lg={3}>
                  <FormGroup>
                    <Select
                      isClearable
                      placeholder={"Chọn Tài khoản"}
                      options={normalizeToOptions(bankAccount, "BankAccountNo")}
                      value={state?.searchValue?.bankInfo}
                      onChange={(value) => {
                        const searchValue = {
                          ...state,
                          searchValue: {
                            ...state.searchValue,
                            bankInfoId: getValue(value),
                            bankInfo: value,
                          },
                        };
                        setState(searchValue);
                        onSearch(searchValue.searchValue);
                      }}
                      // defaultValue={status[0]}
                    />
                  </FormGroup>
                </Col>
                {/* <Col md={3}>
                  <FormGroup>
                    <Select
                      isClearable
                      placeholder={'Chọn ngân hàng'}
                      options={normalizeToOptions(banks, 'Name')}
                      onChange={(value) => getBankAccount(value)}
                      // defaultValue={status[0]}
                    />
                  </FormGroup>
                </Col> */}
              </Row>
            </Col>
            <Col md={4}>
              <Row style={{ justifyContent: "flex-end", marginRight: 5 }}>
                {/* <Button
                  onClick={() => {
                    setOpenModal(true);
                  }}
                  color="success"
                  className="btn ml-2"
                >
                  <i className="fa fa-plus" aria-hidden="true"></i> Thêm mới
                </Button> */}
              </Row>
            </Col>
          </Row>
        </Col>
      </Row>
    );
  };

  const searchAddFormDebt = () => {
    return (
      <Row>
        <Col className="align-items-center">
          <div>
            <Row style={{ display: "flex", justifyContent: "flex-start" }}>
              <Col md={2}>
                <FormGroup>
                  <Select
                    placeholder={"Chọn công nợ"}
                    value={state.searchValue.optionColumn}
                    onChange={(values) => handleSetColumns(values)}
                    options={OPTION_COLUMNS}
                    // defaultValue={status[0]}
                  />
                </FormGroup>
              </Col>
              <Col md={4}>
                <Row>
                  <Col md={5}>{renderMonthQuarterYear()}</Col>
                  <Col md={4}>
                    <Dropdown isOpen={isOpen} toggle={toggle}>
                      <DropdownToggle style={{ padding: "5px 0px" }}>
                        {" "}
                        <i className="fa fa-cog" aria-hidden="true" />
                      </DropdownToggle>
                      <DropdownMenu>
                        {DATE_MODE.map((item, index) => {
                          return (
                            <DropdownItem
                              onClick={() => handleDateMode(item)}
                              key={index}
                            >
                              {item.label}
                            </DropdownItem>
                          );
                        })}
                      </DropdownMenu>
                    </Dropdown>
                  </Col>
                </Row>
              </Col>
              <Col md={6}>
                <Row style={{ justifyContent: "flex-end", marginRight: 5 }}>
                  {lockDebt ? (
                    <FormGroup>
                      <Tooltip placement="leftTop" title="">
                        <Button
                          disabled={
                            dateMode.value !== MONTH || !lockDebt || !isAdmin
                          }
                          color="success"
                          onClick={handleUnLockDebt}
                          className="btn ml-2"
                        >
                          <i className="fa fa-unlock" aria-hidden="true"></i> Mở
                          khóa công nợ
                        </Button>
                      </Tooltip>
                    </FormGroup>
                  ) : (
                    <FormGroup>
                      <Tooltip
                        placement="leftTop"
                        title="Khóa công nợ sẽ giữ nguyên dữ liệu như hiện tại và không thể sửa"
                      >
                        <Button
                          disabled={dateMode.value !== MONTH || lockDebt}
                          color="success"
                          onClick={handleLockDebt}
                          className="btn ml-2"
                        >
                          <i className="fa fa-lock" aria-hidden="true"></i> Khóa
                          công nợ
                        </Button>
                      </Tooltip>
                    </FormGroup>
                  )}
                  <FormGroup>
                    <Tooltip placement="leftTop" title="">
                      <Button
                        disabled={dateMode.value !== MONTH || lockDebt}
                        color="success"
                        onClick={handleUpdatefreightDebts}
                        className="btn ml-2"
                      >
                        <i className="fa fa-refresh" aria-hidden="true"></i> Cập
                        nhật cước
                      </Button>
                    </Tooltip>
                  </FormGroup>
                  <FormGroup>
                    <Tooltip
                      placement="leftTop"
                      title="Tính lại số dư đầu kì bằng với số dư cuối kì của tháng trước, nếu dư cuối kì tháng trước bằng 0 thì dư đầu kì sẽ không thay đổi"
                    >
                      <Button
                        disabled={dateMode.value !== MONTH || lockDebt}
                        onClick={handleUpdateDebtsStartPeriod}
                        color="success"
                      >
                        {" "}
                        <i className="fa fa-calculator" aria-hidden="true"></i>
                        Tính lại số dư đầu kì
                      </Button>
                    </Tooltip>
                  </FormGroup>
                </Row>
              </Col>
            </Row>
          </div>
        </Col>
      </Row>
    );
  };

  const searchAddFormDebtBankInFo = () => {
    return (
      <Row>
        <Col className="align-items-center">
          <Row style={{ display: "flex", justifyContent: "flex-start" }}>
            <Col md={6}>
              <Row>
                <Col md={4}>
                  <FormGroup>
                    <Select
                      placeholder={"Chọn công nợ"}
                      value={state.searchValue.optionColumn}
                      onChange={(values) => handleSetColumns(values)}
                      options={OPTION_COLUMNS}
                      // defaultValue={status[0]}
                    />
                  </FormGroup>
                </Col>
              </Row>
            </Col>
            <Col md={6}>
              <Row style={{ justifyContent: "flex-end", marginRight: 5 }}>
                <Button
                  onClick={() => {
                    handleOpenModal();
                  }}
                  color="success"
                  className="btn ml-2"
                >
                  <i className="fa fa-plus" aria-hidden="true"></i> Thêm mới
                </Button>
              </Row>
            </Col>
          </Row>
        </Col>
      </Row>
    );
  };

  const renderSearchAddForm = () => {
    switch (state.searchValue.optionColumn.value) {
      case 3:
        return searchAddFormDebtFund();
      case 4:
        return searchAddFormDebtBankInFo();
      default:
        return searchAddFormDebt();
    }
  };

  const handleSearch = (values) => {
    const searchValue = {
      ...state.searchValue,
      CustomerName: values?.CustomerName ?? null,
      PreConsignmentCode: values?.CustomerCode ?? null,
    };
    setState({
      ...state,
      searchValue: searchValue,
    });
    onSearch(searchValue);
  };

  const renderTableData = () => {
    const filterBy = state?.searchValue?.optionColumn?.filterBy(handleSearch);
    return (
      <React.Fragment>
        {/* <OverlayWrapper active={true}> */}
        <CustomizeTable
          id={`${SCREEN_NAME.DEBT131.key}TableData`}
          hover
          bordered
          striped
          responsive
          ref={tableRef}
          loading={loading || loadingColumns}
          dataSource={mapData(data)}
          column={displayColumns}
          className={styleWithScrollTableV2("max-content-carmanage")}
          pageSize={parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE)}
          pagination={{
            customizable: true,
          }}
          allowSelection
          columnsFixed={4}
          summaryBy={{
            label: "Tổng",
            aggregations: SUM_DEBT,
          }}
          filterBy={filterBy}
        />
        {/* </OverlayWrapper> */}
      </React.Fragment>
    );
  };

  const getParamsDebtFund = (searchValue) => {
    return {
      fromDate: formmatDateToYYYYMMDD(searchValue?.startDate),
      toDate: formmatDateToYYYYMMDD(searchValue?.endDate),
      bankInfoId: searchValue?.bankInfoId,
      bankBranchId: searchValue?.bankBranchId,
    };
  };

  const onSearch = (searchValue = state.searchValue) => {
    switch (searchValue.optionColumn.value) {
      case 3:
        dispatch(getDebtFund(getParamsDebtFund(searchValue)));
        break;
      case 4:
        dispatch(getBankInfoForFunds());
        break;

      default:
        switch (dateMode.value) {
          case MONTH:
            dispatch(seachDebt2Action(searchValue));
            //lấy dữ liệu để vẽ lineChart
            dispatch(getIncurredAllDebt2Action(searchValue));
            break;
          case QUARTER:
            dispatch(seachDebt2ByQuarterAction(searchValue));
            break;
          case YEAR:
            dispatch(seachDebt2ByQuarterAction(searchValue));
            break;

          default:
            break;
        }
        break;
    }
  };

  const getColumn = (screenName = state.searchValue.screenName) => {
    dispatch(fetchSetupDialogColumns(screenName.key));
  };

  useEffect(() => {
    getColumn();
    dispatch(getDebtAllBanks());
    dispatch(getAllBankAccount());
  }, []);

  const renderTab = () => {
    return (
      <>
        <Nav tabs>
          <NavItem>
            <NavLink
              onClick={() => {
                setTab(1);
              }}
              className={tab === 1 ? "active " : ""}
              style={{ cursor: "pointer " }}
            >
              Bảng
            </NavLink>
          </NavItem>
          <NavItem>
            <NavLink
              onClick={() => {
                setTab(2);
              }}
              className={tab === 2 ? "active" : ""}
              style={{ cursor: "pointer " }}
            >
              Biểu đồ
            </NavLink>
          </NavItem>
        </Nav>
        <TabContent activeTab={tab}>
          <TabPane tabId={1}> {renderTableData()}</TabPane>
          <TabPane tabId={2}>
            {dateMode.value === QUARTER || dateMode.value === YEAR ? (
              <BarCharDebt
                data={data}
                dateMode={dateMode}
                displayColumns={displayColumns}
              />
            ) : null}
            {dateMode.value === MONTH ? (
              <LineCharDebt data={dataIncurred} />
            ) : null}
          </TabPane>
        </TabContent>
      </>
    );
  };

  return (
    <div>
      <Row>
        <Col>
          <Card className={styleWithCard()}>
            {renderSetupDialog()}
            <CardHeader>{renderExportFile()}</CardHeader>
            <CardBody>
              {renderSearchAddForm()}
              {state.searchValue.optionColumn.value === 3 ||
              state.searchValue.optionColumn.value === 4
                ? renderTableData()
                : renderTab()}
              {renderModalDebtFund()}
            </CardBody>
          </Card>
        </Col>
      </Row>
    </div>
  );
}
