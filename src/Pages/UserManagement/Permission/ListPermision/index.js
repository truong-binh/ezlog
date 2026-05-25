import React, { Component } from 'react';
import { Fragment } from 'react';
import { connect } from 'react-redux';
import { toast, ToastContainer } from 'react-toastify';
// import { Link } from "react-router-dom";
import { Button, FormGroup, Label, Row, Table } from 'reactstrap';
import {
  changePermission,
  changePermissionRow,
  fetchGroupPermissions,
  updateTreePermission
} from 'actions/groupAction';
// import { findDirtyPermission } from '../../../../commons/groupPermissionUtils';
import { levelColor, TABLE_HEADER_BACKGROUND_COLOR, TABLE_HEADER_COLOR, TIME_SHOW_ALERT_MESS } from 'const/common';
import { IndentComponent } from 'views/IndentComponent';
// import { OverlayWrapper } from "../../../../commons/ConditionalWrapper";

class ListPermision extends Component {
  constructor(props) {
    super(props);
    this.state = {
      //permissions : this.props.listPermission
    };
  }

  handleSubmit = (event) => {
    // const dirtyPermission = findDirtyPermission(this.props.allPermissions);
    // console.log('handleSubmit', dirtyPermission, this.props.allPermissions);
    const treePermission = this.props.allPermissions;
    this.props
      .updateTreePermission(treePermission)
      .then((res) => {
        toast.info(this.props.alertMessage, {
          containerId: 'groupPermissionNotificationToast',
          autoClose: TIME_SHOW_ALERT_MESS
        });
        this.props
          .fetchGroupPermissions(this.props.group.Id)
          .then((res) => {})
          .catch((error) => {
            toast.error(this.props.alertMessage, {
              containerId: 'groupPermissionNotificationToast',
              autoClose: TIME_SHOW_ALERT_MESS
            });
          });
      })
      .catch((error) => {
        toast.error(this.props.alertMessage, {
          containerId: 'groupPermissionNotificationToast',
          autoClose: TIME_SHOW_ALERT_MESS
        });
      });
  };

  onChange(event, permission, fieldName) {
    // eslint-disable-next-line default-case
    console.log(permission, "child")
    const checked = event.target.checked;
    this.props.changePermission(checked, permission, fieldName);
  }

  onChangeRow(event, permission) {
    // eslint-disable-next-line default-case
    console.log(permission, "row")
    const checked = event.target.checked;
    this.props.changePermissionRow(checked, permission);
  }

