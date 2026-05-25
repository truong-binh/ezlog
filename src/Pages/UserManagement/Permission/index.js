import React from 'react';
import { connect } from 'react-redux';
import { toast, ToastContainer } from 'react-toastify';
import {
  // Button,
  Card,
  CardBody,
  CardHeader,
  Col,
  Row
  // Modal,
  // ModalBody,
  // ModalHeader,
  // InputGroup,
  // InputGroupAddon,
  // Input
} from 'reactstrap';
import { fetchGroupPermissions } from 'actions/groupAction';
import { TIME_SHOW_ALERT_MESS } from 'const/common';

import { dataPermission } from './data';
import ListPermision from './ListPermision';
import TreeViewPermision from './TreeView';
class PermissionTab extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      //treePermission: dataPermission,
      permissions: this.getpermission()
    };
    this.getpermission();
  }

  componentWillReceiveProps(nextProps) {
    if (this.props.group.Id !== nextProps.group.Id) {
      this.props.fetchGroupPermissions(nextProps.group.Id).catch((error) => {
        toast.error(this.props.alertMessage, {
          containerId: 'groupPermissionNotificationToast',
          autoClose: TIME_SHOW_ALERT_MESS
        });
      });
    }
  }

  getpermission() {
    let permissions = [];
    dataPermission.map((item) => {
      return item.permissions.map((permission) => {
        return (permissions = [...permissions, permission]);
      });
      //permissions.push(item.permissions.slice())
    });
    return permissions;
  }

  render() {
    return (
      <div>
        {/* {this.showAlert()} */}
        <ToastContainer
          enableMultiContainer
          containerId={'groupPermissionNotificationToast'}
          position={toast.POSITION.TOP_CENTER}
        />
        <Row>
          <Col xl={12}>
            <Card>
              <CardHeader>
                <i className="fa fa-align-justify"></i>Quản lý phân quyền
              </CardHeader>
              <CardBody>
                <Row>
                  <Col md={3}>
                    <TreeViewPermision {...this.props} />
                  </Col>
                  <Col md={9}>
                    <ListPermision {...this.props} />
                  </Col>
                </Row>
              </CardBody>
            </Card>
          </Col>
        </Row>
      </div>
    );
  }
}

function mapStateToProps(state) {
  return {
    // permissions: state.groupStore.permissions
  };
}

export default connect(mapStateToProps, { fetchGroupPermissions })(PermissionTab);

// export default PermissionTab;
