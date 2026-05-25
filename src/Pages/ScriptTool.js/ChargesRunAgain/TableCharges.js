import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { Button } from "reactstrap";
import { parseFormulasStringToArray } from "commons/utils";
import {
  EMPTY_PAGING_RESULT_MSG,
  EMPTY_SEARCH_RESULT_MSG,
  FIELD_NORM_DISTANCE,
  FIELD_NORM_HEIGHT,
  FIELD_NORM_LENGTH,
  FIELD_NORM_WEIGHT,
  FIELD_NORM_WEIGHT_PER_PACKAGE,
  FIELD_NORM_WIDTH,
  SCREEN_NAME,
} from "const/common";
import { styleWithScrollTable } from "const/styleConstant";
import {
  filterDataArrayEmpty,
  mapDataWithUnitPriceValue,
} from "Pages/TransportCostManagement/utils";
import CustomizeTable from "views/CustomizeTable/CustomizeTable";

const TableCharges = ({
  listPerPage,
  loading,
  isSearch,
  columns,
  pagination,
  columnsRenderSettingDialog,
  onClickRowTable,
  allCustomers,
  setSearchParamsAndSearch,
  phaseId,
}) => {
  const mapData = (listPerPage) => {
    const filterEmptyData = filterDataArrayEmpty(listPerPage);

    const dataRender = mapDataWithUnitPriceValue(
      filterEmptyData,
      columns,
      columnsRenderSettingDialog,
    );
    return dataRender.map((item, i) => {
      const transportFeeInfos = item?.TransportFeeInfos[0] ?? [];
      const PhaseName = transportFeeInfos?.Phase?.PhaseName ?? "";
      const cont1 =
        transportFeeInfos.ListTransportFeeContCategory &&
        transportFeeInfos.ListTransportFeeContCategory.length > 0
          ? transportFeeInfos.ListTransportFeeContCategory[0].Abbr
          : "";
      const cont2 =
        transportFeeInfos.ListTransportFeeContCategory &&
        transportFeeInfos.ListTransportFeeContCategory.length === 2
          ? " ," + transportFeeInfos.ListTransportFeeContCategory[1].Abbr
          : "";
      return {
        ...item,
        STT: i + 1 + pagination.pageSize * (pagination.pageNo - 1),
        Customer: transportFeeInfos?.Customer?.CustomerName ?? "",
        Phase: transportFeeInfos?.Phase?.PhaseName,
        Route:
          (
            <p
              onClick={() => onClickRowTable(item, i)}
              style={{
                color: phaseId?.index === i ? "red" : "black",
                cursor: "pointer",
              }}
            >
              {item?.RouteInfo?.RouteName}
            </p>
          ) ?? "",
        CreatedBy: transportFeeInfos?.CreatedBy ?? "",
        ModifiedBy: transportFeeInfos?.ModifiedBy ?? "",
        Car: transportFeeInfos.TractorTrailerInfo
          ? transportFeeInfos.TractorTrailerInfo.PrePlateNo +
            "-" +
            transportFeeInfos.TractorTrailerInfo.PlateNo
          : "",
        CalculatingCategoryId: transportFeeInfos?.CalculatingCategory?.Name,
        VehicleCategoryId: transportFeeInfos?.VehicleCategory?.VehicleName,
        GoodType: item?.GoodsCategoryInfo?.GoodsCategoryName ?? "",
        UnitContType: cont1 + "" + cont2,
        Distance: transportFeeInfos.Formula
          ? parseFormulasStringToArray(
              transportFeeInfos?.Formula,
              FIELD_NORM_DISTANCE,
            ).join(",")
          : "",
        Length: transportFeeInfos.Formula
          ? parseFormulasStringToArray(
              transportFeeInfos?.Formula,
              FIELD_NORM_LENGTH,
            ).join(",")
          : "",
        WeightPerPackage: transportFeeInfos.Formula
          ? parseFormulasStringToArray(
              transportFeeInfos?.Formula,
              FIELD_NORM_WEIGHT_PER_PACKAGE,
            ).join(",")
          : "",
        Weight: transportFeeInfos.Formula
          ? parseFormulasStringToArray(
              transportFeeInfos?.Formula,
              FIELD_NORM_WEIGHT,
            ).join(",")
          : "",
        Height: transportFeeInfos.Formula
          ? parseFormulasStringToArray(
              transportFeeInfos?.Formula,
              FIELD_NORM_HEIGHT,
            ).join(",")
          : "",
        Width: transportFeeInfos.Formula
          ? parseFormulasStringToArray(
              transportFeeInfos?.Formula,
              FIELD_NORM_WIDTH,
            ).join(",")
          : "",
        MoocType: transportFeeInfos?.SemiTrailerCategory
          ? transportFeeInfos?.SemiTrailerCategory?.SemiTrailerCategoryName
          : "",
        Port: transportFeeInfos.PortDepotInfo
          ? transportFeeInfos?.PortDepotInfo?.PortDepotName
          : "",
        IsLoadStandardOil:
          transportFeeInfos.IsLoad !== null &&
          transportFeeInfos.IsLoad !== undefined
            ? transportFeeInfos.IsLoad === true
              ? "Chở hàng"
              : "Không hàng"
            : null,
        Note:
          transportFeeInfos.Note !== null && transportFeeInfos.Note?.length > 50
            ? transportFeeInfos.Note.slice(0, 50) + " ..."
            : transportFeeInfos.Note,
        PhaseName,
      };
    });
  };

  return (
    <div className="resize-table">
      <CustomizeTable
        id={`${SCREEN_NAME.TRANSPORT_COST_MANAGEMENT.key}TableData`}
        hover
        bordered
        striped
        responsive
        dataSource={mapData(listPerPage)}
        pageSize={parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE)}
        column={columns}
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
        filterBy={{
          Route: "input",
          Customer: { options: allCustomers, isNotMulti: true },
          onSearch: setSearchParamsAndSearch,
        }}
      />
    </div>
  );
};

export default TableCharges;
