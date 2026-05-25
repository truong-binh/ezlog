import React, { Component } from 'react';
import { connect } from 'react-redux';
import { toast,ToastContainer } from 'react-toastify';
import { changePassword } from 'actions/changePasswordAction';

import ChangePasswordForm from './form';

class ChangePassword extends Component {
  constructor(props) {
    super(props);
    this.toast = null;
  }
  onHandleSubmit = values => {
    this.props.changePassword(values)
    .then(res => {
      this.toastSuccess();
      this.props.history.push('/change-password-success');
    })
    .catch(err => {
      this.toastError();
    })
  }

  toastSuccess = () => {
    if (this.toast) {
      toast.dismiss(this.toast);
    }
    this.toast = toast.info(this.props.alertMessage, {containerId: 'notificationToast'});
  }

  toastError = () => {
    if (this.toast) {
      toast.dismiss(this.toast);
    }
    this.toast = toast.error(this.props.alertMessage, {containerId: 'notificationToast'});
  }

  render() {
    return (
      <div>
        <ToastContainer containerId={'notificationToast'} position={toast.POSITION.TOP_CENTER} />
        <ChangePasswordForm onHandleSubmit={this.onHandleSubmit}></ChangePasswordForm>
      </div>
    );
  }
}

function mapStateToProps(state) {
  return {
    ...state.changePasswordStore
  };
}

export default connect(mapStateToProps, { changePassword })(ChangePassword);