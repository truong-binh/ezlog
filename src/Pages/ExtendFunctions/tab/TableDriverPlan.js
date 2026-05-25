import React, { memo, useCallback, useMemo } from "react";
import { useSelector } from "react-redux";
import { formatNumberToReadableString } from "commons/MathUtils";
import { getRouteNameFromListAddingFee } from "commons/utils";
import {
  EMPTY_PAGING_RESULT_MSG,
  EMPTY_SEARCH_RESULT_MSG,
  SCREEN_NAME,
} from "const/common";
import { styleWithScrollTable } from "const/styleConstant";
import { getIndex } from "Pages/TransportPlanCost/utils";
import CustomizePaginationNew from "views/CustomizePaginationNew";
import CustomizeTable from "views/CustomizeTable/CustomizeTable";

const COLUMN_TABLES = [
  {
    label: "STT",
    index: "stt",
  },
  {
    label: "Mã điều vận",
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
    label: "Loại lô hàng",
    index: "GoodType",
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
    label: "Cước hợp đồng",
    index: "TruckingFeeContract",
    bodyStyle: {
      width: 600,
    },
  },
];

const TableDriverPlan = ({
  isSearch,
  pagination,
  onClickCheckbox,
  setTruckingFeePage,
}) => {
  const { truckingFee, isLoadingFetchList } = useSelector(
    (state) => state.truckingFeeStore,
  );

  const mapData = (truckingFee) => {
    const dataMaped = truckingFee?.data?.map((item, i) => {
      return {
        ...item,
        stt: getIndex(i, truckingFee?.pagination),
        ConsigmentCode: item?.DriverPlanCode ?? "",
        GoodType: item?.Consignment?.GoodType?.Abbr ?? "",
        Customer: item?.Consignment?.Customer?.CustomerName ?? "",
        Route: getRouteNameFromListAddingFee(item?.ListAddingFee ?? []),
        TruckingFee: formatNumberToReadableString(item?.TruckingFee ?? ""),
        TruckingFeeContract: formatNumberToReadableString(
          item?.TruckingFeeContract ?? "",
        ),
      };
    });
    return dataMaped;
  };
  return (
    <>
      {" "}
      <div className="mt-1 mb-1 d-flex justify-content-between ">
        <h5>Thông tin chuyến xe</h5>
        <CustomizePaginationNew
          {...truckingFee?.pagination}
          onChange={(e) => setTruckingFeePage(e)}
        />
      </div>
      <div className="resize-table">
        <CustomizeTable
          //id={`${SCREEN_NAME.TRANSPORT_COST_MANAGEMENT.key}TableData`}
          hover
          bordered
          striped
          responsive
          dataSource={mapData(truckingFee)}
          pageSize={parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE)}
          column={COLUMN_TABLES}
          className={"max-content-carmanage tableCustomScroll"}
          loading={isLoadingFetchList}
          messageOnEmpty={
            isSearch ? EMPTY_SEARCH_RESULT_MSG : EMPTY_PAGING_RESULT_MSG
          }
          pagination={{
            // customizable: truckingFee.length === 0 || loading || this.props.pagination.totalPage === 1 ? true : false,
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
    </>
  );
};

export default memo(TableDriverPlan);
