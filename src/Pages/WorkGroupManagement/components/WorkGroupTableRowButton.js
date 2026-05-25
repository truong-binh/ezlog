// import library
import React, { Component, Fragment } from 'react';
import { Link } from 'react-router-dom';
import { Button } from 'reactstrap';
import PropTypes from 'prop-types';
// import custom components
import DeletePopConfirm from 'views/DeletePopConfirm/DeletePopConfirm';
import { InfoCircleOutlined, EditOutlined } from '@ant-design/icons';

class WorkGroupTableRowButton extends Component {
  onClickOpenEditModal = (data) => {
    return this.props.onClickOpenEditModal(data);
  };

  onClickDelete = (data) => {
    this.props.onClickDelete(data);
  };

  render() {
    const { data } = this.props;
    return (
      <Fragment>
        <div className='action-btn'>
          <Link
          to={{
            pathname: `/management/works`,
            search: `?workGroupId=${data.Id}`,
            state: { ...data }
          }}
          style={{ textDecoration: 'none' }}
        >
          <Button className="button-action">
            <InfoCircleOutlined/>
          </Button>
        </Link>
        <Button className="button-action" onClick={() => this.onClickOpenEditModal(data)}>
          <EditOutlined/>
        </Button>

        <DeletePopConfirm
          onOk={() => this.onClickDelete(data)}
          onCancel={() => {}}
          disabled={data.IsDefault}
          confirmTitle={'Thông báo'}
          okText={'Xóa'}
          cancelText={'Hủy'}
          okIcon={'fa fa-check'}
          cancelIcon={'fa fa-times'}
          className="button-action"
        />
        </div>
      </Fragment>
    );
  }
}

WorkGroupTableRowButton.propTypes = {
  data: PropTypes.object,
  onClickOpenEditModal: PropTypes.func,
  onClickDelete: PropTypes.func
};

export default WorkGroupTableRowButton;
