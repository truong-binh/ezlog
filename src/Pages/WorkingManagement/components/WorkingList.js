// Import library
import React, { Component, Fragment } from 'react';
import { connect } from 'react-redux';
import { toast, ToastContainer } from 'react-toastify';
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  Col,
  Modal,
  ModalBody,
  ModalHeader,
  Nav,
  NavItem,
  NavLink,
  Row,
  TabContent,
  TabPane
} from 'reactstrap';
import { dispatchFunctionMap, retrieveFormValues } from 'commons/utils';
// Import custom utils
import { SCREEN_NAME } from 'const/common';
import { styleWithCard } from 'const/styleConstant';
import HeaderCardTitleAndZoom from 'containers/HeaderCardTitleAndZoom';
import { WorkingFormContainer } from 'Pages/WorkingManagement/containers';
import WorkingSearchFormContainer from 'Pages/WorkingManagement/containers/WorkingSearchFormContainer';
import PropTypes from 'prop-types';
// Import custom components
import SetupDialog from 'views/SetupDialog';
import { CustomBtn } from 'views/UtitButton/CustomBtn';

import { WORKING_SEARCH_FORM_NAME } from './WorkingSearchForm';
import { Tooltip } from 'antd';
import { FilePdfTwoTone, PlusOutlined, SettingOutlined } from '@ant-design/icons';

//#region local constant
export const WORKING_LIST_NOTIFICATION_TOAST = 'WORKING_LIST_NOTIFICATION_TOAST';
const WorkingTableContainer = React.lazy(() => import('../containers/WorkingTableContainer'));
const GanttChartContainer = React.lazy(() => import('../containers/GanttChartContainer'));
const WorkingWithUserAssignee = React.lazy(() => import('../containers/WorkingWithUserAssignee'));

const TAB_INFOS = [
  {
    name: 'Gantt',
    component: GanttChartContainer
  },
  {
    name: 'Danh sách công việc',
    component: WorkingTableContainer
  },
  {
    name: 'Theo người thực hiện',
    component: WorkingWithUserAssignee
  }
];
//#endregion

class WorkingList extends Component {
  //#region life cycle START
  //#region life cycle END
  //#region logic START
  onHandleOpenSetupDialogModal = () => {
    this.props.onHandleOpenSetupDialogModal();
  };
  onHandleCloseSetupDialogModal = () => {
    this.props.onHandleCloseSetupDialogModal();
  };

  onClickSearch = (searchValues) => {
    this.props.onClickSearch(searchValues);
  };

  onClickOpenFormModal = (working = {}) => {
    this.props.onClickOpenFormModal(working);
  };

  onClickCloseFormModal = () => {
    this.props.onClickCloseFormModal();
  };

  onClickDelete = (item) => {
    this.props.onClickDelete(item);
  };

  onHandleSubmit = (values) => {
    this.props.onHandleSubmit(values);
  };

  exportExel = () => {
    this.props.exportExel();
  };

  onClickDownloadPdf = () => {
    this.props.onClickDownloadPdf();
  };

  mapWorkings = (workings, pagination) => {
    return this.props.mapWorkings(workings, pagination);
  };
  //#endregion

  //#region render START
  renderAlert() {
    return (
      <Fragment>
        <ToastContainer
          enableMultiContainer={false}
          containerId={WORKING_LIST_NOTIFICATION_TOAST}
          position={toast.POSITION.TOP_CENTER}
        />
      </Fragment>
    );
  }

  renderListHeader() {
    const title = `Danh sách ${SCREEN_NAME.WORKING_LIST.value}`;
    return (
      <div>
        <Row>
          <Col md="6" xs="6">
            <HeaderCardTitleAndZoom title={title} />
          </Col>
          <Col md="6" xs="6">
            <div className="d-flex" style={{ float: 'right' }}>
              <Button className="btn-primary" onClick={this.onClickOpenFormModal}>
                <PlusOutlined /> Thêm mới
              </Button>
              <CustomBtn
                onHandleClick={() => {
                  this.exportExel();
                }}
              />
              <Button
                className="second-btn"
                onClick={(event) => this.onClickDownloadPdf()}
                disabled={this.props.workings ? false : true}
              >
                <FilePdfTwoTone />
              </Button>
              <Tooltip title="Cài đặt">
                <Button className="second-btn" onClick={this.onHandleOpenSetupDialogModal}>
                  <SettingOutlined/>
                </Button>
              </Tooltip>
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
          isShowModal={this.props.isShowSetupModal}
          screenName={SCREEN_NAME.WORKING_LIST.key}
          handleCloseModal={() => this.onHandleCloseSetupDialogModal()}
        />
      </div>
    );
  }

