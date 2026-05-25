import React, { useEffect, useMemo, useRef, useState } from "react";
import { DateRangePicker } from "react-dates";
import { useDispatch, useSelector } from "react-redux";
import { useParams } from "react-router-dom";
import { toast } from "react-toastify";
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
import { exportExcel, fetchSetupDialogColumns, getEmployeesAll } from "actions";
import {
  createDebtPayment,
  deleteDebtPayment,
  getDebtAllBanks,
  getDebtsPayment,
  updateDebtPayment,
} from "actions/Debt2";
import { Tooltip } from "antd";
import { convertToNumber, formatedNumber } from "commons/formatedNumber";
import { formatNumberToReadableString } from "commons/MathUtils";
import { getValue, normalizeToOptions } from "commons/SelectUtils";
import { formmatDateToDDMMYYYYY, isNull } from "commons/utils";
import { SCREEN_NAME, TIME_SHOW_ALERT_MESS } from "const/common";
import { styleWithCard, styleWithScrollTable } from "const/styleConstant";
import HeaderCardTitleAndZoom from "containers/HeaderCardTitleAndZoom";
import moment from "moment";
import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";
import renderField from "views/CustomInput/ValidateField";
import CustomizeTable from "views/CustomizeTable/CustomizeTable";
import DeletePopConfirm from "views/DeletePopConfirm/DeletePopConfirm";
import SearchableSelectInput from "views/FormComponent/SearchableSelectInput";
import SetupDialog from "views/SetupDialog";
import { CustomBtn } from "views/UtitButton/CustomBtn";

import FormPeriodResidualDebt from "./Form/FormPeriodResidualDebt";
import { C30_BB, C31_BB } from "./util/commandPdf";

import "react-dates/initialize";
import "react-dates/lib/css/_datepicker.css";
import "./react_dates_overrides.css";

