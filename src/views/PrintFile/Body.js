import React from "react";

import "./style.css";
class Body extends React.Component {
  render() {
    return (
      <div className="body-print">
        <div className="row">
          <div className="col-md-6 text-center">
            <h4>BÁO CÁO SỬ DỤNG NHIÊN LIỆU</h4>
            <p>Ngày (date) 01 tháng (month) 01 năm (year) 2020</p>
          </div>
          {/* <div className="col-md-6">
            <p>Mẫu số (form): 01GTKT001</p>
            <p>Ký hiệu :AA/198</p>
            <p>Số: 0005236</p>
    </div>*/}
        </div>

        <div className="table-responsive">
          <table className="table table-bordered">
            <thead>
              <tr>
                <th>STT</th>
                <th>Biển số xe</th>
                <th>Dầu dư</th>
                <th>Đơn giá</th>
                <th>Tiền dầu</th>
                <th>Ký nhận</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>1</td>
                <td>16K 25623</td>
                <td>12 lít</td>
                <td>17,500</td>
                <td>500,000</td>
                <td></td>
              </tr>
              <tr>
                <td>1</td>
                <td>16K 25623</td>
                <td>12 lít</td>
                <td>17,500</td>
                <td>500,000</td>
                <td></td>
              </tr>
              <tr>
                <td>1</td>
                <td>16K 25623</td>
                <td>12 lít</td>
                <td>17,500</td>
                <td>500,000</td>
                <td></td>
              </tr>
              <tr>
                <td>1</td>
                <td>16K 25623</td>
                <td>12 lít</td>
                <td>17,500</td>
                <td>500,000</td>
                <td></td>
              </tr>
              <tr>
                <td>1</td>
                <td>16K 25623</td>
                <td>12 lít</td>
                <td>17,500</td>
                <td>500,000</td>
                <td></td>
              </tr>
              <tr>
                <td>1</td>
                <td>16K 25623</td>
                <td>12 lít</td>
                <td>17,500</td>
                <td>500,000</td>
                <td></td>
              </tr>
              <tr>
                <td>1</td>
                <td>16K 25623</td>
                <td>12 lít</td>
                <td>17,500</td>
                <td>500,000</td>
                <td></td>
              </tr>
              <tr>
                <td>1</td>
                <td>16K 25623</td>
                <td>12 lít</td>
                <td>17,500</td>
                <td>500,000</td>
                <td></td>
              </tr>
              <tr>
                <td>1</td>
                <td>16K 25623</td>
                <td>12 lít</td>
                <td>17,500</td>
                <td>500,000</td>
                <td></td>
              </tr>
              <tr>
                <td>1</td>
                <td>16K 25623</td>
                <td>12 lít</td>
                <td>17,500</td>
                <td>500,000</td>
                <td></td>
              </tr>
              <tr>
                <td>1</td>
                <td>16K 25623</td>
                <td>12 lít</td>
                <td>17,500</td>
                <td>500,000</td>
                <td></td>
              </tr>
              <tr>
                <td>1</td>
                <td>16K 25623</td>
                <td>12 lít</td>
                <td>17,500</td>
                <td>500,000</td>
                <td></td>
              </tr>
              <tr>
                <td>1</td>
                <td>16K 25623</td>
                <td>12 lít</td>
                <td>17,500</td>
                <td>500,000</td>
                <td></td>
              </tr>
              <tr>
                <td>1</td>
                <td>16K 25623</td>
                <td>12 lít</td>
                <td>17,500</td>
                <td>500,000</td>
                <td></td>
              </tr>

              <tr className="total">
                <td colSpan="2">TỔNG CỘNG :</td>
                <td>12 lít</td>
                <td>17,500</td>
                <td>500,000</td>
                <td></td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="float-right mt-5 mr-5">Người lập báo cáo</p>
      </div>
    );
  }
}

export default Body;
