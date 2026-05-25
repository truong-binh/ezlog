import React, { Component } from "react";
import { Card, CardBody, Col,Row } from "reactstrap";

class CarRepairInfoSection extends Component {
  render() {
    return (
      <Row>
        <Col xs="12" sm="6" lg="6">
          <Card className="text-white bg-primary">
            <CardBody className="pb-0">
              <div className="general-card">
                <div className="card-title">Tổng hóa đơn</div>
                <div className="text-value card-value">200</div>
              </div>
            </CardBody>
          </Card>
        </Col>

        <Col xs="12" sm="6" lg="6">
          <Card className="text-white bg-danger">
            <CardBody className="pb-0">
              <div className="general-card">
                <div className="card-title">Thời gian sửa</div>
                <div className="text-value card-value">12 ngày</div>
              </div>
            </CardBody>
          </Card>
        </Col>
      </Row>
    );
  }
}

export default CarRepairInfoSection;
