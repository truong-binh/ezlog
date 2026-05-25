// import library
import React, { Component,Fragment } from 'react';
import { Link } from 'react-router-dom';
import { Button } from 'reactstrap';
import PropTypes from 'prop-types';
// import custom components
import DeletePopConfirm from 'views/DeletePopConfirm/DeletePopConfirm';

class WorkingTableRowButton extends Component {
  onClickOpenEditModal = (data) => {
    return this.props.onClickOpenEditModal(data);
  };

  onClickDelete = (data) => {
    this.props.onClickDelete(data);
  };

  render() {
    const {
      data,
      location: { pathname }
    } = this.props;
    const trimPathname = pathname.replace(/\/$/, '');
    return (
      <Fragment>
        <Link
          to={{
            pathname: `${trimPathname}/${data.Id}`,
            state: { working: data }
          }}
          style={{ textDecoration: 'none' }}
          params={data}
        >
          <Button className="button-action mr-1" color="primary">
            <i className="fa fa-info-circle" aria-hidden="true"></i>
          </Button>
        </Link>
        <Button className="button-action mr-1" onClick={() => this.onClickOpenEditModal(data)} color="warning">
          <i className="fa fa-edit" aria-hidden="true"></i>{' '}
        </Button>

        <DeletePopConfirm
          onOk={() => this.onClickDelete(data)}
          onCancel={() => {}}
          button={{
            color: 'danger'
          }}
          confirmTitle={'Thông báo'}
          okText={'Xóa'}
          cancelText={'Hủy'}
          okIcon={'fa fa-check'}
          cancelIcon={'fa fa-times'}
          className="button-action"
        />
      </Fragment>
    );
  }
}

WorkingTableRowButton.propTypes = {
  data: PropTypes.object,
  onClickOpenEditModal: PropTypes.func,
  onClickDelete: PropTypes.func
};

export default WorkingTableRowButton;
