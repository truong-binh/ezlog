import React, { Component } from 'react';
import { Col, Container, Row } from 'reactstrap';


class ChangePasswordSuccess extends Component {
  
  render() {
    return (
      <div className="app flex-row align-items-center">
        <Container>
          <Row className="justify-content-center">
            <Col md="6">
              <div className="clearfix">
                <h1 className="float-left display-3 mr-4">Thông báo</h1>
                <h4 className="float-left pt-3">Bạn đã cập nhật mật khẩu thành công</h4>
                <p className="text-muted float-left">
                  <a href="!#" onClick={event => {
                    event.preventDefault();
                    localStorage.clear();
                    window.location.href = "/login";
                  }}>Đăng nhập lại</a> với mật khẩu mới để kiểm tra.
                </p>
              </div>
            </Col>
          </Row>
        </Container>
      </div>
    );
  }
}

export default ChangePasswordSuccess;
