import React, { Component } from "react";
import { Bar } from "react-chartjs-2";
import {
  Card,
  CardBody,
  CardFooter,
  Col,
  Dropdown,
  DropdownItem,
  DropdownMenu,
  DropdownToggle,
  Row,
} from "reactstrap";
import { CustomTooltips } from "@coreui/coreui-plugin-chartjs-custom-tooltips";
import {
  getStyle,
  hexToRgba,
} from "@coreui/coreui-pro/dist/js/coreui-utilities";

import { random,TIME_SETUP_LABEL } from "./const";

const brandInfo = getStyle("--info");

var elements = 30;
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

const weekLabels = [
  "26/04",
  "27/04",
  "28/04",
  "29/04",
  "30/04",
  "01/05",
  "02/05",
];
const monthLabels = [
  "03/04",
  "04/04",
  "05/04",
  "06/04",
  "07/04",
  "08/04",
  "09/04",
  "10/04",
  "11/04",
  "12/04",
  "13/04",
  "14/04",
  "15/04",
  "16/04",
  "17/04",
  "18/04",
  "19/04",
  "20/04",
  "21/04",
  "22/04",
  "23/04",
  "24/04",
  "25/04",
  "26/04",
  "27/04",
  "28/04",
  "30/04",
  "01/05",
  "02/05",
];

const mainChart = {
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

class ChartContainerNumber extends Component {
  constructor(props) {
    super(props);
    this.state = { timeSetup: TIME_SETUP_LABEL[0].key };
  }

  handleChangeTimeSetup = (timeSetupType) => {
    this.setState({ timeSetup: timeSetupType });
  };

  render() {
    const { timeSetup } = this.state;
    return (
      <Card>
        <CardBody className="container-chart-card">
          <Row className="container-chart-card-title-area">
            <div></div>
            <div
              color="primary"
              className="float-center container-chart-card-title-div"
            >
              Đồ thị số container vận chuyển
            </div>
            <div>
              <Dropdown
                id="card5"
                isOpen={this.state.card5}
                toggle={() => {
                  this.setState({ card5: !this.state.card5 });
                }}
              >
                <DropdownToggle caret className="p-0">
                  <i className="icon-settings"></i>
                  <span className="card-header-action">
                    Thiết lập thời gian:{" "}
                    {timeSetup === TIME_SETUP_LABEL[0].key ? "tuần" : "tháng"}
                  </span>
                </DropdownToggle>
                <DropdownMenu right>
                  <DropdownItem
                    onClick={() =>
                      this.handleChangeTimeSetup(TIME_SETUP_LABEL[0].key)
                    }
                  >
                    Thiết lập theo tuần
                  </DropdownItem>
                  <DropdownItem
                    onClick={() =>
                      this.handleChangeTimeSetup(TIME_SETUP_LABEL[1].key)
                    }
                  >
                    Thiết lập theo tháng
                  </DropdownItem>
                </DropdownMenu>
              </Dropdown>
            </div>
          </Row>
          <div
            className="chart-wrapper"
            style={{ height: 300 + "px", marginTop: 20 + "px" }}
          >
            <Bar
              data={{
                ...mainChart,
                labels:
                  timeSetup === TIME_SETUP_LABEL[0].key
                    ? weekLabels
                    : monthLabels,
              }}
              options={mainChartOpts}
              height={300}
            />
          </div>
        </CardBody>
        <CardFooter style={{ height: "85px" }}>
          <Row className="text-center">
            <Col className="mb-sm-2 mb-0 char-trip-number-footer-info">
              <Row>Tổng số container hôm nay: 65</Row>
              <Row>Số container vận chuyển trung bình: 48.5</Row>
            </Col>
          </Row>
        </CardFooter>
      </Card>
    );
  }
}

export default ChartContainerNumber;
