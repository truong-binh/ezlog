import React, { memo, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useParams } from "react-router-dom";
import { Button, Card, CardBody, CardHeader, Col, Row } from "reactstrap";
import {
  actionGetEmployeesByID,
  exportExcel,
  fetchSetupDialogColumns,
  getAllSettingInfo,
} from "actions";
import { getDriverSalaryDetail } from "actions/driverSalaryInfo";
import { convertToNumber } from "commons/formatedNumber";
import {
  caculatorTotalColumns,
  composeDriverName,
  createTableDocToPdfCustomer,
  customerFunctions,
  formmatDateToDDMMYYYYY,
  getMathByFomule,
  getModeSettings,
  isEmptyArray,
  isNull,
  mapValueToFieldReport,
  renderHeaderReportPrint,
} from "commons/utils";
import { fommatCurrency } from "commons/ValidateEditable";
import {
  CALCULATE_DRIVER_SALARY_METHOD,
  GROUP_SETTING_INFOS,
} from "const/common";
import { styleWithCard } from "const/styleConstant";
import HeaderCardTitleAndZoom from "containers/HeaderCardTitleAndZoom";
import { differenceInCalendarMonths } from "date-fns";
import { dataImg } from "file/logo-image";
import moment from "moment";
import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";
import { OverlayWrapper } from "views/ConditionalWrapper";
import CustomAlert from "views/CustomAlert";
import CustomizeTable from "views/CustomizeTable/CustomizeTable";
import SetupDialog from "views/SetupDialog";
import { CustomBtn } from "views/UtitButton/CustomBtn";

import { getTimeBill, styleExportFile } from "./columRenderFile";

pdfMake.vfs = pdfFonts;
const TYPE_INCURRED_FEE = ["Allowance", "Loss"];

