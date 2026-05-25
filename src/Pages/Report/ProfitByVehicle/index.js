import React, { useEffect, useRef, useState } from "react";
import ContentEditable from "react-contenteditable";
import { useDispatch, useSelector } from "react-redux";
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
  Row,
} from "reactstrap";
import { exportExcel, fetchSetupDialogColumns } from "actions";
import {
  actionGetRevenueByCarReport,
  actionGetRevenueByCarReportALL,
  actionUpdateReportAOE,
} from "actions/ProfitByVehicle";
import { getItem } from "commons/export/utils";
import { GetAllDataDowload } from "commons/GetAllDataDowload";
import { formatNumberToReadableString } from "commons/MathUtils";
import { getMathByFomule } from "commons/utils";
import { SCREEN_NAME } from "const/common";
import { styleWithCard, styleWithScrollTable } from "const/styleConstant";
import HeaderCardTitleAndZoom from "containers/HeaderCardTitleAndZoom";
import moment from "moment";
import CustomizePaginationNew from "views/CustomizePaginationNew";
import CustomizeTable from "views/CustomizeTable/CustomizeTable";
import SetupDialog from "views/SetupDialog";
import { CustomBtn } from "views/UtitButton/CustomBtn";

import InputUpdate from "./inputUpdate";

const TOTAL_COST = [
  "Oil",
  "Salary",
  "TravelAllowance",
  "ElectronicTicket",
  "Repair",
  "OilSensor",
  "RoadRegistration",
  "Insurance",
  "LawFee",
  "ParkingFee",
  "TyreReplacementFee",
  "SocialInsurance",
  "ResponseFee",
  "RiskProvisions",
  "OtherFee",
  "EndYearBonusFund",
];

const getTotal = (item, fields) => {
  const result = fields.reduce((prev, key) => {
    return (prev += item[key] || 0);
  }, 0);
  return result;
};

export default function Index() {
  const dispatch = useDispatch();
  const { displayColumns } = useSelector((state) => state.setupDialogStore);
  const { dataItems } = useSelector((state) => state.settingInfoStore);
  const { data, pagination, loading } = useSelector(
    (state) => state.ProfitByVehicleStore,
  );
  const [state, setState] = useState({
    isShowModalSetup: false,
  });
  const [searchValue, setSearchValue] = useState({
    page: 1,
    pageSize: 100,
    MonthYear: moment().format("YYYY-MM"),
  });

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

  const exportExcelAll = async () => {
    try {
      const getAll = (payload) =>
        dispatch(actionGetRevenueByCarReportALL(payload));
      const params = { ...searchValue };
      const resultAll = await GetAllDataDowload(params, getAll);
      const mounth = moment(searchValue.MonthYear).month() + 1;
      await dispatch(
        exportExcel({
          data: mapData(resultAll),
          displayColumnInfos: displayColumns,
          sheetName: `${SCREEN_NAME.PROFIT_BY_VEHICLE.value}`,
          title: `${SCREEN_NAME.PROFIT_BY_VEHICLE.value} THÁNG ${mounth}`,
          companyInfo: dataItems,
          // formulas: aggregations
        }),
      );
    } catch (err) {
      console.log(err);
    }
  };

  const renderInputUpdate = (props) => {
    return <InputUpdate {...props} />;
  };

  const mapData = (data) => {
    return data.map((item, index) => {
      const TotalCost = getTotal(item, TOTAL_COST);
      const Interest = (item?.TransportFee || 0) - TotalCost;
      const ManagementFee = Interest > 0 ? Interest * (10 / 100) : 0;
      const PrevInterest = Interest - ManagementFee;
      const originBankInterestValue = item?.OriginBankInterest ?? 0;
      const RealInterest =
        PrevInterest - item.BankInterest - originBankInterestValue;
      const OilRevenue = ((item.Oil || 0) / (item.TransportFee || 0)) * 100;
      const mapData = {
        ...item,
        STT: index + 1,
        LicencePlate: item.PlateNo,
        Revenue: item.TransportFee,
        TravelFee: item.TravelAllowance,
        TicketEtc: item.ElectronicTicket,
        "Locate/OilSensor": item.OilSensor,
        "Registry/RoadTraffic": item.RoadRegistration,
        CarInsurance: item.Insurance,
        OtherFees: item.OtherFee,
        Law: item.LawFee,
        TireChangeMoney: item.TyreReplacementFee,
        MoneyResponsibility: item.ResponseFee,
        DeductingTheRiskReserveFund: item.RiskProvisions,
        TotalCost: TotalCost,
        Interest: Interest,
        ManagementFee: parseInt(ManagementFee),
        PrevInterest: PrevInterest,
        RealInterest: RealInterest,
        "Oil/Revenue": OilRevenue,
        Note: renderInputUpdate({ item, field: "Note", type: "string" }),
        SpendingFromTheRiskFund: renderInputUpdate({
          item,
          field: "RiskProvisionsFee",
          type: "number",
        }),
      };

      const result = {};

      Object.keys(mapData).forEach((key) => {
        if (typeof mapData[key] === "number") {
          result[key] = formatNumberToReadableString(parseInt(mapData[key]));
        } else {
          result[key] = mapData[key];
        }
      });

      return result;
    });
  };

  const onChangePage = (page) => {
    setSearchValue({ ...searchValue, page });
  };

  const handleSearch = (value) => {
    const getSearchValue = {
      TractorTrailerId: value?.LicencePlate ?? "",
    };
    setSearchValue({ ...searchValue, ...getSearchValue });
  };

  const onSearch = (search = searchValue) => {
    const params = { ...search };
    dispatch(actionGetRevenueByCarReport(params));
  };

  const handleOnMonthChange = (event) => {
    const MonthYear = event.target.value;
    setSearchValue({ ...searchValue, MonthYear, page: 1 });
  };

  const renderSetupDialog = () => {
    return (
      <div>
        <SetupDialog
          isShowModal={state.isShowModalSetup}
          screenName={`${SCREEN_NAME.PROFIT_BY_VEHICLE.key}`}
          handleCloseModal={() => handleCloseModalSetup()}
        />
      </div>
    );
  };

  const renderExportFile = () => {
    return (
      <div>
        <Row>
          <Col md="3" xs="3">
            <HeaderCardTitleAndZoom title="Báo cáo lợi nhuận theo xe" />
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
          id={`${SCREEN_NAME.PROFIT_BY_VEHICLE.key}TableData`}
          hover
          bordered
          striped
          responsive
          //   ref={tableRef}
          columnsFixed={2}
          loading={loading}
          dataSource={mapData(data)}
          column={displayColumns}
          className={styleWithScrollTable("max-content-carmanage")}
          pageSize={parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE)}
          pagination={{
            customizable: true,
          }}
          filterBy={{ LicencePlate: "input", onSearch: handleSearch }}
          summaryBy={summaryBys}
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

  useEffect(() => {
    onSearch();
  }, [searchValue]);

  useEffect(() => {
    dispatch(fetchSetupDialogColumns(`${SCREEN_NAME.PROFIT_BY_VEHICLE.key}`));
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
            </CardBody>
          </Card>
        </Col>
      </Row>
    </div>
  );
}
