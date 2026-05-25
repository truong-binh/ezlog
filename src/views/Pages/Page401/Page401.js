import React, { Component } from 'react';
import { Col, Container, Row } from 'reactstrap';
import { parseUrlParams } from "commons/utils";


class Page401 extends Component {
  
  render() {
    const params = parseUrlParams(this.props.location.search);
    const backUrl = params['backUrl'];
    // console.log('backUrl =', params, backUrl, this.props);
    return (
      <div className="app flex-row align-items-center">
        <Container>
          <Row className="justify-content-center">
            <Col md="6">
              <div className="clearfix">
                <h1 className="float-left display-3 mr-4">401</h1>
                <h4 className="pt-3">Oops! Bạn không đủ quyền thực hiện yêu cầu này</h4>
                <p className="text-muted float-left">Hãy liên hệ quản trị viên để thêm quyền cho chức năng này.</p>
                <p className="text-muted float-left">
                  <a href={decodeURIComponent(backUrl)}>Quay lại trang</a> hoặc di chuyển đến <a href="/">trang chủ</a> 
                   hoặc đăng nhập bằng <a href="!#" onClick={event => {
                    event.preventDefault();
                    localStorage.clear();
                    window.location.href = "/login";
                  }}>người dùng</a> khác.
                </p>
              </div>
            </Col>
          </Row>
        </Container>
      </div>
    );
  }
}

export default Page401;