  renderListSearchForm() {
    return (
      <WorkingSearchFormContainer
        onClickSearch={this.onClickSearch}
        onClickOpenFormModal={this.onClickOpenFormModal}
        listApproverFilter={this.props.listApproverFilter}
        onChangeSearchMode={this.props.onChangeSearchMode}
        listAssigneeFilter={this.props.listAssigneeFilter}
      />
    );
  }

  renderFormModal() {
    const { isOpenFormModal, working } = this.props;
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row>
            <Col sm={12} md={12} lg={12} xl={4}>
              <Modal
                backdrop="static"
                isOpen={isOpenFormModal}
                toggle={() => this.onClickCloseFormModal()}
                className={'modal-primary modal-lg ' + this.props.className}
              >
                <ModalHeader toggle={() => this.onClickCloseFormModal()}>
                  {working.Id ? 'Sửa' : 'Thêm'} {SCREEN_NAME.WORKING_LIST.value}
                </ModalHeader>
                <ModalBody>
                  <WorkingFormContainer
                    defaultValue={working}
                    onHandleSubmit={this.onHandleSubmit}
                    onCloseModal={() => this.onClickCloseFormModal()}
                  />
                </ModalBody>
              </Modal>
            </Col>
          </Row>
        </Col>
      </Row>
    );
  }

  renderTableContent() {
    return (
      <WorkingTableContainer
        mapWorkings={this.mapWorkings}
        onClickOpenFormModal={this.onClickOpenFormModal}
        onClickDelete={this.onClickDelete}
      />
    );
  }

  renderTaskTabs() {
    return (
      <Nav tabs>
        {TAB_INFOS.map((tab, tabIndex) => (
          <NavItem key={tabIndex}>
            <NavLink
              active={this.props.activeTab === tabIndex}
              onClick={() => {
                this.props.setActiveTab(tabIndex);
              }}
            >
              {tab.name}
            </NavLink>
          </NavItem>
        ))}
      </Nav>
    );
  }

  renderTaskTabPanes() {
    const props = [
      {
        tasks: this.props.Workings,
        onTaskAdd: this.props.onTaskAdd,
        activeTab: this.props.activeTab
      },
      {
        mapWorkings: this.mapWorkings,
        onClickOpenFormModal: this.onClickOpenFormModal,
        onClickDelete: this.onClickDelete
      }
    ];
    return (
      <TabContent activeTab={this.props.activeTab}>
        {TAB_INFOS.map((tab, tabIndex) => (
          <TabPane key={tabIndex} tabId={tabIndex}>
            <tab.component {...this.props} {...props[tabIndex]} />
          </TabPane>
        ))}
      </TabContent>
    );
  }

  renderTasks() {
    return (
      <div>
        {this.renderTaskTabs()}
        {this.renderTaskTabPanes()}
      </div>
    );
  }

  render() {
    return (
      <div>
        <Row>
          <Col xl={12}>
            <Card className={styleWithCard()}>
              <CardHeader>{this.renderListHeader()}</CardHeader>
              <CardBody>
                {/* header table */}
                {this.renderListSearchForm()}
                {this.renderTasks()}
                {/* content table */}
                {/* {this.renderTableContent()} */}
              </CardBody>
            </Card>
          </Col>
        </Row>
        {this.renderAlert()}
        {/* setup */}
        {this.renderSetupDialog()}
        {/* render add/edit modal */}
        {this.renderFormModal()}
      </div>
    );
  }
}

WorkingList.propTypes = {
  onHandleOpenSetupDialogModal: PropTypes.func,
  onHandleCloseSetupDialogModal: PropTypes.func,
  onClickSearch: PropTypes.func,
  onClickOpenFormModal: PropTypes.func,
  onClickCloseFormModal: PropTypes.func,
  onHandleSubmit: PropTypes.func,
  exportExel: PropTypes.func,
  onClickDownloadPdf: PropTypes.func,
  handleOnChangePage: PropTypes.func,
  mapWorkings: PropTypes.func,
  onTaskAdd: PropTypes.func,
  listApproverFilter: PropTypes.arrayOf(PropTypes.object),
  onChangeSearchMode: PropTypes.func,
  Workings: PropTypes.arrayOf(PropTypes.object),
  listAssigneeFilter: PropTypes.arrayOf(PropTypes.object)
};

function mapStateToProps(state) {
  const searchFormData = retrieveFormValues(state, WORKING_SEARCH_FORM_NAME);
  return {
    ...state.workingStore,
    ...state.setupDialogStore,
    searchFormData
  };
}

function mapDispatchToProps(dispatch) {
  const functionsMap = {};

  return dispatchFunctionMap(functionsMap)(dispatch);
}

export default connect(mapStateToProps, mapDispatchToProps)(WorkingList);