const extendField = [
  {
    fieldName: "Oil",
    label: "Dầu âm",
  },
  {
    fieldName: "InventoryMoney",
    label: "Tiền hàng",
  },
  {
    fieldName: "SocialInsurance",
    label: "Bảo hiểm xã hội",
  },
  {
    fieldName: "TradeUnionFee",
    label: "Công đoàn",
  },
  {
    fieldName: "Security",
    label: "Bảo lãnh",
    fieldDefault: "MonthlyAmortization",
  },
  {
    fieldName: "Other",
    label: "Khác",
    isAcceptNegative: true,
    description: "Note",
  },
];
const DriverSalaryDetail = (props) => {
  const { loading } = useSelector(
    (state) => state.driverSalaryStore || state.settingInfoStore,
  );
  const { dataItems } = useSelector((state) => state.settingInfoStore);
  const { driverSalaryDetail } = useSelector(
    (state) => state.driverSalaryStore,
  );
  const { employee } = useSelector((state) => state.employeesReducer);
  const extension =
    useSelector((state) => state.driverSalaryStore.extension)[0] ?? null;
  const { displayColumnInfos, displayColumns } = useSelector(
    (state) => state.setupDialogStore,
  );

  const [renderAlert, setRenderAlert] = useState(false);
  const [isShowSetupModal, setIsShowSetupModal] = useState(false);
  const { month, id } = useParams();
  const dispatch = useDispatch();
  useEffect(() => {
    dispatch(getDriverSalaryDetail(month ?? null, id ?? null));
    dispatch(actionGetEmployeesByID(id ?? null));
    dispatch(getAllSettingInfo());
    dispatch(fetchSetupDialogColumns("SalaryDetail"));
  }, []);

  const createDocDefinition = () => {
    const defaultStyles = {
      PageType: { pageSize: "A3", pageOrientation: "portrait" },
      th: {
        bold: true,
        fillColor: "#EEEEEE",
        color: "black",
        background: "#EEEEEE",
      },
      table: { fontSize: 10 },
      span: { fontSize: 10 },
    };
    let table = createTableDocToPdfCustomer(
      `DriverSalaryTableData`,
      defaultStyles,
    );
    const driverName = composeDriverName(employee);
    const docDefinition = {
      ...defaultStyles.PageType,
      content: [
        renderHeaderReportPrint(dataItems, dataImg),
        { text: "BẢNG LƯƠNG LÁI XE", style: "header" },
        {
          text: `${month ?? ""}`,
          fontSize: 10,
          bold: true,
          alignment: "center",
        },
        {
          text: `Nhân viên : ${driverName}`,
          alignment: "left",
          margin: [0, 15, 5, 10],
        },
        ...table,
        {
          text: `Ngày ${getTimeBill().date} tháng ${getTimeBill().month} năm ${getTimeBill().year}`,
          style: "author",
        },
        { text: "Người lập phiếu", style: "author" },
      ],
      styles: styleExportFile,
    };
    return docDefinition;
  };

  const onClickDownloadPdf = () => {
    const lastName = driverSalaryDetail[0]?.Driver?.LastName ?? "";
    const firstName = driverSalaryDetail[0]?.Driver?.FirstName ?? "";
    const driverName = firstName + " " + lastName;

    const docDefinition = createDocDefinition();
    pdfMake
      .createPdf(docDefinition)
      .download(`Bảng lương tháng ${month ?? ""}_${driverName}.pdf`);
  };

  const onClickPrintPdf = () => {
    const docDefinition = createDocDefinition();
    pdfMake.createPdf(docDefinition).print();
  };

  const exportExel = async () => {
    const lastName = (await driverSalaryDetail?.[0]?.Driver?.LastName) ?? "";
    const firstName = (await driverSalaryDetail?.[0]?.Driver?.FirstName) ?? "";
    const driverName = firstName + " " + lastName;
    dispatch(
      exportExcel({
        data: mapDataSalaryAndAllowanceFee(driverSalaryDetail),
        displayColumnInfos: displayColumns,
        sheetName: `Bảng lương tháng ${month ?? ""}_${driverName}`,
        title: `Bảng lương tháng ${month ?? ""}_${driverName}`,

        companyInfo: dataItems,
      }),
    );
  };
  const renderExportFile = () => {
    return (
      <div>
        <SetupDialog
          isShowModal={isShowSetupModal}
          screenName={"SalaryDetail"}
          handleCloseModal={() => setIsShowSetupModal(!isShowSetupModal)}
        />
        <Row>
          <Col md="3" xs="5">
            <HeaderCardTitleAndZoom title="Bảng lương lái xe" />
          </Col>
          <Col md="9" xs="7">
            <div style={{ float: "right" }}>
              <React.Fragment>
                <CustomBtn
                  icon={"fa fa-file-excel"}
                  name={"Excel"}
                  onHandleClick={() => {
                    exportExel();
                  }}
                />
                <Button className="btn" onClick={() => onClickDownloadPdf()}>
                  <i className="fa fa-file-pdf" style={{ color: "red" }}></i>{" "}
                  Pdf
                </Button>
                <Button className="btn" onClick={() => onClickPrintPdf()}>
                  <i className="fa fa-print"></i> In
                </Button>
                <Button
                  color="secondary"
                  className="btn"
                  onClick={() => setIsShowSetupModal(!isShowSetupModal)}
                >
                  <i className="fa fa-cog" aria-hidden="true"></i> Cài đặt
                </Button>
              </React.Fragment>
            </div>
          </Col>
        </Row>
      </div>
    );
  };

  const renderShowAlert = () => {
    return (
      <React.Fragment>
        {renderAlert ? (
          <CustomAlert type={props.typeMessage} message={props.message} />
        ) : null}
      </React.Fragment>
    );
  };

  const findDataHasIncurredFee = (data) => {
    if (isNull(data) || isEmptyArray(data)) return [];
    const results = data.filter((el) => {
      return el.TyreFee;
    });
    return results;
  };

  const findIncurredFeeByType = (data, type) => {
    let fees = [];
    if (isNull(data) || isEmptyArray(data)) return [];
    if (type === TYPE_INCURRED_FEE[0]) {
      const results = data.filter((el) => {
        return el.TyreFee > 0;
      });
      fees = results;
    } else {
      const results = data.filter((el) => {
        return el.TyreFee < 0;
      });
      fees = results;
    }

    return fees;
  };

  const otherFeeTable = (startIndex, addItems) => {
    let extendFieldValid = [];
    let total = 0;
    if (extension) {
      extendFieldValid = extendField.filter((item) => {
        let value = extension[item.fieldName] || 0;
        if (item.fieldName === "Security" && value === null) {
          if (
            extension?.EmployeeInfo.GuaranteeExpried &&
            extension?.EmployeeInfo.GuaranteeStartDate
          ) {
            const month = month;
            const diffStart = differenceInCalendarMonths(
              new Date(month),
              new Date(extension?.EmployeeInfo.GuaranteeStartDate),
            );
            const diffEnd = differenceInCalendarMonths(
              new Date(extension?.EmployeeInfo.GuaranteeExpried),
              new Date(month),
            );
            const checkDateValid = diffStart >= 0 && diffEnd >= 0;
            value = checkDateValid
              ? extension?.EmployeeInfo.MonthlyAmortization
              : 0;
          }
        }
        if (
          item.fieldName === "TradeUnionFee" &&
          mapValueToFieldReport(
            dataItems,
            "Is_Have_Union_Fee_For_Calculate_Driver_Salary",
          ) === "0"
        )
          return false;
        return value > 0 || (value !== 0 && item.isAcceptNegative);
      });
      total = extendFieldValid.reduce((sum, item) => {
        const value =
          extension[item.fieldName] ||
          extension?.EmployeeInfo[item?.fieldDefault];
        return sum + value;
      }, 0);
    }
    const data = extendFieldValid.map((item) => {
      const value = extension[item.fieldName]
        ? extension[item.fieldName]
        : item.fieldDefault
          ? extension?.EmployeeInfo[item.fieldDefault]
          : 0;
      const name =
        item.label +
        (item?.description ? ` (${extension[item.description]})` : "");
      return {
        ...addItems,
        no: "",
        Content: name,
        TotalMoney: fommatCurrency(value),
      };
    });
    return {
      OtherFee: [
        ...data,
        {
          ...addItems,
          Content: "Tổng giảm trừ",
          no: "",
          TotalMoney: fommatCurrency(total),
        },
      ],
      TotalDeductions: total,
    };
  };

  const mapDataSalaryAndAllowanceFee = (data = driverSalaryDetail || []) => {
    const driverSalaryMode = getModeSettings(
      dataItems,
      GROUP_SETTING_INFOS.Salary_Method_Type.GroupId,
      GROUP_SETTING_INFOS.Salary_Method_Type.Name,
    );
    const calculateDriverSalaryByRoute =
      driverSalaryMode !== CALCULATE_DRIVER_SALARY_METHOD.Normal;
    const dataHasOtherFee = findDataHasIncurredFee(driverSalaryDetail);
    const dataHasAllowanceFee = findIncurredFeeByType(
      dataHasOtherFee,
      TYPE_INCURRED_FEE[0],
    );
    const totalSalaryByRoute = caculatorTotalColumns(
      driverSalaryDetail,
      "OtherFee",
    );
    const totalSalaryByMonth =
      driverSalaryDetail && driverSalaryDetail[0]
        ? (driverSalaryDetail[0]?.Driver?.BasicSalary ?? 0)
        : 0;
    const totalSalaryByMode = calculateDriverSalaryByRoute
      ? totalSalaryByRoute
      : totalSalaryByMonth;
    const daysInMonth = moment(month).daysInMonth();
    const item = extension;

    const EmployeeInfo = item?.EmployeeInfo;
    let Allowance = item?.Allowance;
    const DayOffCount = item?.DayOffCount;
    const DayOff = item?.DayOff;

    const totalOtherFee = Math.round(
      customerFunctions(
        {
          ...item,
          driverSalaryMode,
          calculateDriverSalaryByRoute,
          dataHasOtherFee,
          dataHasAllowanceFee,
          totalSalaryByRoute,
          totalSalaryByMonth,
          totalSalaryByMode,
          daysInMonth,
          item,
          EmployeeInfo,
          DayOffCount,
          DayOff,
          Allowance,
        },
        mapValueToFieldReport(dataItems, "Salary_Formula"),
      ),
    );
    let totalSalary = totalSalaryByMode;
    if (extension) {
      totalSalary = extendField.reduce((sum, item) => {
        let value = extension[item.fieldName];
        if (item.fieldName === "Security" && value !== null) {
          if (
            extension?.EmployeeInfo?.GuaranteeExpried &&
            extension?.EmployeeInfo?.GuaranteeStartDate
          ) {
            const month = month;
            const diffStart = differenceInCalendarMonths(
              new Date(month),
              new Date(extension?.EmployeeInfo.GuaranteeStartDate),
            );
            const diffEnd = differenceInCalendarMonths(
              new Date(extension?.EmployeeInfo.GuaranteeExpried),
              new Date(month),
            );
            const checkDateValid = diffStart >= 0 && diffEnd >= 0;
            value = checkDateValid
              ? extension?.EmployeeInfo.MonthlyAmortization
              : 0;
          }
        }
        value = value > 0 || (item.isAcceptNegative && value < 0) ? value : 0;
        return sum - value;
      }, totalSalary);
      totalSalary += extension?.Allowance || extension?.EmployeeInfo?.Allowance;
    }
    const TripSalary = mapData(data);
    const TotalTripSalary = [];
    if (TripSalary && TripSalary?.length > 0) {
      const total = TripSalary?.reduce(
        (total, item) => total + convertToNumber(item.TotalMoney),
        0,
      );
      TotalTripSalary.push({
        no: "",
        Content: "Tổng lương theo chuyến",
        TotalMoney: fommatCurrency(total),
      });
    }
    const keys = Object.keys(TripSalary?.[0] ?? {}) ?? [];
    const addItems = keys?.reduce((obj, key) => {
      obj[key] = "";
      return obj;
    }, {});
    const salaryMethod = mapValueToFieldReport(
      dataItems,
      "Salary_Method_Type_V2",
    );
    const BasicSalary = [
      {
        ...addItems,
        no: "",
        Content: "Lương cơ bản",
        TotalMoney: fommatCurrency(
          extension?.BasicSalary || extension?.EmployeeInfo?.BasicSalary || 0,
        ),
      },
    ];

    Allowance = [
      {
        ...addItems,
        no: "",
        Content: "Phụ cấp",
        TotalMoney: fommatCurrency(
          extension?.Allowance || extension?.EmployeeInfo?.Allowance || 0,
        ),
      },
    ];
    const TotalMoney = [
      {
        ...addItems,
        no: "",
        Content: "Tổng lương",
        TotalMoney: fommatCurrency(totalOtherFee),
      },
    ];
    const FeeTable = otherFeeTable(
      TripSalary?.length + Allowance?.length,
      addItems,
    );
    const OtherFee = FeeTable?.OtherFee;
    const RealField = {
      ...addItems,
      no: "",
      Content: "Thực lĩnh",
      TotalMoney: fommatCurrency(
        totalOtherFee - (FeeTable?.TotalDeductions ?? 0),
      ),
    };
    let allData = customerFunctions(
      {
        totalSalary,
        TripSalary,
        TotalTripSalary,
        salaryMethod,
        BasicSalary,
        Allowance,
        TotalMoney,
        FeeTable,
        OtherFee,
        RealField,
      },
      `[${salaryMethod}]`,
    )
      .flat()
      .filter((item) => !isNull(item))
      .reduce(
        (total, fee) => {
          if (isNull(fee.no)) {
            total.index++;
            fee.no = total.index;
            total.data.push(fee);
          } else if (fee.no === "") total.data.push(fee);
          return total;
        },
        { index: 0, data: [] },
      );
    return allData.data;
  };

  const mapData = (data) => {
    const driverSalaryMode = getModeSettings(
      dataItems,
      GROUP_SETTING_INFOS.Salary_Method_Type.GroupId,
      GROUP_SETTING_INFOS.Salary_Method_Type.Name,
    );
    const newData = data?.map((item) => {
      const prePlateNo = item?.TractorTrailer?.PrePlateNo ?? "";
      const plateNo = item?.TractorTrailer?.PlateNo ?? "";
      const otherFee = item.OtherFee ? fommatCurrency(item.OtherFee) : 0;
      const Date = formmatDateToDDMMYYYYY(item.DepartureDate);
      const Number = item?.DriverPlanCode ?? "";
      const CarNo = prePlateNo + "-" + plateNo;
      const Content = `${item?.StartingPoint?.Address ?? ""} - ${item?.Destination?.Address ?? ""}`;
      const TotalMoney = otherFee;
      const ContNo = item?.ConsignmentContainers?.map(
        (cont) => cont?.ContSerialNo,
      )?.join(" , ");
      const ContCategory = item?.ConsignmentContainers?.map(
        (cont) => cont?.ContCategory?.Abbr,
      )?.join(" , ");
      return {
        ...item,
        Number,
        Date,
        CarNo,
        Content,
        TotalMoney,
        ContNo,
        ContCategory,
      };
    });

    return newData;
  };
  const renderTableData = () => {
    return (
      <React.Fragment>
        <CustomizeTable
          column={displayColumnInfos}
          bordered
          striped
          responsive
          loading={loading}
          dataSource={extension ? mapDataSalaryAndAllowanceFee() : []}
          id="DriverSalaryTableData"
          pagination={{
            customizable: true,
          }}
        />
      </React.Fragment>
    );
  };

  return (
    <div>
      <OverlayWrapper active={loading}>
        <Row>
          {renderShowAlert()}
          <Col>
            <Card className={styleWithCard()}>
              <CardHeader>{renderExportFile()}</CardHeader>
              <CardBody>{renderTableData()}</CardBody>
            </Card>
          </Col>
        </Row>
      </OverlayWrapper>
    </div>
  );
};

export default memo(DriverSalaryDetail);
