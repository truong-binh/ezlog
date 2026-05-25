import React, { Component } from "react";
import { Bar } from "react-chartjs-2";
import { Card, CardBody, CardFooter, Col, Progress,Row } from "reactstrap";
import { CustomTooltips } from "@coreui/coreui-plugin-chartjs-custom-tooltips";
import {
  getStyle,
  hexToRgba,
} from "@coreui/coreui-pro/dist/js/coreui-utilities";

import { random } from "./const";

const brandSuccess = getStyle("--success");
const brandInfo = getStyle("--info");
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

const mainChart2 = {
  labels: ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"],
  datasets: [
    {
      label: "Quãng đường tốt",
      backgroundColor: "transparent",
      borderColor: brandSuccess,
      pointHoverBackgroundColor: "#fff",
      borderWidth: 2,
      data: data2,
    },
    {
      label: "Quãng đường trung bình",
      backgroundColor: hexToRgba(brandInfo, 10),
      borderColor: brandInfo,
      pointHoverBackgroundColor: "#fff",
      borderWidth: 2,
      data: data1,
    },
    {
      label: "Quãng đường xấu",
      backgroundColor: "transparent",
      borderColor: brandDanger,
      pointHoverBackgroundColor: "#fff",
      borderWidth: 1,
      borderDash: [8, 5],
      data: data3,
    },
  ],
};

const mainChartOpts2 = {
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
          maxTicksLimit: 5,
          stepSize: Math.ceil(250 / 5),
          max: 250,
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

class ChartDistanceOnTrip extends Component {
  render() {
    return (
      <Card>
        <CardBody className="char-trip-number">
          <Row className="char-trip-number-title-area">
            <div
              color="primary"
              className="float-center char-trip-number-title-div"
            >
              Đồ thị quãng đường / chuyến
            </div>
          </Row>
          <div
            className="chart-wrapper"
            style={{ height: 300 + "px", marginTop: 20 + "px" }}
          >
            <Bar data={mainChart2} options={mainChartOpts2} height={300} />
          </div>
        </CardBody>
        <CardFooter>
          <Row className="text-center">
            <Col sm={12} md className="mb-sm-2 mb-0">
              <div className="text-muted"> {"> 500km"}</div>
              <strong>Tốt</strong>
              <Progress
                className="progress-xs mt-2"
                color="success"
                value="100"
              />
            </Col>
            <Col sm={12} md className="mb-sm-2 mb-0 d-md-down-none">
              <div className="text-muted">{"100km ~ 500km "}</div>
              <strong>Trung bình</strong>
              <Progress className="progress-xs mt-2" color="info" value="100" />
            </Col>
            <Col sm={12} md className="mb-sm-2 mb-0">
              <div className="text-muted"> {"< 100km"} </div>
              <strong>Xấu</strong>
              <Progress
                className="progress-xs mt-2"
                color="danger"
                value="100"
              />
            </Col>
          </Row>
        </CardFooter>
      </Card>
    );
  }
}

export default ChartDistanceOnTrip;