pdfMake.vfs = pdfFonts;
const PERIOD_RESIDUAL_DEBT = {
  Accountant: { type: 1, pdfTemple: C30_BB },
  Receiver: { type: 2, pdfTemple: C31_BB },
};
export default function PeriodResidualDebt() {
  const dispatch = useDispatch();
  const tableRef = useRef();
  const { displayColumns } = useSelector((state) => state.setupDialogStore);
  const { dataItems } = useSelector((state) => state.settingInfoStore);
  const [state, setState] = useState({ isShowModalSetup: false });
  const [openModal, setOpenModal] = useState(false);
  const [disableExcel, setDisableExcel] = useState(false);
  const {
    Id,
    CustomerId,
    paymentTypeId,
    LockedFunds,
    fromDate,
    toDate,
    CustomerName,
  } = useParams();
  const [editItem, setEditItem] = useState({});
  const { employeeInfoId } = useSelector((state) => state.authStore);
  // const { listAll } = useSelector((state) => state.employeesReducer);
  const [listEmployeesAll, setListEmployeesAll] = useState([]);
  const isAccountant = PERIOD_RESIDUAL_DEBT.Accountant.type == paymentTypeId;
  const isReceiver = PERIOD_RESIDUAL_DEBT.Receiver.type == paymentTypeId;
  const isPayment =
    PERIOD_RESIDUAL_DEBT[isAccountant ? "Accountant" : "Receiver"];
  const {
    loading,
    debtsPaymentData,
    banks,
    bankAccount,
    typeMessage,
    message,
    isShowMessage,
  } = useSelector((state) => state.Debt2Store);
  const [focusedInput, setFocusedInput] = useState(null);
  const [stateSearchValue, setSearchValue] = useState({
    startDate: moment(fromDate, "YYYY-MM-DD"),
    endDate: moment(toDate, "YYYY-MM-DD"),
  });

  const onSearch = (searchValue = stateSearchValue) => {
    dispatch(
      getDebtsPayment({
        paymentTypeId,
        CustomerId,
        fromDate: moment(searchValue.startDate).format("YYYY-MM-DD"),
        toDate: moment(searchValue.endDate).format("YYYY-MM-DD"),
        debtsId: JSON.parse(LockedFunds) ? null : Id,
      }),
    );
  };

  useEffect(() => {
    onSearch();
    dispatch(getDebtAllBanks());
    dispatch(getEmployeesAll()).then((res) => {
      setListEmployeesAll(
        res?.value?.data?.data?.map((el) => {
          return {
            ...el,
            value: el.Id,
            label:
              el.FirstName && el.LastName
                ? `${el.FirstName} ${el.LastName}`
                : "",
          };
        }),
      );
    });
  }, []);

  const lockDebt = useMemo(
    () => debtsPaymentData.find((item) => item.LockedFromDebtsReport),
    [debtsPaymentData],
  );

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

  const renderSetupDialog = () => {
    return (
      <div>
        <SetupDialog
          isShowModal={state.isShowModalSetup}
          screenName={`${SCREEN_NAME.PERIOD_RESIDUAL_DEBT.key}`}
          handleCloseModal={() => handleCloseModalSetup()}
        />
      </div>
    );
  };

  const exportExcelAll = async () => {
    try {
      await dispatch(
        exportExcel({
          data: mapData(debtsPaymentData),
          displayColumnInfos: displayColumns,
          sheetName:
            paymentTypeId == 1
              ? "Thanh toán khách hàng"
              : "Khách hàng thanh toán",
          title:
            paymentTypeId == 1
              ? "Thanh toán khách hàng"
              : "Khách hàng thanh toán",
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

  const handlePrint = (item) => {
    pdfMake
      .createPdf(isPayment.pdfTemple({ item, dataHeader: dataItems }))
      .print();
  };

  const renderExportFile = () => {
    return (
      <div>
        <Row>
          <Col md="4" xs="4">
            <HeaderCardTitleAndZoom
              title={
                paymentTypeId == 1
                  ? `Thanh toán khách hàng ${CustomerName}`
                  : `Khách hàng thanh toán ${CustomerName}`
              }
            />
          </Col>
          <Col md="8" xs="8">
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

  const onClickEdit = (item) => {
    setOpenModal(!openModal);
    setEditItem(item);
  };
  const onClickDelete = (item) => {
    if (item.Id)
      dispatch(deleteDebtPayment(item.Id)).then(() => {
        onSearch();
      });
  };
  const renderActionsBtn = (item) => (
    <div className="d-flex flex-wrap justify-content-center align-items-center ">
      <Tooltip title="In ">
        <Button
          className="button-action mr-1"
          onClick={(event) => handlePrint(item)}
          color="secondary"
          //   disabled={!item.TractorTrailerId}
        >
          <i
            className="fa fa-print"
            aria-hidden="true"
            style={{ color: "black" }}
          ></i>
        </Button>
      </Tooltip>
      <Tooltip title="Cập nhật">
        <Button
          disabled={lockDebt}
          className="button-action mr-1"
          onClick={() => onClickEdit(item)}
          color="warning"
          // disabled={}
        >
          <i className="fa fa-edit" aria-hidden="true"></i>{" "}
        </Button>
      </Tooltip>
      <DeletePopConfirm
        disabled={lockDebt}
        onOk={() => onClickDelete(item)}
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
    </div>
  );

  const mapData = (data) => {
    return data?.map((items, index) => {
      const AccountantId = isAccountant
        ? (items?.Accountant?.FirstName || "") +
          (items?.Accountant?.LastName || "")
        : (items?.DefaultCustomer ?? "");
      const ReceiverId = isReceiver
        ? (items?.Receiver?.FirstName || "") + (items?.Receiver?.LastName || "")
        : (items?.DefaultCustomer ?? "");
      const CreatedDate = formmatDateToDDMMYYYYY(items.CreatedDate) ?? "";
      const PaymentDate = formmatDateToDDMMYYYYY(items.PaymentDate) ?? "";
      const Amount = formatNumberToReadableString(items.Amount);
      const actions = renderActionsBtn(items);
      const BankInfo = items?.BankInfo?.BankBranch?.Name;
      const BankNo = items?.BankInfo?.BankAccountNo;
      const UnitPrice = formatedNumber(items.UnitPrice);
      const Quantity = formatedNumber(items.Quantity);

      return {
        ...items,
        STT: index + 1,
        CreatedDate,
        PaymentDate,
        Amount,
        actions,
        AccountantId,
        ReceiverId,
        BankInfo,
        BankNo,
        UnitPrice,
        Quantity,
      };
    });
  };

  const renderTableData = () => {
    return (
      <React.Fragment>
        <CustomizeTable
          id={`${SCREEN_NAME.PERIOD_RESIDUAL_DEBT.key}TableData`}
          hover
          bordered
          striped
          responsive
          ref={tableRef}
          loading={loading}
          dataSource={mapData(debtsPaymentData ?? [])}
          column={displayColumns}
          className={styleWithScrollTable("max-content-carmanage")}
          pageSize={parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE)}
          pagination={{
            customizable: true,
          }}
          allowSelection
          columnsFixed={4}
          filterBy={{ PaymentDate: "input", PaymentNote: "input" }} //béo "lọc fontend vì k có page size"
        />
      </React.Fragment>
    );
  };

  const onHandleDateChange = (startDate, endDate) => {
    const searchValue = {
      ...stateSearchValue,
      startDate: startDate,
      endDate: endDate,
    };
    setSearchValue(searchValue);
    onSearch(searchValue);
  };

  const renderSearchAddForm = () => {
    return (
      <Row>
        <Col className="align-items-center">
          <Row style={{ display: "flex", justifyContent: "flex-start" }}>
            <Col lg={6} md={6} xs={12}>
              <InputGroup>
                <InputGroupAddon className="searchTextIcon" addonType="prepend">
                  <InputGroupText>
                    <i className="fa fa-calendar mr-2"></i>Ngày thanh toán
                  </InputGroupText>
                </InputGroupAddon>
                <DateRangePicker
                  startDate={stateSearchValue.startDate}
                  endDate={stateSearchValue.endDate}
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
              </InputGroup>
            </Col>
          </Row>
        </Col>
        <Col>
          <Row style={{ display: "flex", justifyContent: "flex-start" }}>
            <Col>
              <FormGroup>
                <Button
                  disabled={lockDebt}
                  onClick={() => setOpenModal(true)}
                  color="success"
                  className="float-right"
                >
                  {" "}
                  <i className="fa fa-plus" /> Thêm mới
                </Button>
              </FormGroup>
            </Col>
          </Row>
        </Col>
      </Row>
    );
  };

  const getPayload = (data) => {
    const { ReceiverId, AccountantId, ...res } = data;

    res.FeeName = "" + res?.FeeName;
    res.UnitPrice = convertToNumber(res?.UnitPrice ?? 0);
    res.DebtsId = convertToNumber(Id);
    res.Quantity = convertToNumber(res?.Quantity);
    res.Amount = convertToNumber(res?.Amount);
    res.BankInfoId = getValue(res?.BankInfoId);

    if (isAccountant) {
      return {
        ...res,
        AccountantId: getValue(data.AccountantId),
        DefaultCustomer: ReceiverId,
      };
    }
    if (isReceiver)
      return {
        ...res,
        ReceiverId: getValue(data.ReceiverId),
        DefaultCustomer: AccountantId,
      };
  };

  const handleSubmit = (data) => {
    const payload = getPayload(data);
    dispatch(
      isNull(data?.Id)
        ? createDebtPayment(payload)
        : updateDebtPayment(payload),
    )
      .then(() => {
        setOpenModal(false);
        setEditItem({});
        toast.info("Tạo phí thành công", {
          position: toast.POSITION.TOP_CENTER,
          autoClose: TIME_SHOW_ALERT_MESS,
        });
        onSearch();
      })
      .catch((err) => {
        console.log(err);
        toast.error("Tạo phí thất bại", {
          position: toast.POSITION.TOP_CENTER,
          autoClose: TIME_SHOW_ALERT_MESS,
        });
      });
  };
  const renderModalRefreshNorm = () => {
    const defaultEmployees = listEmployeesAll?.find(
      (receiver) => receiver.Id == employeeInfoId,
    );

    return (
      <Modal isOpen={openModal} className={"modal-primary modal-lg "}>
        <ModalHeader
          toggle={() => {
            setOpenModal(!openModal);
            setEditItem({});
          }}
        >
          Thêm mới thu/chi
        </ModalHeader>
        <ModalBody>
          <FormPeriodResidualDebt
            options={{
              PaymentType: [
                { value: 1, label: "Chi" },
                { value: 2, label: "Thu" },
              ],
              Accounting: isAccountant ? listEmployeesAll : [],
              Receiver: isReceiver ? listEmployeesAll : [],
              banks: normalizeToOptions(banks, "Name"),
              bankAccount: normalizeToOptions(bankAccount, "BankAccountNo"),
            }}
            setOpenModal={setOpenModal}
            handleSubmit={handleSubmit}
            disabled={{
              AccountantId: editItem?.Id || isAccountant ? true : false,
              ReceiverId: editItem?.Id || isReceiver ? true : false,
            }}
            componentRender={{
              AccountantId: isAccountant ? SearchableSelectInput : renderField,
              ReceiverId: isReceiver ? SearchableSelectInput : renderField,
            }}
            initialValues={
              editItem?.Id
                ? {
                    ...editItem,
                    UnitPrice: formatedNumber(editItem.UnitPrice),
                    Quantity: formatedNumber(editItem.Quantity),
                    AccountantId: isAccountant
                      ? editItem?.AccountantId
                      : editItem?.DefaultCustomer,
                    ReceiverId: isReceiver
                      ? editItem?.ReceiverId
                      : editItem?.DefaultCustomer,
                    BankId: editItem?.BankInfo?.BankBranch?.Id,
                  }
                : {
                    PaymentTypeId: +paymentTypeId,
                    AccountantId: isAccountant ? defaultEmployees : null,
                    ReceiverId: isReceiver ? defaultEmployees : null,
                    UnitPrice: 0,
                    Quantity: 1,
                    PaymentDate: moment().format("YYYY-MM-DDTHH:mm:ss.SSS"),
                  }
            }
          />
        </ModalBody>
      </Modal>
    );
  };

  useEffect(() => {
    dispatch(
      fetchSetupDialogColumns(`${SCREEN_NAME.PERIOD_RESIDUAL_DEBT.key}`),
    );
  }, []);

  return (
    <div>
      <Row>
        <Col>
          <Card className={styleWithCard()}>
            {renderSetupDialog()}
            <CardHeader>{renderExportFile()}</CardHeader>
            <CardBody>
              {renderSearchAddForm()}
              {renderTableData()}
              {renderModalRefreshNorm()}
            </CardBody>
          </Card>
        </Col>
      </Row>
    </div>
  );
}
