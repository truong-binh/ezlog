import React from 'react';
import { toast } from 'react-toastify';
import { TIME_SHOW_ALERT_MESS } from 'const/common';

import 'react-toastify/dist/ReactToastify.css';
const toastList = new Set();
const MAX_TOAST = 1;

const styleItem = {
  color: 'white',
  fontSize: 25
};

const config = {
  position: 'top-center',
  autoClose: TIME_SHOW_ALERT_MESS,
  hideProgressBar: false,
  closeOnClick: true,
  pauseOnHover: true,
  draggable: true
};

class CustomAlert extends React.PureComponent {
  //   constructor(props) {
  //     super(props);
  //   }

  Notify(type, value) {
    switch (type) {
      case 'success':
        if (toastList.size < MAX_TOAST) {
          const id = toast.info(this.renderIntemAlert(value), {
            ...config,
            onClose: () => toastList.delete(id)
          });
          toastList.add(id);
        }
        break;

      case 'error':
        if (toastList.size < MAX_TOAST) {
          const id = toast.error(this.renderIntemAlert(value), {
            ...config,
            onClose: () => toastList.delete(id)
          });
          toastList.add(id);
        }
        break;
      default:
        return null;
    }
  }

  renderIntemAlert(message) {
    return (
      <React.Fragment>
        <i
          className={this.props.type === 'success' ? 'fa fa-check' : 'fa fa-exclamation-triangle'}
          style={styleItem}
        ></i>
        <span> {message}</span>
      </React.Fragment>
    );
  }

  componentDidMount() {
    this.Notify(this.props.type, this.props.message);
  }
  render() {
    return <div>{/* <ToastContainer enableMultiContainer={false} /> */}</div>;
  }
}

export default CustomAlert;
