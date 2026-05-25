import React, { Component } from "react";
import { Col,Row } from "reactstrap";
import CustomizeTable from "views/CustomizeTable";

import { CAR_REPAIR_TABLE,randomArr2 } from "./const";

class ChartTripNumber extends Component {
  render() {
    return (
      <Row>
        <Col>
          <div className="revenue-as-car-table repair-car-table">
            <CustomizeTable
              hover
              bordered
              striped
              responsive
              dataSource={randomArr2}
              column={CAR_REPAIR_TABLE}
              pagination={{ customizable: true }}
            />
          </div>
        </Col>
      </Row>
    );
  }
}

export default ChartTripNumber;
