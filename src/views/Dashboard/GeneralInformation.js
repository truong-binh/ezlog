import React, { PureComponent } from "react";
import { Card, CardBody,Col, Row } from "reactstrap";

class GeneralInformation extends PureComponent {
  render() {
    return (
      <Row>
        <Col xs="12" sm="6" lg="3">
          <Card className="text-white bg-info">
            <CardBody className="pb-0">
              <div className="general-card">
                <div className="card-title">Tổng số chuyến xe</div>
                <div className="text-value card-value">200</div>
              </div>
            </CardBody>
          </Card>
        </Col>

        <Col xs="12" sm="6" lg="3">
          <Card className="text-white bg-primary">
            <CardBody className="pb-0">
              <div className="general-card">
                <div className="card-title">Trung bình số chuyến</div>
                <div className="text-value card-value">9.823</div>
              </div>
            </CardBody>
          </Card>
        </Col>

        <Col xs="12" sm="6" lg="3">
          <Card className="text-white bg-warning">
            <CardBody className="pb-0">
              <div className="general-card">
                <div className="card-title">Tỉ lệ xe trống</div>
                <div className="text-value card-value">15%</div>
              </div>
            </CardBody>
          </Card>
        </Col>

        <Col xs="12" sm="6" lg="3">
          <Card className="text-white bg-danger">
            <CardBody className="pb-0">
              <div className="general-card">
                <div className="card-title">Trung bình km/chuyến</div>
                <div className="text-value card-value">40</div>
              </div>
            </CardBody>
          </Card>
        </Col>
      </Row>
    );
  }
}

export default GeneralInformation;
