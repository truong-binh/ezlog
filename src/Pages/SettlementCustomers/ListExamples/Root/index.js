import React from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'react-router-dom';
import { Col, Modal, ModalBody, ModalHeader, Row } from 'reactstrap';
import SettlementFollowCusDefault from 'Pages/SettlementCustomers/ListExamples/Default';
import Example1 from 'Pages/SettlementCustomers/ListExamples/Examples1';
import Example2 from 'Pages/SettlementCustomers/ListExamples/Examples2';
import ListExamples from 'Pages/SettlementCustomers/SelectExamples';

import { SETTLEMENT_EXAMPLES_IS_DEFAULT, SETTLEMENT_EXAMPLES_IS_EX1, SETTLEMENT_EXAMPLES_IS_EX2 } from './utils';

import './style.css';
class SettlementFollowCustomer extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      renderAlert: false,
      isDisplayBtnChangeEdit: false,
      debitData: {},
      isShowModal: false,
      exampleMode: ''
    };
  }

  componentDidMount() {}

  UNSAFE_componentWillUpdate(nextProps) {}

  UNSAFE_componentWillReceiveProps(nextProps) {}

  openModalChangeExamples = (isEnablebBtn) => {
    if (!isEnablebBtn) {
      return;
    }
    this.setState({
      isShowModal: !this.state.isShowModal
    });
  };

  handleOpenModal() {
    this.setState({
      isShowModal: !this.state.isShowModal
    });
  }

  handleCloseModal() {
    this.setState({
      isShowModal: false
    });
  }

  onClickCreateTamplte = () => {
    this.props.createTemplate(this.props.match.params.orderId);
  };

  createDataTable(examplesType) {
    this.setState({ exampleMode: examplesType });
  }

  renderShowModalSelectExamples() {
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row className="mt-1">
            <Col sm={12} md={12} lg={12} xl={8}></Col>
            <Col sm={12} md={12} lg={12} xl={4}>
              <Modal
                backdrop='static'
                isOpen={this.state.isShowModal}
                toggle={() => this.handleOpenModal()}
                className={'modal-primary modal-lg ' + this.props.className}
              >
                <ModalHeader toggle={() => this.handleOpenModal()}>Chọn mẫu quyết toán KH</ModalHeader>
                <ModalBody>
                  <ListExamples
                    onCreateTableData={(type) => this.createDataTable(type)}
                    onCloseModal={() => this.handleCloseModal()}
                  />
                </ModalBody>
              </Modal>
            </Col>
          </Row>
        </Col>
      </Row>
    );
  }

  renderExample1() {
    return (
      <div>
        <Col>
          <Example1 onSelectTemplate={() => this.handleOpenModal()} params={this.props.match.params} />
        </Col>
      </div>
    );
  }

  renderExample2() {
    return (
      <div>
        <Col>
          <Example2 onSelectTemplate={() => this.handleOpenModal()} params={this.props.match.params} />
        </Col>
      </div>
    );
  }

  renderDataByExampleMode() {
    const { exampleMode } = this.state;
    switch (exampleMode) {
      case SETTLEMENT_EXAMPLES_IS_DEFAULT:
        return <SettlementFollowCusDefault />;
      case SETTLEMENT_EXAMPLES_IS_EX1:
        return this.renderExample1();
      case SETTLEMENT_EXAMPLES_IS_EX2:
        return this.renderExample2();
    }
  }

  render() {
    const { exampleMode } = this.state;
    return (
      <div>
        {this.renderShowModalSelectExamples()}
        <Col>
          {exampleMode === '' ? (
            <SettlementFollowCusDefault onSelectTemplate={() => this.handleOpenModal()} />
          ) : (
            this.renderDataByExampleMode()
          )}
        </Col>
      </div>
    );
  }

  //   render() {
  //     const { exampleMode } = this.state;
  //     return (
  //       <div>
  //         {this.renderShowModalSelectExamples()}
  //         <Col>

  //         </Col>
  //       </div>
  //     );
  //   }
}

const mapStateToProps = (state) => ({
  ...state
});

const mapDispatchToProps = (dispatch) => {
  return {
    // updateShowAlert: () => {
    //   dispatch(updateShowAlert());
    // },
    // getList: (id) => {
    //   dispatch(getList(id));
    // },
    // createTemplate: (id) => {
    //   dispatch(createTemplate(id));
    // },
    // getSettingInfoByGroupId: (id) => {
    //   dispatch(getSettingInfoByGroupId(id));
    // },
    // changeEditTableFieldSettlement: (id, fieldName, value, error, item) => {
    //   dispatch(changeEditTableFieldSettlement(id, fieldName, value, error, item));
    // },
    // onKeyUpActionsFieldSettlement: (id, isFocusTotal, type) => {
    //   dispatch(onKeyUpActionsFieldSettlement(id, isFocusTotal, type));
    // },
    // actionUpdateSettlementCustumers: (id, params) => dispatch(actionUpdateSettlementCustumers(id, params)),
    // searchOrderManagementOutputPerPage: (payload, pageNo, pageSize) =>
    //   dispatch(actionSearchOrderManagementInputPerPage(payload, pageNo, pageSize))
  };
};

export default connect(mapStateToProps, mapDispatchToProps)(withRouter(SettlementFollowCustomer));
