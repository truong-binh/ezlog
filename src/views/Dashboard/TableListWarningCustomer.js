import React from "react";
import Tag from "views/Tag";

import "./styles.scss";
const TableList = () => {
  return (
    <div className="table-as-list">
      <div className="t-head">
        <div className="t-row">
          <div className="t-cell table-row-title">Khách hàng</div>
          {/* <div className="t-cell table-row-content"> Cảnh báo</div> */}
        </div>
      </div>
      <div className="t-body" style={{ height: "130px", overflow: "auto" }}>
        <div className="t-row">
          <div className="t-cell table-row-title">LG</div>
          <div className="t-cell table-row-content">
            <Tag text={"Hóa đơn"} color="warning" />
          </div>
        </div>
        <div className="t-row">
          <div className="t-cell table-row-title">Samsung</div>
          <div className="t-cell table-row-content">
            <Tag text={"Hóa đơn"} color={"danger"} />
          </div>
        </div>

        <div className="t-row">
          <div className="t-cell table-row-title">CMC</div>
          <div className="t-cell table-row-content">
            <Tag text={"Đổi dịch vụ"} color={"danger"} />
          </div>
        </div>
        <div className="t-row">
          <div className="t-cell table-row-title">Sony</div>
          <div className="t-cell table-row-content">
            {" "}
            <Tag text={"Hóa đơn"} color={"warning"} />
            <Tag text={"Đặt cọc"} color={"danger"} />
          </div>
        </div>
        <div className="t-row">
          <div className="t-cell table-row-title">Tekexpert</div>
          <div className="t-cell table-row-content">
            <Tag text={"Đổi dịch vụ"} color={"warning"} />
          </div>
        </div>
        <div className="t-row">
          <div className="t-cell table-row-title">Vin</div>
          <div className="t-cell table-row-content">
            <Tag text={"Hóa đơn"} color={"danger"} />
            <Tag text={"Đặt cọc"} color={"warning"} />
          </div>
        </div>

        <div className="t-row">
          <div className="t-cell table-row-title">VWC</div>
          <div className="t-cell table-row-content">
            {" "}
            <Tag text={"Hóa đơn"} color={"danger"} />
            <Tag text={"Đặt cọc"} color={"danger"} />
          </div>
        </div>
        <div className="t-row">
          <div className="t-cell table-row-title">Nissan</div>
          <div className="t-cell table-row-content">
            {" "}
            <Tag text={"Hóa đơn"} color={"warning"} />
            <Tag text={"Đặt cọc"} color={"danger"} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default TableList;
