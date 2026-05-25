import React from 'react';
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
import HearderCardTitleAndZoom from 'containers/HeaderCardTitleAndZoom';
import { saveAs } from 'file-saver';
import Pdf from 'views/ExportFile/Pdf';
import PrintView from 'views/PrintFile';
import SetupDialog from 'views/SetupDialog';

import { styleWithCard, styleWithScrollTable } from '../../../../const/styleConstant';
// import example data
import { EXAMPLE_DATA } from './data';

import './style.css';

const CustomizeTable = React.lazy(() => import('../../../views/CustomizeTable/CustomizeTable'));

// columns of table
const COLUMN_TABLES = [
  {
    label: 'No',
    index: 'index'
  },
  {
    label: 'Mã lỗ hàng',
    index: 'code'
  },
  {
    label: 'Mã khách hàng',
    index: 'customerCode'
  },
  {
    label: 'Tên khách hàng',
    index: 'name'
  },
  {
    label: 'Doanh thu vận chuyển lô hàng',
    index: 'cost'
  },
  {
    label: 'Tiền dịch vụ',
    index: 'serviceCost'
  },
  {
    label: 'Tiền ca',
    index: 'salary'
  }
];

class RevenueNByCompany extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      editTitle: '',
      isDetail: false,
      detailData: {},
      isShowModal: false,
      columSetup: COLUMN_TABLES
    };

    // initial table
    this.table = React.createRef();
  }

  componentDidMount = () => {};

  onClickDetail = (item) => {
    this.setState({
      isDetail: true,
      detailData: item
    });
  };

  onClickCloseDetailModal = () => {
    this.setState({
      isDetail: false
    });
  };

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
            <SetupDialog isActions={true} value={item} />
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
            <HearderCardTitleAndZoom title="Báo cáo doanh thu theo công ty" />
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

  // renderActions = item => {
  //   return (
  //     <React.Fragment>
  //       <Button
  //         className="button-action mr-1"
  //         onClick={() => this.onClickDetail(item)}
  //         color="primary"
  //       >
  //         {" "}
  //         <i className="fa fa-info-circle" aria-hidden="true"></i>{" "}
  //       </Button>
  //       {/* <Button
  //         className="button-action mr-1"
  //         onClick={() => this.onClickEdit(item)}
  //         color="warning"
  //       >
  //         {" "}
  //         <i className="fa fa-edit" aria-hidden="true"></i>{" "}
  //       </Button>

  //       <DeletePopConfirm
  //         onOk={() => this.onClickDelete(item.Id)}
  //         onCancel={() => {}}
  //         button={{
  //           color: "danger"
  //         }}
  //         confirmTitle={"Thông báo"}
  //         okText={"Xóa"}
  //         cancelText={"Hủy"}
  //         okIcon={"fa fa-check"}
  //         cancelIcon={"fa fa-times"}
  //         className="button-action"
  //       /> */}
  //     </React.Fragment>
  //   );
  // };

  renderHeaderTable = () => {
    return (
      <Row className="align-items-center">
        <Col lg={12} md={12} sm={12}>
          <Card className={styleWithCard()}>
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
  };

  renderTableContent() {
    return (
      <CustomizeTable
        hover
        bordered
        striped
        responsive
        ref={this.table}
        dataSource={EXAMPLE_DATA.map((item, i) => {
          return {
            ...item,
            index: i + 1
            // actions: this.renderActions(item)
          };
        })}
        // pageSize={4}
        column={COLUMN_TABLES}
        className={styleWithScrollTable('max-content-carmanage')}
        // pagination={{
        //   customizable: false,
        //   total: this.state.total,
        //   current: 1
        //   // onChange: e => this.fetchData(e)
        // }}
        allowSelection
      />
    );
  }

  // renderDetailModal() {
  //   return (
  //     <Row className="align-items-center mb-3">
  //       <Col sm={12}>
  //         <Row className="mt-1">
  //           <Col sm={12} md={12} lg={12} xl={8}></Col>
  //           <Col sm={12} md={12} lg={12} xl={4}>
  //             <Modal
  //               isOpen={this.state.isDetail}
  //               toggle={() => this.onClickCloseDetailModal()}
  //               className={"modal-primary modal-lg " + this.props.className}
  //             >
  //               <ModalHeader toggle={() => this.onClickCloseDetailModal()}>
  //                 Báo cáo lương/Thu nhập lái xe
  //               </ModalHeader>
  //               <ModalBody>
  //                 <DetailRevenueCostSalary
  //                   initData={this.state.detailData}
  //                   onCloseModal={() => this.onClickCloseDetailModal()}
  //                 />
  //               </ModalBody>
  //             </Modal>
  //           </Col>
  //         </Row>
  //       </Col>
  //     </Row>
  //   );
  // }

  render() {
    return (
      <div>
        {/* {this.showAlert()} */}
        <Row>
          <Col xl={12}>
            <Card className={styleWithCard()}>
              <CardHeader>{this.renderExportFile()}</CardHeader>
              <CardBody>
                {this.renderSetupDialog(this.state.columSetup)}
                {/* render detail modal */}
                {/* {this.renderDetailModal()} */}

                {/* header table */}
                {this.renderHeaderTable()}

                {/* content table */}
                {this.renderTableContent()}
              </CardBody>
            </Card>
          </Col>
        </Row>
      </div>
    );
  }
}

export default RevenueNByCompany;
