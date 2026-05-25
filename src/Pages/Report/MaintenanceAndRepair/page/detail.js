import React from "react";
import { withRouter } from "react-router-dom";
//import lib export file
import ReactToPrint from "react-to-print";
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  Col,
  Input,
  Label,
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  Row,
} from "reactstrap";
import { PDFDownloadLink } from "@react-pdf/renderer";
import { saveAs } from "file-saver";
import { columnHeaderDetail } from "Pages/Report/MaintenanceAndRepair/column";
import { EXMAPLE_DATA_DETAIL } from "Pages/Report/MaintenanceAndRepair/data";
import Pdf from "views/ExportFile/Pdf";
import PrintView from "views/PrintFile";
import SetupDialog from "views/SetupDialog";

import "Pages/Report/MaintenanceAndRepair/style.css";
//----------------------------
const CustomizeTable = React.lazy(() =>
  import("../../../../views/CustomizeTable/CustomizeTable")
);

class MaintenanceAndRepairDetail extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      renderAlert: false,
      currentPage: 1,
      total: 10,
      isToggleDown: true,
      isShowModal: false,
      modalStatus: "create",
      modalUD: [],
      exportDropDownOpen: false,
      columSetup: columnHeaderDetail,
    };

    this.table = React.createRef();
  }

  exportExel = () => {
    const downloadResult = require("../../../../file/Demo.xlsx");
    saveAs(downloadResult, "demo-exel.xlsx");
  };

  onClickSetup = () => {
    this.setState({
      isShowModal: !this.state.isShowModal,
    });
  };

  handleCloseModal = () => {
    this.setState({
      isShowModal: false,
    });
  };

  renderSetupDialog(item) {
    return (
      <div>
        <Modal
          backdrop='static'
          isOpen={this.state.isShowModal}
          className={"modal-primary modal-lg " + this.props.className}
        >
          <ModalHeader>Chọn các trường print file</ModalHeader>
          <ModalBody>
            <SetupDialog value={item} isActions={false} />
          </ModalBody>
          <ModalFooter>
            <Button color="secondary" onClick={this.handleCloseModal}>
              <i className="fa fa-times"></i>&nbsp; Đóng
            </Button>
            <Button color="success">
              <i className="fa fa-save"></i>&nbsp;Lưu
            </Button>
          </ModalFooter>
        </Modal>
      </div>
    );
  }

  renderExportFile() {
    return (
      <div>
        <Row>
          <Col md="3" xs="3">
            <i className="fa fa-align-justify"></i>
            <span>
              &nbsp;Báo cáo bảo dưỡng sửa chữa xe{" "}
              {this.props.match.params.carId}
            </span>
          </Col>
          <Col md="9" xs="9">
            <div style={{ float: "right" }}>
              <Button
                color="secondary"
                className="btn"
                onClick={this.exportExel}
              >
                <i
                  className="fa fa-file-excel"
                  aria-hidden="true"
                  style={{ color: "green" }}
                ></i>{" "}
                Exel
              </Button>

              <PDFDownloadLink document={<Pdf />} fileName="demo.pdf">
                <Button className="btn">
                  <i className="fa fa-file-pdf" style={{ color: "red" }}></i>{" "}
                  Pdf
                </Button>
              </PDFDownloadLink>
              <ReactToPrint
                trigger={() => (
                  <Button className="btn">
                    <i className="fa fa-print"></i> Print
                  </Button>
                )}
                content={() => this.componentRef}
              />
              <Button
                color="secondary"
                className="btn"
                onClick={this.onClickSetup}
              >
                <i className="fa fa-cog" aria-hidden="true"></i> Cài đặt
              </Button>
              <PrintView ref={(el) => (this.componentRef = el)} />
            </div>
          </Col>
        </Row>
      </div>
    );
  }

  renderSearchAddForm() {
    return (
      <Row className="align-items-center">
        <Col lg={12} md={12} sm={12}>
          <Card>
            <CardBody className="card-color">
              <div>
                <Row>
                  <Col md={2} style={{ paddingTop: "28px" }}></Col>
                  <Col md={3}>
                    <Label className="label-text">Từ ngày</Label>
                    <Input
                      type="date"
                      onChange={(e) => this.handleChangeDate(e, "startDate")}
                    />
                  </Col>
                  <Col md={3}>
                    <Label className="label-text">Đến ngày</Label>
                    <Input
                      type="date"
                      onChange={(e) => this.handleChangeDate(e, "endDate")}
                    />
                  </Col>
                  <Col md={2} style={{ paddingTop: "28px" }}>
                    <Row>
                      <Col md={10} xs={10}>
                        <Button
                          color="primary"
                          style={{
                            display: "block",
                            width: "100%",
                            marginBottom: "5px",
                          }}
                          onClick={this.onClickSearch}
                        >
                          Thực hiện
                        </Button>
                      </Col>
                    </Row>
                  </Col>
                </Row>
              </div>
            </CardBody>
          </Card>
        </Col>
      </Row>
    );
  }

  renderTableData() {
    return (
      <React.Fragment>
        <CustomizeTable
          hover
          bordered
          striped
          responsive
          ref={this.table}
          dataSource={EXMAPLE_DATA_DETAIL.map((item, i) => {
            return {
              ...item,
            };
          })}
          pageSize={10}
          column={columnHeaderDetail}
          className="max-content-carmanage"
          pagination={{
            customizable: false,
          }}
          allowSelection
        />
      </React.Fragment>
    );
  }

  //   renderTableData() {
  //     return (
  //       <React.Fragment>
  //         <Table hover bordered striped responsive>
  //           <thead>
  //             <tr className="text-center">
  //               <th>STT</th>
  //               <th>Mã sửa chữa</th>
  //               <th>Bộ phận sửa chữa</th>
  //               <th>Nội dung sửa chữa</th>
  //               <th>Ngày sửa chữa</th>
  //             </tr>
  //           </thead>
  //           <tbody className={{ "text-center": "center" }}>
  //             {EXMAPLE_DATA_DETAIL.map((e, i) => (
  //               <div>
  //                 <tr key={i} className="text-center">
  //                   <td rowSpan={e.detail.length}>{e.stt}</td>
  //                   <td rowSpan={e.detail.length}>{e.code}</td>
  //                 </tr>
  //                 {e.detail.map((item, j) => (
  //                   <tr key={j} className="text-center">
  //                     <td>{item.position}</td>
  //                     <td>{item.content}</td>
  //                     <td>{item.date}</td>
  //                   </tr>
  //                 ))}
  //               </div>
  //             ))}
  //           </tbody>
  //         </Table>
  //       </React.Fragment>
  //     );
  //   }

  render() {
    return (
      <div>
        <Row>
          <Col>
            <Card>
              <CardHeader>{this.renderExportFile()}</CardHeader>
              <CardBody>
                {this.renderSetupDialog(this.state.columSetup)}
                {this.renderSearchAddForm()}
                {this.renderTableData()}
              </CardBody>
            </Card>
          </Col>
        </Row>
      </div>
    );
  }
}

export default withRouter(MaintenanceAndRepairDetail);
