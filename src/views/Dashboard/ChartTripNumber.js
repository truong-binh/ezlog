import React, { Component } from "react";
import { Bar } from "react-chartjs-2";
import { Card, CardBody, CardFooter, Col,Row } from "reactstrap";
import { CustomTooltips } from "@coreui/coreui-plugin-chartjs-custom-tooltips";
import {
  getStyle,
  hexToRgba,
} from "@coreui/coreui-pro/dist/js/coreui-utilities";

import { random } from "./const";

const brandInfo = getStyle("--info");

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

const mainChart = {
  labels: ["LG", "Cái Lân", "Samsung", "TTS", "Others"],
  datasets: [
    {
      label: "",
      backgroundColor: hexToRgba(brandInfo, 10),
      borderColor: brandInfo,
      pointHoverBackgroundColor: "#fff",
      borderWidth: 2,
      data: data1,
    },
  ],
};

const mainChartOpts = {
  tooltips: {
    enabled: false,
    custom: CustomTooltips,
    intersect: true,
    mode: "index",
    position: "nearest",
    callbacks: {
      labelColor: function (tooltipItem, chart) {
        return {
          backgroundColor:
            chart.data.datasets[tooltipItem.datasetIndex].borderColor,
        };
      },
    },
  },
  maintainAspectRatio: false,
  legend: {
    display: false,
  },
  scales: {
    xAxes: [
      {
        gridLines: {
          drawOnChartArea: false,
        },
      },
    ],
    yAxes: [
      {
        ticks: {
          beginAtZero: true,
          maxTicksLimit: 10,
          stepSize: 50,
          max: 300,
        },
      },
    ],
  },
  elements: {
    point: {
      radius: 0,
      hitRadius: 10,
      hoverRadius: 4,
      hoverBorderWidth: 3,
    },
  },
};

class ChartTripNumber extends Component {
  render() {
    return (
      <Card>
        <CardBody className="char-trip-number" style={{ height: "415px" }}>
          <Row className="char-trip-number-title-area">
            <div
              color="primary"
              className="float-center char-trip-number-title-div"
            >
              Số chuyến
            </div>
          </Row>
          <div
            className="chart-wrapper"
            style={{ height: 300 + "px", marginTop: 20 + "px" }}
          >
            <Bar data={mainChart} options={mainChartOpts} height={300} />
          </div>
        </CardBody>
        <CardFooter style={{ height: "85px" }}>
          <Row className="text-center">
            <Col className="char-trip-number-footer-info">
              <Row>Tỉ lệ thời gian chạy xe: 35%</Row>
              <Row>Điểm hài lòng của khách hàng: 3.5</Row>
            </Col>
          </Row>
        </CardFooter>
      </Card>
    );
  }
}

export default ChartTripNumber;
