import { getMathByFomule } from "commons/utils";
import { SCREEN_NAME } from "const/common";
import { styleWithScrollTable } from "const/styleConstant";
import React, { memo } from "react";
import { useDispatch, useSelector } from "react-redux";
import CustomizeTable from "views/CustomizeTable/CustomizeTable";
import { mapData } from "../Hook/mapData";
import { Button } from "reactstrap";
import DeletePopConfirm from "views/DeletePopConfirm/DeletePopConfirm";
import { Tooltip } from "antd";
import { toast } from "react-toastify";
import { actionDeleteContractFeeRateInfoById } from "actions/normmanagementAction";

function Table({
  data,
  isLoading,
  handleOpenModal,
  handleSetSearchValue,
  handleSearch,
}) {
  const dispatch = useDispatch();
  const { displayColumns } = useSelector((state) => state.setupDialogStore);

  const handleSearchValue = (values) => {
    const params = {
      RouteName: values.Route,
      PhaseName: values.TransportFeePhase,
    };
    handleSetSearchValue(params);
  };

  const handleDeleteById = (Id) => {
    dispatch(actionDeleteContractFeeRateInfoById(Id))
      .then((res) => {
        handleSearch();
        const message = "Xóa dữ liệu thành công";
        toast.info(message);
      })
      .catch((err) => {
        console.log(err);
        const message = "Xóa dữ liệu thất bại";
        toast.error(message);
      });
  };

  const renderActions = (item) => {
    return (
      <>
        <div className="d-flex flex-wrap  align-items-center justify-content-center">
          <Tooltip placement="leftTop" title="Cập nhật">
            <Button
              color="warning"
              onClick={() => {
                handleOpenModal(item);
              }}
              className="button-action mr-1 "
            >
              <i className="fa fa-edit" aria-hidden="true"></i>
            </Button>
          </Tooltip>
          <Tooltip title="Xóa">
            <DeletePopConfirm
              onOk={() => handleDeleteById(item.Id)}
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
      </>
    );
  };

  return (
    <React.Fragment>
      <CustomizeTable
        id={`${SCREEN_NAME.NORM_MANAGEMENT.key}TableData`}
        hover
        bordered
        striped
        responsive
        loading={isLoading}
        dataSource={mapData({ data, renderActions })}
        column={displayColumns}
        className={styleWithScrollTable("max-content-carmanage")}
        pageSize={parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE)}
        pagination={{
          customizable: true,
        }}
        filterBy={{
          Route: "input",
          TransportFeePhase: "input",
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
