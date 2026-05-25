import React from 'react';
import { withRouter } from 'react-router-dom';
//import lib export file
import ReactToPrint from 'react-to-print';
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  Col,
  Input,
  InputGroup,
  InputGroupAddon,
  Label,
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  Row,
  Table
} from 'reactstrap';
import { PDFDownloadLink } from '@react-pdf/renderer';
import { saveAs } from 'file-saver';
import { columnHeaderDetail } from 'Pages/Report/FuelUsed/column';
import { EXMAPLE_DATA_DETAIL } from 'Pages/Report/FuelUsed/data';
import Pdf from 'views/ExportFile/Pdf';
import PrintView from 'views/PrintFile';
import SetupDialog from 'views/SetupDialog';

import MyForm from './form';
//----------------------------
// const CustomizeTable = React.lazy(() =>
//   import("../../../../views/CustomizeTable/CustomizeTable")
// );
const TITLE_EDIT_FORM = 'Cập nhật đơn giá xăng dầu';

class FuelUsedDetail extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      renderAlert: false,
      currentPage: 1,
      total: 10,
      isToggleDown: true,
      isShowModal: false,
      modalStatus: 'create',
      modalUD: [],
      exportDropDownOpen: false,
      modelDetail: {},
      isShowModelSetup: false,
      columSetup: columnHeaderDetail
    };

    this.table = React.createRef();
  }

  onClickEdit(item) {
    this.setState({
      modalUD: item,
      isShowModal: true,
      modalStatus: 'edit'
    });
  }

  handleOpenModal(status, modalUD) {
    this.setState({
      isShowModal: !this.state.isShowModal,
      modalStatus: status,
      modalUD: modalUD
    });
  }

  handleCloseModal() {
    this.setState({
      isShowModal: false
    });
  }

  exportExel = () => {
    const downloadResult = require('../../../../file/Demo.xlsx');
    saveAs(downloadResult, 'demo-exel.xlsx');
  };

  onClickSetup = () => {
    this.setState({
      isShowModelSetup: !this.state.isShowModelSetup
    });
  };

  handleCloseModalSetup = () => {
    this.setState({
      isShowModelSetup: false
    });
  };

  //   onHandleSubmit(payload) {
  //     const { modalStatus, modalUD } = this.state;
  //     const { dispatch } = this.props;
  //     if (modalStatus === "create") {
  //       const payloadAdd = {
  //         ...payload,
  //         Sex:
  //           payload.Sex == "" || payload.Sex == null
  //             ? empty
  //             : parseInt(payload.Sex)
  //       };

  //       this.handleCloseModal();
  //     } else {
  //       const isChangeJob = payload.CurrentJob !== "định mức xăng dầu";
  //       const payloadEdit = {
  //         ...payload,
  //         Id: modalUD.Id,
  //         Sex:
  //           payload.Sex == "" || payload.Sex == null
  //             ? empty
  //             : parseInt(payload.Sex),
  //         LicenseDriving: isChangeJob ? payload.LicenseDriving : null,
  //         LicenseDrivingDate: isChangeJob ? payload.LicenseDrivingDate : null,
  //         LicenseDrivingClass: isChangeJob ? payload.LicenseDrivingClass : null,
  //         LicenseDrivingExpiredDate: isChangeJob
  //           ? payload.LicenseDrivingExpiredDate
  //           : null,
  //         LicenseDrivingAddress: isChangeJob
  //           ? payload.LicenseDrivingAddress
  //           : null
  //       };

  //       this.handleCloseModal();
  //     }
  //   }

  renderSetupDialog(item) {
    return (
      <div>
        <Modal
          backdrop="static"
          isOpen={this.state.isShowModelSetup}
          className={'modal-primary modal-lg ' + this.props.className}
        >
          <ModalHeader>Chọn các trường print file</ModalHeader>
          <ModalBody>
            <SetupDialog value={item} isActions={true} />
          </ModalBody>
          <ModalFooter>
            <Button color="secondary" onClick={this.handleCloseModalSetup}>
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
            <i className="fa fa-tasks icon_card"></i>{' '}
            <span className="title_span"> &nbsp;Báo cáo sử dụng nhiên liệu xe {this.props.match.params.carId}</span>
          </Col>
          <Col md="9" xs="9">
            <div className="d-flex" style={{ float: 'right' }}>
              <Button color="secondary" className="btn" onClick={this.exportExel}>
                <i className="fa fa-file-excel" aria-hidden="true" style={{ color: 'green' }}></i> Exel
              </Button>

              <PDFDownloadLink document={<Pdf />} fileName="demo.pdf">
                <Button className="btn">
                  <i className="fa fa-file-pdf" style={{ color: 'red' }}></i> Pdf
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
              <Button color="secondary" className="btn" onClick={this.onClickSetup}>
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
                  <Col md={3}>
                    <Label className="label-text">Từ ngày</Label>
                    <Input type="date" onChange={(e) => this.handleChangeDate(e, 'startDate')} />
                  </Col>
                  <Col md={3}>
                    <Label className="label-text">Đến ngày</Label>
                    <Input type="date" onChange={(e) => this.handleChangeDate(e, 'endDate')} />
                  </Col>
                  <Col md={2} style={{ paddingTop: '28px' }}>
                    <Row>
                      <Col md={10} xs={10}>
                        <Button
                          color="primary"
                          style={{
                            display: 'block',
                            width: '100%',
                            marginBottom: '5px'
                          }}
                          onClick={this.onClickSearch}
                        >
                          Thực hiện
                        </Button>
                      </Col>
                    </Row>
                  </Col>
                  <Col md={4} style={{ paddingTop: '28px' }}>
                    <InputGroup>
                      <Input
                        type="text"
                        id="input1-group2"
                        name="input1-group2"
                        placeholder="Nhập vào thông tin tuyến đường "
                      />
                      <InputGroupAddon addonType="prepend">
                        <Button type="button" color="primary">
                          <i className="fa fa-search" /> Tìm kiếm
                        </Button>
                      </InputGroupAddon>
                    </InputGroup>
                  </Col>
                </Row>
              </div>
            </CardBody>
          </Card>
        </Col>
      </Row>
    );
  }

  renderActions(item) {
    return (
      <React.Fragment>
        <Button className="button-action mr-1" onClick={() => this.onClickEdit(item)} color="warning">
          <i className="fa fa-edit" aria-hidden="true"></i>{' '}
        </Button>
      </React.Fragment>
    );
  }

  //   renderTableData() {
  //     return (
  //       <React.Fragment>
  //         <CustomizeTable
  //           hover
  //           bordered
  //           striped
  //           responsive
  //           ref={this.table}
  //           dataSource={EXMAPLE_DATA_DETAIL.map((item, i) => {
  //             return {
  //               ...item,
  //               actions: this.renderActions(item)
  //             };
  //           })}
  //           pageSize={10}
  //           column={columnHeaderDetail}
  //           className="max-content-carmanage"
  //           pagination={{
  //             customizable: true
  //           }}
  //         />
  //       </React.Fragment>
  //     );
  //   }

  renderTableData() {
    return (
      <React.Fragment>
        <Table hover bordered striped responsive>
          <thead>
            <tr className="text-center">
              <th>STT</th>
              <th>Ngày</th>
              <th>Tuyến đường</th>
              <th>Số lượng</th>
              <th>Dầu công ty khoán</th>
              <th>Dầu xe đổ</th>
              <th>Chênh lệch</th>
              <th>Đơn giá dầu</th>
              <th>Chủ hàng</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody className={{ 'text-center': 'center' }}>
            {EXMAPLE_DATA_DETAIL.map((e, i) => (
              <tr key={i} className="text-center">
                <td>{e.stt}</td>
                <td>{e.date}</td>
                <td>{e.route}</td>
                <td>{e.count}</td>
                <td>{e.oil}</td>
                <td>{e.oilNow}</td>
                <td>{e.df}</td>
                <td>{e.cost}</td>
                <td>{e.customer}</td>
                <td>{this.renderActions(e)}</td>
              </tr>
            ))}
            <tr className="text-center" style={{ fontWeight: 'bold' }}>
              <td colSpan="3">TỔNG KẾT</td>
              <td></td>
              <td>2535</td>
              <td>2538</td>
              <td>-3</td>
              <td></td>
              <td></td>
              <td></td>
            </tr>
          </tbody>
        </Table>
      </React.Fragment>
    );
  }

  renderHeaderTable() {
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row className="mt-1">
            <Col sm={12} md={12} lg={12} xl={4}>
              <Modal
                backdrop="static"
                isOpen={this.state.isShowModal}
                toggle={() => this.handleOpenModal('edit')}
                className={'modal-primary modal-lg ' + this.props.className}
              >
                <ModalHeader toggle={() => this.handleOpenModal('edit')}>{TITLE_EDIT_FORM}</ModalHeader>
                <ModalBody>
                  <MyForm
                    modalStatus={this.state.modalStatus}
                    defaultValue={this.state.modalUD}
                    handleCloseModal={() => this.handleCloseModal()}
                    onHandleSubmit={(payload) => this.onHandleSubmit(payload)}
                  />
                </ModalBody>
              </Modal>
            </Col>
          </Row>
        </Col>
      </Row>
    );
  }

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
                {this.renderHeaderTable()}
                {this.renderTableData()}
              </CardBody>
            </Card>
          </Col>
        </Row>
      </div>
    );
  }
}

export default withRouter(FuelUsedDetail);
