import React, { Component } from "react";
import CustomizeTable from "views/CustomizeTable";

import { CAR_INFOMATION_TABLE, MOCK_DATA } from "./const";

class RevenueAsCarTable extends Component {
  render() {
    return (
      <div className="revenue-as-car-table">
        <CustomizeTable
          hover
          bordered
          // striped
          responsive
          dataSource={MOCK_DATA(50)}
          column={CAR_INFOMATION_TABLE}
          pagination={{ customizable: true }}
          allowSelection
        />
      </div>
    );
  }
}

export default RevenueAsCarTable;
