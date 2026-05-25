import React from "react";
import { Col, Row } from "reactstrap";

import "./style.css";
// import Body from "./Body";
class Header extends React.Component {
  render() {
    return (
      <div>
        <Row>
          <Col>
            <img
              src="https://dinhvibachkhoa.vn/Images/photo/FileUpload/Logo-dinh-vi-bach-khoa.png"
              width="auto"
              height="70px"
              alt=""
            />
          </Col>
          <Col>
            <h3>CÔNG TY CP THIẾT BỊ ĐIỆN - ĐIỆN TỬ BÁCH KHOA</h3>
            <h5>Mã số thuế (Tax code):0200784873 </h5>
            <h5>
              Địa chỉ (Add):Số 561 Nguyễn Bỉnh Khiêm , Phường Đằng Hải, Quận Hải
              An, Thành phố Hải Phòng, Việt Nam{" "}
            </h5>
            <h5>Số điện thoại:02253653096 </h5>
            <h5>Số tài khoản:38156469 - NH TMCP Á Châu- Hải Phòng </h5>
          </Col>
        </Row>
        <hr />
      </div>
    );
  }
}

export default Header;
