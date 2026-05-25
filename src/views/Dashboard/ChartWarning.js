import React, { Component } from "react";
import { Pie } from "react-chartjs-2";
import { Card, CardBody, Row } from "reactstrap";
import { getStyle } from "@coreui/coreui-pro/dist/js/coreui-utilities";

import { random } from "./const";

const brandWarning = getStyle("--warning");
const brandDanger = getStyle("--danger");

var elements = 27;
var data1 = [];
var data2 = [];
var data3 = [];
var data4 = [];
var data5 = [];

for (var i = 0; i <= elements; i++) {
  data1.push(random(50, 200));
  data2.push(random(80, 100));
  data3.push(65);
  data4.push(random(1, 99) * 20000);
  data5.push(random(1, 99) * 30000);
}

const pieChart = {
  datasets: [
    {
      data: [10, 20, 30],
      label: "Tồn kho",
      backgroundColor: [brandDanger, brandWarning, "wheat"],
      // borderColor: brandDanger,
      // pointHoverBackgroundColor: ["Red", "Yellow", "Blue"],
      borderWidth: 2,
    },
  ],
  labels: ["Khẩn", "Trung bình ", "Thấp"],
};

class ChartWarning extends Component {
  render() {
    return (
      <Card>
        <CardBody className="char-trip-number">
          <Row className="char-trip-number-title-area">
            <div className="char-trip-number-title-div">Đồ thị cảnh báo</div>
          </Row>
          <div
            className="chart-wrapper"
            style={{
              height: 367 + "px",
              marginTop: 20 + "px",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <Pie
              data={pieChart}
              options={{
                fullWidth: true,
                legend: {
                  position: "right",
                  labels: {
                    boxWidth: 30,
                  },
                },
              }}
            />
          </div>
        </CardBody>
      </Card>
    );
  }
}

export default ChartWarning;
