import React from "react";
import Tag from "views/Tag";

import "./styles.scss";
const TableList = () => {
  return (
    <div className="table-as-list">
      <div className="t-head">
        <div className="t-row">
          <div className="t-cell table-row-title">Xe </div>
          {/* <div className="t-cell table-row-content"> Cảnh báo</div> */}
        </div>
      </div>
      <div className="t-body" style={{ height: "130px", overflow: "auto" }}>
        <div className="t-row">
          <div className="t-cell table-row-title">Lái xe</div>
          <div className="t-cell table-row-content">
            <Tag text={"An toàn"} />
          </div>
        </div>
        <div className="t-row">
          <div className="t-cell table-row-title">Số xe</div>
          <div className="t-cell table-row-content">
            <Tag text={"Đăng kiểm"} color={"danger"} />
          </div>
        </div>
        <div className="t-row">
          <div className="t-cell table-row-title">Lái xe</div>
          <div className="t-cell table-row-content">
            <Tag text={"Đăng kiểm"} color={"danger"} />
            <Tag text={"Bảo dưỡng"} color={"warning"} />
          </div>
        </div>
        <div className="t-row">
          <div className="t-cell table-row-title">Lái xe</div>
          <div className="t-cell table-row-content">
            <Tag text={"Đổi bằng"} color={"danger"} />
          </div>
        </div>
        <div className="t-row">
          <div className="t-cell table-row-title">Lái xe</div>
          <div className="t-cell table-row-content">
            <Tag text={"Đổi bằng"} color={"warning"} />
          </div>
        </div>
        <div className="t-row">
          <div className="t-cell table-row-title">Số xe</div>
          <div className="t-cell table-row-content">
            {" "}
            <Tag text={"Đăng kiểm"} color={"warning"} />
            <Tag text={"Bảo dưỡng"} color={"danger"} />
          </div>
        </div>
        <div className="t-row">
          <div className="t-cell table-row-title">Số xe</div>
          <div className="t-cell table-row-content">
            {" "}
            <Tag text={"Đăng kiểm"} color={"danger"} />
            <Tag text={"Bảo dưỡng"} color={"danger"} />
          </div>
        </div>
        <div className="t-row">
          <div className="t-cell table-row-title">Lái xe</div>
          <div className="t-cell table-row-content">
            {" "}
            <Tag text={"Đăng kiểm"} color={"warning"} />
            <Tag text={"Bảo dưỡng"} color={"danger"} />
          </div>
        </div>
        <div className="t-row">
          <div className="t-cell table-row-title">Số xe</div>
          <div className="t-cell table-row-content">
            {" "}
            <Tag text={"Đăng kiểm"} color={"danger"} />
            <Tag text={"Bảo dưỡng"} color={"warning"} />
          </div>
        </div>
        <div className="t-row">
          <div className="t-cell table-row-title">Số xe</div>
          <div className="t-cell table-row-content">
            {" "}
            <Tag text={"Đăng kiểm"} color={"warning"} />
            <Tag text={"Bảo dưỡng"} color={"warning"} />
          </div>
        </div>
        <div className="t-row">
          <div className="t-cell table-row-title">Số xe</div>
          <div className="t-cell table-row-content">
            {" "}
            <Tag text={"Đăng kiểm"} color={"warning"} />
            <Tag text={"Bảo dưỡng"} color={"danger"} />
          </div>
        </div>
        <div className="t-row">
          <div className="t-cell table-row-title">Lái xe</div>
          <div className="t-cell table-row-content">
            {" "}
            <Tag text={"Đăng kiểm"} color={"danger"} />
            <Tag text={"Bảo dưỡng"} color={"danger"} />
          </div>
        </div>
        <div className="t-row">
          <div className="t-cell table-row-title">Lái xe</div>
          <div className="t-cell table-row-content">
            {" "}
            <Tag text={"Đăng kiểm"} color={"warning"} />
            <Tag text={"Bảo dưỡng"} color={"warning"} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default TableList;
