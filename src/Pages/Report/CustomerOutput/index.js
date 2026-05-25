import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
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
  Row,
} from "reactstrap";
import { exportExcel, fetchSetupDialogColumns } from "actions";
import {
  actionGetCustomerOutput,
  actionGetCustomerOutputAll,
} from "actions/CustomerOutput";
import { GetAllDataDowload } from "commons/GetAllDataDowload";
import { formatNumberToReadableString } from "commons/MathUtils";
import { formmatDateToDDMMYYYYY, getMathByFomule } from "commons/utils";
import { SCREEN_NAME } from "const/common";
import { styleWithCard, styleWithScrollTable } from "const/styleConstant";
import HeaderCardTitleAndZoom from "containers/HeaderCardTitleAndZoom";
import moment from "moment";
import CustomizePaginationNew from "views/CustomizePaginationNew";
import CustomizeTable from "views/CustomizeTable/CustomizeTable";
import SetupDialog from "views/SetupDialog";
import { CustomBtn } from "views/UtitButton/CustomBtn";

export default function Index() {
  const dispatch = useDispatch();

  const { displayColumns } = useSelector((state) => state.setupDialogStore);
  const { dataItems } = useSelector((state) => state.settingInfoStore);
  const { data, pagination, loading } = useSelector(
    (state) => state.CustomerOutputStore,
  );
  const [searchValue, setSearchValue] = useState({
    page: 1,
    pageSize: 100,
    MonthYear: moment().format("YYYY-MM"),
  });

  const [state, setState] = useState({
    isShowModalSetup: false,
  });

  const handleCloseModalSetup = () => {
    setState({
      ...state,
      isShowModalSetup: false,
    });
  };

  const onClickSetup = () => {
    setState({
      ...state,
      isShowModalSetup: true,
    });
  };

  const handleOnMonthChange = (event) => {
    const MonthYear = event.target.value;
    setSearchValue({ ...searchValue, MonthYear, page: 1 });
  };

  const onChangePage = (page) => {
    setSearchValue({ ...searchValue, page });
  };

  const handleSearch = (value) => {
    const getSearchValue = {
      CustomerName: value?.CustomerName ?? "",
      CUSName: value?.CUS ?? "",
    };
    setSearchValue({ ...searchValue, ...getSearchValue });
  };

  const onSearch = (search = searchValue) => {
    const params = { ...search };
    dispatch(actionGetCustomerOutput(params));
  };

  const getItem = (item, filed) => {
    return item?.data && item.data.map((item) => item?.[filed]);
  };

  const getItemNumber = (item, filed) => {
    return (
      item?.data &&
      item.data.map((item) => formatNumberToReadableString(item?.[filed]))
    );
  };

  const getItemDebitclosingDate = (item) => {
    return (
      item?.data &&
      item.data.map((item) => {
        return `${formmatDateToDDMMYYYYY(item?.FromDate)} - ${formmatDateToDDMMYYYYY(item?.ToDate)}`;
      })
    );
  };

  const getItemProfit = (item) => {
    return (
      item?.data &&
      item.data.map((item) => {
        return formatNumberToReadableString(
          item.TotalIncome - item.TotalExpense,
        );
      })
    );
  };

  const mapData = (data) => {
    return data.map((item, index) => {
      return {
        Stt: index + 1,
        CUS: item.CusName,
        TotalNumberOfContainers: item.TotalContLCL,

        CustomerName: getItem(item, "CustomerName"),
        TypeOfShipment: getItem(item, "ConsignmentType"),
        QuantityShipment: getItem(item, "TotalConsignment"),
        20: getItem(item, "Cont20"),
        40: getItem(item, "Cont40"),
        LCL: getItem(item, "LCL"),
        RActualCosts: getItemNumber(item, "TruckingFee"),
        Rlachhuyen: getItemNumber(item, "IncurredTruckingFee"),
        RIncurred: getItemNumber(item, "IncurredFee"),
        RDeposits: getItemNumber(item, "CustomerDeposit"),
        RServiceFee: getItemNumber(item, "CustomerSettlementCustomClearance"),
        RPayFor: getItemNumber(
          item,
          "InternalCustomerSettlementPaymentOnBeHalf",
        ),
        TotalIncome: getItemNumber(item, "TotalIncome"),

        ECarDeliveryFee: getItemNumber(item, "RentedBulkUnitPrice"),
        EIncurred: getItemNumber(item, "RentedIncurredFee"),
        ERefunds: getItemNumber(item, "BackDeposit"),
        EDiscount: getItemNumber(item, "Discount"),
        EServiceCosts: getItemNumber(item, "CustomerSettlement"),
        EPayFor: getItemNumber(item, "CustomerSettlementPaymentOnBeHalf"),
        TotalExpense: getItemNumber(item, "TotalExpense"),

        Profit: getItemProfit(item),
        DebitclosingDate: getItemDebitclosingDate(item),
      };
    });
  };

  useEffect(() => {
    onSearch();
  }, [searchValue]);

  useEffect(() => {
    dispatch(fetchSetupDialogColumns(`${SCREEN_NAME.CUSTOMER_OUTPUT.key}`));
  }, []);

  const renderSetupDialog = () => {
    return (
      <div>
        <SetupDialog
          isShowModal={state.isShowModalSetup}
          screenName={`${SCREEN_NAME.CUSTOMER_OUTPUT.key}`}
          handleCloseModal={() => handleCloseModalSetup()}
        />
      </div>
    );
  };

  const exportExcelAll = async () => {
    try {
      const getAll = (payload) => dispatch(actionGetCustomerOutputAll(payload));
      const params = { ...searchValue, page: 1 };
      const resultAll = await GetAllDataDowload(params, getAll);
      await dispatch(
        exportExcel({
          data: mapData(resultAll),
          displayColumnInfos: displayColumns,
          sheetName: `${SCREEN_NAME.CUSTOMER_OUTPUT.value}`,
          title: `${SCREEN_NAME.CUSTOMER_OUTPUT.value}`,
          companyInfo: dataItems,
          // formulas: aggregations
        }),
      );
    } catch (err) {
      console.log(err);
    }
  };

  const renderExportFile = () => {
    return (
      <div>
        <Row>
          <Col md="3" xs="3">
            <HeaderCardTitleAndZoom title="Báo cáo sản lượng khách hàng" />
          </Col>
          <Col md="9" xs="9">
            <div className="d-flex" style={{ float: "right" }}>
              <CustomBtn
                icon={"fa fa-file-excel"}
                name={"Excel"}
                //   disabled={disableExcel}
                onHandleClick={() => {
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

  const renderTableData = () => {
    const summaryBys = {
      label: "Tổng",
      aggregations: [...getMathByFomule(displayColumns)],
    };
    return (
      <React.Fragment>
        <CustomizeTable
          id={`${SCREEN_NAME.CUSTOMER_OUTPUT.key}TableData`}
          hover
          bordered
          striped
          responsive
          loading={loading}
          dataSource={mapData(data)}
          column={displayColumns}
          className={styleWithScrollTable("max-content-carmanage")}
          pageSize={parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE)}
          pagination={{
            customizable: true,
          }}
          filterBy={{
            CustomerName: "input",
            CUS: "input",
            onSearch: handleSearch,
          }}
          summaryBy={summaryBys}
          columnsFixed={2}
          allowSelection
        />
      </React.Fragment>
    );
  };

  const renderSearchAddForm = () => {
    return (
      <Row>
        <Col className="align-items-center">
          <div>
            <Row style={{ display: "flex", justifyContent: "flex-start" }}>
              <Col md={3} lg={2} sm={3}>
                <InputGroup>
                  <InputGroupAddon addonType="prepend">
                    <InputGroupText>
                      <i className="fa fa-calendar"></i>
                    </InputGroupText>
                  </InputGroupAddon>
                  <Input
                    type="month"
                    value={searchValue.MonthYear}
                    max={moment().format("YYYY-MM")}
                    onChange={(value) => handleOnMonthChange(value)}
                  />
                </InputGroup>
              </Col>
              <Col className="d-flex justify-content-end">
                <InputGroupAddon addonType="prepend">
                  <CustomizePaginationNew
                    onChange={(page) => onChangePage(page)}
                    {...pagination}
                  />
                </InputGroupAddon>
              </Col>
            </Row>
          </div>
        </Col>
      </Row>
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
              {renderTableData()}
            </CardBody>
          </Card>
        </Col>
      </Row>
    </div>
  );
}
