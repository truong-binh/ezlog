import { actionUpdateRevenueNotice } from "actions";
import { Tooltip } from "antd";
import { getMathByFomule } from "commons/utils";
import { SCREEN_NAME } from "const/common";
import { styleWithScrollTable } from "const/styleConstant";
import { mapData } from "Pages/Report/StatisticsReport/Hook/mapData";
import { formatRow } from "Pages/Report/StatisticsReport/Hook/utils";
import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";
import React, { memo } from "react";
import ContentEditable from "react-contenteditable";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import { Button } from "reactstrap";
import CustomizeTable from "views/CustomizeTable/CustomizeTable";

pdfMake.vfs = pdfFonts;
function Table({
  data,
  isLoading,
  handleSearch,
  handleSetSearchValue,
  handleClickItem,
  handleUpdateFeeRate,
}) {
  const dispatch = useDispatch();
  const { displayColumns } = useSelector((state) => state.setupDialogStore);
  const { data: containers } = useSelector(
    (state) => state.containerStore.containersData,
  );
  const { consignmentGoodsType: listConsignmentGoodsType } = useSelector(
    (state) => state.goodsTypeStore,
  );

  const handleSearchValue = (values) => {
    const params = {
      LicencePlate: values.PlateNo,
      ContSerialNo: values.ContSerialNo,
      BillBookingNo: values.BillBookingNo,
      CustomerName: values.CustomerName,
      DepartureDate: values.DepartureDate,
      GoodsName: values.Good,
      RouteName: values.Route,
      ConsignmentGoodType: values.ConsignmentGoodType,
      OverTime: values.OverTimeFee,
      Check: values.Note,
    };
    handleSetSearchValue(params);
  };

  const handleUpdateNote = (value, item) => {
    const payload = {
      Id: item?.Id,
      RevenueNotice: value,
    };
    dispatch(actionUpdateRevenueNotice(payload))
      .then((res) => {
        // handleSearch()
      })
      .catch((err) => {
        toast.error("Cập nhật thất bại");
      });
  };

  const renderActions = (item) => {
    return (
      <div className="d-flex flex-wrap  align-items-center justify-content-center">
        <Tooltip title="Cập nhật định mức">
          <Button
            color="warning"
            onClick={() => handleUpdateFeeRate([item])}
            className="button-action mr-1"
          >
            <i className="fa fa-refresh" aria-hidden="true"></i>
          </Button>
        </Tooltip>
      </div>
    );
  };

  const renderUpdateNote = (value, item) => {
    return (
      <>
        <ContentEditable
          html={value}
          className={`edit-content`}
          onBlur={(e) => handleUpdateNote(e.target.textContent, item)}
        />
      </>
    );
  };

  return (
    <React.Fragment>
      <CustomizeTable
        id={`${SCREEN_NAME.STATISTICS_REPORT.key}TableData`}
        hover
        bordered
        striped
        responsive
        loading={isLoading}
        dataSource={mapData({
          data,
          listConsignmentGoodsType,
          containers,
          renderActions,
          renderUpdateNote,
        })}
        column={displayColumns}
        className={styleWithScrollTable("max-content-carmanage")}
        pageSize={parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE)}
        pagination={{
          customizable: true,
        }}
        formatRow={formatRow(data)}
        deleteBulk={{
          field: "Id",
          onClickCheckbox: handleClickItem,
          isRenderRowDelete: false,
        }}
        filterBy={{
          PlateNo: "input",
          CustomerName: "input",
          ContSerialNo: "input",
          BillBookingNo: "input",
          Route: "input",
          Good: "input",
          DepartureDate: "date",
          ConsignmentGoodType: "input",
          OverTimeFee: "input",
          Note: "input",
          onSearch: handleSearchValue,
        }}
        columnsFixed={2}
        allowSelection
        summaryBy={{
          aggregations: [...getMathByFomule(displayColumns)],
          label: "Tổng",
        }}
      />
    </React.Fragment>
  );
}

export default memo(Table);
