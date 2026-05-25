import React from 'react';
import { connect } from 'react-redux';
import { toast, ToastContainer } from 'react-toastify';
import { Card, CardBody, CardHeader, Col, Form, FormGroup, Input, Label, Row } from 'reactstrap';
import { fetchGroup, newGroup } from 'actions/groupAction';
import { TIME_SHOW_ALERT_MESS } from 'const/common';
import HearderCardTitleAndZoom from 'containers/HeaderCardTitleAndZoom';
import UserAndPemissionTab from 'Pages/UserManagement/UserAndPemissionTab';
import { OverlayWrapper } from 'views/ConditionalWrapper';

import 'react-toastify/dist/ReactToastify.css';

class DetailForm extends React.Component {
  componentDidMount() {
    const groupId = this.props.match.params.groupId;
    // const listPassedGroup = this.props.location.state;

    this.props.fetchGroup(groupId).catch((error) => {
      this.toastError();
    });
  }

  componentWillUnmount() {
    this.props.newGroup();
  }

  toastError = () => {
    toast.error(this.props.alertMessage, { containerId: 'notificationToast', autoClose: TIME_SHOW_ALERT_MESS });
  };
  toastSuccess = () => {
    toast.info(this.props.alertMessage, { containerId: 'notificationToast', autoClose: TIME_SHOW_ALERT_MESS });
  };

  valueOrEmpty(value) {
    if (!value) return '';
    return value;
  }

  renderGroupDetailInfo() {
    const group = this.props.group;
    return (
      <Row>
        <Col lg={12} md={12} sm={12}>
          <Form>
            <Row>
              <Col>
                <FormGroup>
                  <Label for="GroupName">Tên nhóm</Label>
                  <Input type="text" disabled value={this.valueOrEmpty(group.GroupName)} />
                </FormGroup>
              </Col>
              <Col>
                <FormGroup>
                  <Label for="Abbr">Tên ngắn gọn</Label>
                  <Input type="text" disabled value={this.valueOrEmpty(group.Abbr)} />
                </FormGroup>
              </Col>
            </Row>
            <Row>
              <Col>
                <FormGroup>
                  <Label for="Description">Mô tả</Label>
                  <Input type="textarea" disabled value={this.valueOrEmpty(group.Description)} />
                </FormGroup>
              </Col>
            </Row>
            <Row>
              <Col>
                <FormGroup>
                  <Label for="CreatedBy">Người tạo</Label>
                  <Input type="text" disabled value={this.valueOrEmpty(group.CreatedBy)} />
                </FormGroup>
              </Col>
              <Col>
                <FormGroup>
                  <Label for="CreatedDate">Ngày tạo</Label>
                  <Input type="datetime-local" disabled value={this.valueOrEmpty(group.CreatedDate).slice(0, 19)} />
                </FormGroup>
              </Col>
            </Row>
            <Row>
              <Col>
                <FormGroup>
                  <Label for="ModifiedBy">Người sửa</Label>
                  <Input type="text" disabled value={this.valueOrEmpty(group.ModifiedBy)} />
                </FormGroup>
              </Col>
              <Col>
                <FormGroup>
                  <Label for="ModifiedDate">Ngày sửa</Label>
                  <Input type="datetime-local" disabled value={this.valueOrEmpty(group.ModifiedDate).slice(0, 19)} />
                </FormGroup>
              </Col>
            </Row>
          </Form>
        </Col>
      </Row>
    );
  }

  renderUserAndPermissionTab() {
    return (
      <OverlayWrapper active={this.props.userAndPermissionLoading}>
        <Row>
          <Col lg={12} md={12} sm={12}>
            <UserAndPemissionTab
              group={this.props.group}
              toastError={this.toastError}
              toastSuccess={this.toastSuccess}
            />
          </Col>
        </Row>
      </OverlayWrapper>
    );
  }

  render() {
    // const value = this.props.location.state;
    // console.log('detail value', value);

    return (
      <div>
        {/* {this.showAlert()} */}
        <ToastContainer enableMultiContainer containerId={'notificationToast'} position={toast.POSITION.TOP_CENTER} />

        <OverlayWrapper active={this.props.detailLoading}>
          <Row>
            <Col xl={12}>
              <Card>
                <CardHeader>
                  <HearderCardTitleAndZoom title="Chi tiết nhóm" />
                </CardHeader>
                <CardBody>
                  {/* render edit modal */}
                  {this.renderGroupDetailInfo()}
                  <hr />
                  {/* header table */}
                  {this.renderUserAndPermissionTab()}
                </CardBody>
              </Card>
            </Col>
          </Row>
        </OverlayWrapper>
      </div>
    );
  }
}

function mapStateToProps(state) {
  return {
    detailLoading: state.groupStore.detailLoading,
    userAndPermissionLoading: state.groupStore.groupUsersLoading || state.groupStore.groupPermissionsLoading,
    group: state.groupStore.group,
    showMessage: state.groupStore.showMessage,
    alertMessage: state.groupStore.alertMessage,
    messageType: state.groupStore.messageType
  };
}

export default connect(mapStateToProps, { fetchGroup, newGroup })(DetailForm);
