import React from 'react';
import { connect } from 'react-redux';
import { Button, Card, CardBody, CardHeader, Col, Modal, ModalBody, ModalHeader, Row } from 'reactstrap';
import { fetchSetupDialogColumns } from 'actions/setupDialogAction.js';
import { SCREEN_NAME } from 'const/common';
import SetupDialog from 'views/SetupDialog';

import MyFormCreateUpdate from './editDetails';

const CustomizeTable = React.lazy(() => import('../../../../../views/CustomizeTable/CustomizeTable'));

const dataSources = [];

class SparepartsHistory extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      dataSources: [],
      screenName: 'SparepartsHistory',
      isShowSetupModal: false,
      pagination: {
        customizable: true
      }
    };
  }

  componentDidMount() {
    this.props.fetchSetupDialogColumns(this.state.screenName);
  }

  handleOpenModal(status, modalData) {
    this.setState({
      isShowModal: !this.state.isShowModal,
      modalStatus: status,
      modalData: modalData
    });
  }

  handleCloseModal() {
    this.setState({
      isShowModal: false
    });
  }

  onClickSetup = () => {
    this.setState({
      isShowSetupModal: true
    });
  };

  handleCloseSetupModal = () => {
    this.setState({
      isShowSetupModal: false
    });
  };

  renderHeader() {
    return (
      <div>
        <Row>
          <Col md="3" xs="3">
            <i className="fa fa-align-justify"></i> Chi tiết sử dụng vật tư
          </Col>
          <Col md="9" xs="9">
            <div className="d-flex" style={{ float: 'right' }}>
              <Button color="secondary" className="btn" onClick={this.onClickSetup}>
                <i className="fa fa-cog" aria-hidden="true"></i> Cài đặt
              </Button>
            </div>
          </Col>
        </Row>
      </div>
    );
  }

  renderSetupDialog() {
    return (
      <div>
        <SetupDialog
          isShowModal={this.state.isShowSetupModal}
          screenName="SparepartsHistory"
          handleCloseModal={() => this.handleCloseSetupModal()}
        />
      </div>
    );
  }

  renderHeaderTable = () => {
    return (
      <div>
        <Row className="align-items-center">
          {/*<Col lg={12} md={12} sm={12}>
            <div className="float-right">
              <Button type="button" color="success" onClick={() => this.handleOpenModal('create')}>
                <i className="fa fa-plus" /> Thêm mới
              </Button>
            </div>
    </Col>*/}
          <Col sm={12} md={12} lg={12} xl={4}>
            <Modal
              isOpen={this.state.isShowModal}
              toggle={() => this.handleOpenModal('create')}
              className={'modal-primary modal-lg ' + this.props.className}
            >
              <ModalHeader toggle={() => this.handleOpenModal('create')}>
                {this.state.modalStatus === 'edit' ? 'Cập nhật chi tiết vật tư' : 'Thêm mới chi tiết vật tư'}
              </ModalHeader>
              <ModalBody>
                <MyFormCreateUpdate
                  modalStatus={this.state.modalStatus}
                  defaultValue={this.state.modalData}
                  handleCloseModal={() => this.handleCloseModal()}
                  onHandleSubmit={(payload) => this.onHandleSubmit(payload)}
                />
              </ModalBody>
            </Modal>
          </Col>
        </Row>
      </div>
    );
  };

  renderTableContent() {
    return (
      <React.Fragment>
        <CustomizeTable
          id={`${SCREEN_NAME.ORDER_MANAGEMENT_INPUT.key}TableData`}
          hover
          bordered
          striped
          responsive
          loading={this.state.isLoading}
          ref={this.table}
          // pageSize={PAGE_SIZE}
          column={this.props.columns}
          className="max-content-carmanage"
          pagination={this.state.pagination}
          allowSelection
          dataSource={dataSources.map((item, i) => {
            return {
              ...item,
              Action: this.renderActions(item, i)
            };
          })}
        />
      </React.Fragment>
    );
  }

  render() {
    return (
      <div>
        {' '}
        <Row>
          <Col xl={12}>
            <Card>
              <CardHeader>{this.renderHeader()}</CardHeader>
              <CardBody>
                {/* setup */}
                {this.renderSetupDialog()}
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

const mapStateToProps = (state) => ({
  ...state,
  columns: state.setupDialogStore.displayColumns
});
const mapDispatchToProps = (dispatch) => {
  return {
    fetchSetupDialogColumns: (screenName) => dispatch(fetchSetupDialogColumns(screenName))
  };
};

export default connect(mapStateToProps, mapDispatchToProps)(SparepartsHistory);
