import React from "react";
import { Button } from "reactstrap";
import { composePlateNo, generateStyleTruckingStatus } from "commons/utils";
import { EMPTY_PAGING_RESULT_MSG, EMPTY_SEARCH_RESULT_MSG } from "const/common";
import { styleWithScrollTable } from "const/styleConstant";
import moment from "moment";
import CustomizeTable from "views/CustomizeTable/CustomizeTable";

const COLUMN_TABLES = [
  {
    label: "STT",
    index: "stt",
  },
  {
    label: "Mã điều vận",
    index: "DriverPlanCode",
    bodyStyle: {
      width: 700,
    },
  },
  {
    label: "Số cont",
    index: "ContSerialNo1",
    bodyStyle: {
      width: 700,
    },
  },
  {
    label: "Số xe",
    index: "Vehicle",
    bodyStyle: {
      width: 700,
    },
  },
  {
    label: "Điểm lấy Hàng/ Vỏ",
    index: "StartingPointTxt",
    bodyStyle: {
      width: 800,
    },
  },
  {
    label: "Điểm Trả/Đóng hàng",
    index: "DestinationTxt",
    bodyStyle: {
      width: 800,
    },
  },
  {
    label: "Điểm hạ Vỏ/Hàng",
    index: "ContainterReturnYard",
    bodyStyle: {
      width: 800,
    },
  },
  {
    label: "Ngày giờ đi",
    index: "DepartureDate",
    bodyStyle: {
      width: 600,
    },
  },
  {
    label: "Trạng thái chuyến",
    index: "TruckingStatus",
    bodyStyle: {
      width: 600,
    },
  },
  {
    label: "Ghi chú",
    index: "Note",
    bodyStyle: {
      width: 800,
    },
  },
];

const CANCLE_TRUCKING_PLAN_ID = 35;

const CancleDailyTransportPlanTable = ({
  data,
  isSearch,
  onClickCheckbox,
  status,
  conts,
}) => {
  const getAddressTxt = (item, field, index = 0) => {
    const Routes = item.Routes;
    if (!Routes || Routes.length === 0 || index < 0 || index >= Routes.length)
      return "";
    const indexRoute = Routes[index];
    const indexRouteField = indexRoute[field];
    if (!indexRouteField) return "";
    return indexRouteField.Address;
  };

  const mapData = () => {
    const mapOpjectContsWithKeyTruckingPlanId = conts?.reduce(
      (a, v) => ({ ...a, [v.TruckingPlanId]: v }),
      {},
    );
    const dataMaped = data
      ?.filter((plan) => plan.TrunckingStatusId !== CANCLE_TRUCKING_PLAN_ID)
      .map((item, i) => {
        const statusName = status.find(
          (s) => s.Id === item?.TrunckingStatusId,
        ).StatusName;
        return {
          ...item,
          stt: i + 1,
          DriverPlanCode: item?.DriverPlanCode ?? "",
          StartingPointTxt: getAddressTxt(item, "StartingPoint"),
          DestinationTxt: getAddressTxt(item, "Destination"),
          ContainterReturnYard: getAddressTxt(
            item,
            "Destination",
            item.Routes.length - 1,
          ),
          DepartureDate: moment(item?.DepartureDate).format(
            "DD/MM/YYYY HH:mm:ss",
          ),
          Vehicle: composePlateNo(item?.TractorTrailer),
          ContSerialNo1:
            mapOpjectContsWithKeyTruckingPlanId[item.Id]?.ContSerialNo,
          Note: item?.TruckingNote ?? "",
          TruckingStatus: item.TrunckingStatusId ? (
            <Button
              className="btn"
              style={generateStyleTruckingStatus(item?.TrunckingStatusId)}
            >
              {statusName}
            </Button>
          ) : (
            ""
          ),
        };
      });
    return dataMaped;
  };

  return (
    <div className="resize-table">
      <CustomizeTable
        //id={`${SCREEN_NAME.TRANSPORT_COST_MANAGEMENT.key}TableData`}
        hover
        bordered
        striped
        responsive
        dataSource={mapData()}
        pageSize={parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE)}
        column={COLUMN_TABLES}
        className={styleWithScrollTable("max-content-carmanage")}
        messageOnEmpty={
          isSearch ? EMPTY_SEARCH_RESULT_MSG : EMPTY_PAGING_RESULT_MSG
        }
        allowSelection
        columnsFixed={2}
        deleteBulk={{
          field: "Id",
          onClickCheckbox: onClickCheckbox,
          isRenderRowDelete: false,
        }}
      />
    </div>
  );
};

export default CancleDailyTransportPlanTable;
