import React, { Component } from "react";
import { Bar } from "react-chartjs-2";
import { Card, CardBody, CardFooter, Col, Progress,Row } from "reactstrap";
import { CustomTooltips } from "@coreui/coreui-plugin-chartjs-custom-tooltips";
import {
  getStyle,
  hexToRgba,
} from "@coreui/coreui-pro/dist/js/coreui-utilities";

import { random } from "./const";
const brandInfo = getStyle("--info");
const brandDanger = getStyle("--danger");

var elements = 40;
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
const mainChart3 = {
  labels: [
    "Lốp",
    "Phanh",
    "Lọc dầu",
    "Đầu bạc",
    "Động cơ",
    "Phuộc trước",
    "Máy phát điện",
    "Phuộc sau",
    "Lốc lạnh",
    "Mâm ép",
    "Bố thắng trước",
    "Bố thắng sau",
    "Cao su chân máy",
    "Đuôi cá",
    "Sét gạt mưa",
    "Lọc gió động cơ ",
    "Lọc gió",
    "Lọc nhiên liệu",
    "Láp ngang cầu sau",
    "Láp dọc đồng bộ",
    "Cao su chân máy trước",
    "Búp sen thắng sau",
    "Phụ tùng loại A",
    "Phụ tùng loại B",
    "Phụ tùng loại C",
    "Phụ tùng loại D",
    "Phụ tùng loại E",
    "Phụ tùng loại F",
    "Phụ tùng loại 1",
    "Phụ tùng loại 2",
    "Phụ tùng loại 3",
    "Phụ tùng loại A1",
    "Phụ tùng loại A2",
    "Phụ tùng loại A3",
    "Phụ tùng loại A4",
    "Phụ tùng loại A5",
    "Phụ tùng loại B1",
    "Phụ tùng loại B2",
    "Phụ tùng loại B3",
    "Phụ tùng loại XZ",
  ],
  datasets: [
    {
      label: "Tồn kho",
      backgroundColor: "transparent",
      borderColor: brandDanger,
      pointHoverBackgroundColor: "#fff",
      borderWidth: 2,
      data: data4,
    },
    {
      label: "Tiền sửa",
      backgroundColor: hexToRgba(brandInfo, 10),
      borderColor: brandInfo,
      pointHoverBackgroundColor: "#fff",
      borderWidth: 2,
      data: data5,
    },
  ],
};

const mainChartOpts3 = {
  tooltips: {
    enabled: true,
    // custom: CustomTooltips,
    // intersect: true,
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
          stepSize: Math.ceil(3000000 / 6),
          max: 3000000,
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

class ChartCarRepair extends Component {
  render() {
    return (
      <Card>
        <CardBody className="char-trip-number">
          <Row className="char-trip-number-title-area">
            <div className="char-trip-number-title-div">
              Đồ thị thông tin sửa xe
            </div>
          </Row>
          <div style={{overflowX: "auto"}}>
            <div
              className="chart-wrapper"
              style={{
                height: 300 + "px",
                marginTop: 20 + "px",
                width: "1000px",
              }}
            >
              <Bar data={mainChart3} options={mainChartOpts3} height={300} />
            </div>
          </div>
        </CardBody>
        <CardFooter style={{ height: "85px" }}>
          <Row className="text-center">
            <Col sm={12} md className="mb-sm-2 mb-0">
              <div className="text-muted">------</div>
              <strong>Tồn kho</strong>
              <Progress
                className="progress-xs mt-2"
                color="danger"
                value="100"
              />
            </Col>
            <Col sm={12} md className="mb-sm-2 mb-0 d-md-down-none">
              <div className="text-muted">------</div>
              <strong>Tiền sửa</strong>
              <Progress className="progress-xs mt-2" color="info" value="100" />
            </Col>
          </Row>
        </CardFooter>
      </Card>
    );
  }
}

export default ChartCarRepair;
