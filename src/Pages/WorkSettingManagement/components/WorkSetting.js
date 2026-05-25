import React, { Component } from 'react';
import { Button, Card, CardBody, CardHeader, Col, InputGroup, Nav, NavItem, NavLink, Row, TabContent, TabPane } from 'reactstrap';
import { isNullOrEmpty } from 'commons/utils';
import { styleWithCard } from 'const/styleConstant.js';
import HeaderCardTitleAndZoom from 'containers/HeaderCardTitleAndZoom';
import PropTypes from 'prop-types';
import SetupDialog from 'views/SetupDialog';
import { CustomBtn } from 'views/UtitButton/CustomBtn';

import WorkSettingSearchForm from './WorkSettingSearchForm';
import { Tooltip } from 'antd';
import { FilePdfTwoTone, PlusOutlined, SettingOutlined } from '@ant-design/icons';
import { TAB_INFOS } from '../containers/WorkSettingContainer';
import { headerPaging } from 'const/styleConstant';
import CustomizePaginationNew from 'views/CustomizePaginationNew';

class WorkSetting extends Component {
  constructor(props) {
    super(props);
    this.state = {};
    this.ref0 = React.createRef();
    this.ref1 = React.createRef();
    this.ref2 = React.createRef();
  }
  //2022/01/12 HuongPT trigger search function for different tab by ref
  onClickChangePage = (page = 1, size = this.props.pagination.pageSize) => {
    console.log('function trigger ref');
    if (this[`ref${this.props.activeTab}`].current) {
      // curent.onSearch vì cả ba tab hàm search đều là onSearch
      this[`ref${this.props.activeTab}`].current.onSearch(page, size);
    }
  };
  renderListHeader() {
    const {
      exportExel,
      onClickDownloadPdf,
      onHandleOpenSetupDialogModal,
      workingPriorities,
      wotkingGroups,
      workTypes,
      onClickOpenFormModal,
    } = this.props;
    const listIsEmpty = isNullOrEmpty(workingPriorities) && isNullOrEmpty(wotkingGroups) && isNullOrEmpty(workTypes);
    return (
      <div>
        <Row>
          <Col md="6" xs="6">
            <HeaderCardTitleAndZoom title="Cài đặt công việc" />
          </Col>
          <Col md="6" xs="6">
            <div className="d-flex" style={{ float: 'right' }}>
              <Button className="btn-primary" onClick={() => onClickOpenFormModal()}>
                <PlusOutlined /> Thêm mới
              </Button>
              <CustomBtn
                disabled={this.props.disableExcel}
                onHandleClick={() => {
                  exportExel();
                }}
              />

              <Button className="second-btn" onClick={(event) => onClickDownloadPdf()} disabled={listIsEmpty}>
                <FilePdfTwoTone style={{color: 'red'}}/>
              </Button>
              <Tooltip title="Cài đặt">
                <Button
                  className="second-btn"
                  onClick={onHandleOpenSetupDialogModal}
                >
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
    const { tabs, activeTab } = this.props;
    return (
      <div>
        <SetupDialog
          isShowModal={this.props.isShowSetupModal}
          screenName={tabs[activeTab].screenName}
          handleCloseModal={() => this.props.onHandleCloseSetupDialogModal()}
        />
      </div>
    );
  }

  renderListSearchForm() {
    const { onClickSearch, onClickOpenFormModal } = this.props;
    return (
      <WorkSettingSearchForm
        onClickSearch={onClickSearch}
        onClickOpenFormModal={onClickOpenFormModal}
        onClickChangePage={this.onClickChangePage}
      />
    );
  }

  renderTabs() {
    return (
      <Nav tabs>
        {this.props.tabs.map((tab, tabIndex) => (
          <NavItem key={tabIndex}>
            <NavLink
              active={this.props.activeTab === tabIndex}
              onClick={() => {
                this.props.setActiveTab(tabIndex, () => this.onClickChangePage());
              }}
            >
              {tab.name}
            </NavLink>
          </NavItem>
        ))}
      </Nav>
    );
  }

  renderTabPanes() {
    const props = [{}, {}];
    return (
      <TabContent activeTab={this.props.activeTab}>
        {this.props.tabs.map((tab, tabIndex) => (
          <TabPane key={tabIndex} tabId={tabIndex}>
            <tab.component {...this.props} {...props[tabIndex]} ref={this[`ref${tabIndex}`]} />
          </TabPane>
        ))}
      </TabContent>
    );
  }

  renderPagination() {
    const pagination = this.props[TAB_INFOS[this.props.activeTab]?.paginationName];
    return (
      <Row>
        <Col sm={12}>
          <InputGroup className={headerPaging}>
            <CustomizePaginationNew
              onChange={(page, pageSize) => this.onClickChangePage(page, pageSize)} 
              onShowSizeChange={(page, pageSize) => this.onClickChangePage(page, pageSize)}
              {...pagination} 
            />
          </InputGroup>
        </Col>
      </Row>
    )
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
                {this.renderSetupDialog()}
                {this.renderListSearchForm()}
                {this.renderTabs()}
                {this.renderTabPanes()}
                {this.renderPagination()}
              </CardBody>
            </Card>
          </Col>
        </Row>
      </div>
    );
  }
}

WorkSetting.propTypes = {
  onClickDownloadPdf: PropTypes.func,
  onHandleOpenSetupDialogModal: PropTypes.func,
  exportExel: PropTypes.func
};

export default WorkSetting;
