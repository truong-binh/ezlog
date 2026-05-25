import React, { useMemo } from "react";
import {
  EMPTY_PAGING_RESULT_MSG,
  EMPTY_SEARCH_RESULT_MSG,
  SCREEN_NAME,
} from "const/common";
import { styleWithScrollTable } from "const/styleConstant";
import { getIndex } from "Pages/TransportPlanCost/utils";
import CustomizeTable from "views/CustomizeTable/CustomizeTable";

const COLUMN_TABLES = [
  {
    label: "STT",
    index: "stt",
  },
  {
    label: "Mã lô",
    index: "ConsigmentCode",
    bodyStyle: {
      width: 700,
    },
  },
  {
    label: "Khách hàng",
    index: "Customer",
    bodyStyle: {
      width: 800,
    },
  },
  {
    label: "Tuyên đường",
    index: "Route",
    bodyStyle: {
      width: 800,
    },
  },
  {
    label: "Cước thực thu",
    index: "TruckingFee",
    bodyStyle: {
      width: 600,
    },
  },
  {
    label: "Dầu",
    index: "Oil",
    bodyStyle: {
      width: 600,
    },
  },
];

const TableDriverPlan = ({
  listPerPage,
  loading,
  isSearch,
  pagination,
  customers,
  onClickCheckbox,
  charges,
  phaseId,
}) => {
  const returnDataTable = () => {
    let result = [];
    result = listPerPage?.data
      ?.filter(function (array_el) {
        return (
          customers.filter(function (anotherOne_el) {
            return anotherOne_el.Id === array_el?.Consignment?.CustomerId;
          }).length !== 0
        );
      })
      ?.filter(function (array_el) {
        return (
          charges.filter(function (anotherOne_el) {
            return array_el?.RouteId === anotherOne_el?.RouteId;
          }).length !== 0
        );
      });

    if (phaseId?.PhaseId) {
      result = result?.filter((item) => item?.RouteId === phaseId?.RouteId);
    }

    return result;
  };

  const mapData = () => {
    const dataMaped = returnDataTable()?.map((item, i) => {
      return {
        ...item,
        stt: getIndex(i, listPerPage?.pagination),
        ConsigmentCode: item?.Consignment?.ConsignmentCode ?? "",
        Customer: item?.Consignment?.Customer?.PreConsignmentCode ?? "",
        Route: item?.Route?.RouteName,
        TruckingFee: item?.TruckingFee ?? "",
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
        loading={loading}
        messageOnEmpty={
          isSearch ? EMPTY_SEARCH_RESULT_MSG : EMPTY_PAGING_RESULT_MSG
        }
        pagination={{
          // customizable: listPerPage.length === 0 || loading || this.props.pagination.totalPage === 1 ? true : false,
          customizable: true,
          total: pagination.totalRecord,
          current: pagination.pageNo,
          // onChange: (e) => this.changePageData(e)
        }}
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

export default TableDriverPlan;
