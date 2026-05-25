import React from 'react';
import { Link } from 'react-router-dom';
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
  Row
} from 'reactstrap';
import { PDFDownloadLink } from '@react-pdf/renderer';
import { styleWithCard, styleWithScrollTable } from 'const/styleConstant';
import HearderCardTitleAndZoom from 'containers/HeaderCardTitleAndZoom';
import { saveAs } from 'file-saver';
import Pdf from 'views/ExportFile/Pdf';
import PrintView from 'views/PrintFile';
import SetupDialog from 'views/SetupDialog';

import { columnHeader } from './column';
import { EXMAPLE_DATA } from './data';

import './style.css';
//----------------------------
const CustomizeTable = React.lazy(() => import('../../../views/CustomizeTable/CustomizeTable'));

class MaintenanceAndRepair extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      currentPage: 1,
      total: 10,
      isToggleDown: true,
      isShowModal: false,
      exportDropDownOpen: false,
      isShowModelDetail: false,
      columSetup: columnHeader
    };

    this.table = React.createRef();
  }

  exportExel = () => {
    const downloadResult = require('../../../file/Demo.xlsx');
    saveAs(downloadResult, 'demo-exel.xlsx');
  };

  onClickSetup = () => {
    this.setState({
      isShowModal: !this.state.isShowModal
    });
  };

  handleCloseModal = () => {
    this.setState({
      isShowModal: false
    });
  };

  renderSetupDialog(item) {
    return (
      <div>
        <Modal
          backdrop="static"
          isOpen={this.state.isShowModal}
          className={'modal-primary modal-lg ' + this.props.className}
        >
          <ModalHeader>Chọn các trường print file</ModalHeader>
          <ModalBody>
            <SetupDialog value={item} isActions={true} />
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
            <HearderCardTitleAndZoom title="Bảo dưỡng sửa chữa" />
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
                        placeholder="Nhập vào thông tin biển số xe"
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
        <Link to={`/report/maintenance-repair/${item.lincesePlate}`}>
          <Button className="button-action mr-1" color="primary">
            <i className="fa fa-info-circle" aria-hidden="true"></i>{' '}
          </Button>
        </Link>
      </React.Fragment>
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
          dataSource={EXMAPLE_DATA.map((item, i) => {
            return {
              ...item,
              actions: this.renderActions(item)
            };
          })}
          pageSize={10}
          column={columnHeader}
          className={styleWithScrollTable('max-content-carmanage')}
          pagination={{
            customizable: false
          }}
          allowSelection
        />
      </React.Fragment>
    );
  }

  render() {
    return (
      <div>
        <Row>
          <Col>
            <Card className={styleWithCard()}>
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

export default MaintenanceAndRepair;