  renderRows(permission, level) {
    // console.log('ListPermission renderRows', permission);
    const permissionBranches = permission.Branchs;
    const permissionHasChildren = Array.isArray(permissionBranches) && permissionBranches.length > 0;

    return permission.FunctionId ? (
      <Fragment key={permission.FunctionId}>
        <tr
          key={permission.FunctionId}
          style={
            level >= levelColor.length || !permissionHasChildren ? undefined : { backgroundColor: levelColor[level] }
          }
        >
          <th>
            <IndentComponent level={level} columnHasChildren={permissionHasChildren}>
              {permission.FunctionName}
            </IndentComponent>
          </th>
          <th>
            <FormGroup check>
              <Label check>
                <input
                  type="checkbox"
                  name={`all${permission.FunctionId}`}
                  checked={permission.AllowAll}
                  onChange={(event) => this.onChangeRow(event, permission)}
                />
              </Label>
            </FormGroup>
          </th>
          <td>
            <FormGroup check>
              <Label check>
                <input
                  type="checkbox"
                  name={`access${permission.FunctionId}`}
                  checked={permission.AllowAccess}
                  onChange={(event) => this.onChange(event, permission, 'AllowAccess')}
                />
              </Label>
            </FormGroup>
          </td>
          <td>
            <FormGroup check>
              <Label check>
                <input
                  type="checkbox"
                  name={`add${permission.FunctionId}`}
                  checked={permission.AllowAdd}
                  onChange={(event) => this.onChange(event, permission, 'AllowAdd')}
                />
              </Label>
            </FormGroup>
          </td>
          <td>
            <FormGroup check>
              <Label check>
                <input
                  type="checkbox"
                  name={`edit${permission.FunctionId}`}
                  checked={permission.AllowEdit}
                  onChange={(event) => this.onChange(event, permission, 'AllowEdit')}
                />
              </Label>
            </FormGroup>
          </td>
          <td>
            <FormGroup check>
              <Label check>
                <input
                  type="checkbox"
                  name={`delete${permission.FunctionId}`}
                  checked={permission.AllowDelete}
                  onChange={(event) => this.onChange(event, permission, 'AllowDelete')}
                />
              </Label>
            </FormGroup>
          </td>
          <td>
            <FormGroup check>
              <Label check>
                <input
                  type="checkbox"
                  name={`import${permission.FunctionId}`}
                  checked={permission.AllowImport}
                  onChange={(event) => this.onChange(event, permission, 'AllowImport')}
                />
              </Label>
            </FormGroup>
          </td>
          <td>
            <FormGroup check>
              <Label check>
                <input
                  type="checkbox"
                  name={`export${permission.FunctionId}`}
                  checked={permission.AllowExport}
                  onChange={(event) => this.onChange(event, permission, 'AllowExport')}
                />
              </Label>
            </FormGroup>
          </td>
          <td>
            <FormGroup check>
              <Label check>
                <input
                  type="checkbox"
                  name={`print${permission.FunctionId}`}
                  checked={permission.AllowPrint}
                  onChange={(event) => this.onChange(event, permission, 'AllowPrint')}
                />
              </Label>
            </FormGroup>
          </td>
        </tr>
        {permissionHasChildren
          ? permission.Branchs.map((childPermission) => {
              return this.renderRows(childPermission, level + 1);
            })
          : null}
      </Fragment>
    ) : null;
  }

  render() {
    const headerStyle = {
      className: 'text-center',
      style: {
        verticalAlign: 'middle',
        paddingTop: 0,
        paddingBottom: 0
      }
    };
    // console.log('ListPermission loading', this.props.loading);
    return (
      <Row>
        <ToastContainer
          enableMultiContainer
          containerId={'groupPermissionNotificationToast'}
          position={toast.POSITION.TOP_CENTER}
        />
        <Table bordered className="tableScroll">
          <thead>
            <tr
              style={{
                backgroundColor: TABLE_HEADER_BACKGROUND_COLOR,
                border: `1px solid #C8CED3`,
                color: `${TABLE_HEADER_COLOR}`
              }}
            >
              <th {...headerStyle}>Chức năng</th>
              <th {...headerStyle}>Chọn tất</th>
              <th {...headerStyle}>Được Xem</th>
              <th {...headerStyle}>Được Thêm</th>
              <th {...headerStyle}>Được Sửa</th>
              <th {...headerStyle}>Được Xóa</th>
              <th {...headerStyle}>Được nhập</th>
              <th {...headerStyle}>Được xuất</th>
              <th {...headerStyle}>Được In</th>
            </tr>
          </thead>
          <tbody>
            {/* {this.props.permissions !== undefined
              ? this.renderRows (this.props.permissionStore.data)
              : ''} */}
            {this.renderRows(this.props.permission, 1)}
          </tbody>
        </Table>
        <Button color="primary" disabled={this.props.pristine || this.props.submitting} onClick={this.handleSubmit}>
          <i className="fa fa-save"></i>&nbsp; <b>Cập nhật</b>
        </Button>
      </Row>
    );
  }
}
const mapStateToProps = (state) => ({
  pristine: state.groupStore.pristine,
  submitting: state.groupStore.submitting,
  allPermissions: state.groupStore.treePermissions,
  permission: state.groupStore.filteredPermissions,
  loading: state.groupStore.groupPermissionsLoading,
  alertMessage: state.groupStore.groupPermissionAlertMessage
});

export default connect(mapStateToProps, {
  changePermission,
  changePermissionRow,
  updateTreePermission,
  fetchGroupPermissions
})(ListPermision);
