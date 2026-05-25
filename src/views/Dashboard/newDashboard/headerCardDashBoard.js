import React from 'react';
import { Link } from 'react-router-dom';
import { Col, Row } from 'reactstrap';

export default function HeaderCardDashBoard({ item, Permissions }) {
  return (
    <Col className="card__newDashboard">
      <div className="d-flex justify-content-between">
        <h6 className="font-weight-bold">{item.name}</h6>
        <Link className="link" to={Permissions.includes(item.disable) ? item.linkTo : '#'}>
          <i className="fa fa-arrows-alt text-dark" aria-hidden="true"></i>
        </Link>
      </div>
      <Row className="container-chart-card">
        <Col className="d-flex flex-column justify-content-between des-card">
          <div className="mt-3 mb-3">
            <span className="font-weight-bold number-card">{item.Total}</span>
            <span className="text-muted ml-2">{item.unit}</span>
          </div>
          <div>
            {item.percen > 0 ? (
              <span style={{ color: '#6dd5a0' }} className="mr-2 mt-2">
                <i className="fa fa-arrow-up mr-2" aria-hidden="true"></i>
                {item.percenFormat}%
              </span>
            ) : (
              <span style={{ color: 'red' }} className="mr-2 mt-2">
                <i className="fa fa-arrow-down mr-2" aria-hidden="true"></i>
                {item.percenFormat}%
              </span>
            )}
            So với {item.time} trước
          </div>
        </Col>
        <Col className="d-flex aline align-items-end justify-content-center ">
          <div className="chart-card chart-1"></div>
          <div className="chart-card chart-2"></div>
          <div className="chart-card chart-3"></div>
          <div className="chart-card chart-4"></div>
          <div className="chart-card chart-6"></div>
          <div className="chart-card chart-2"></div>
          <div className="chart-card chart-5"></div>
        </Col>
      </Row>
    </Col>
  );
}
