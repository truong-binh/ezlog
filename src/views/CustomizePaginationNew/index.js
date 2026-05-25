import React, { PureComponent } from 'react';
import Select from 'react-select';
import { LoadingOutlined } from '@ant-design/icons';
import { getValue } from 'commons/SelectUtils';
import PropTypes from 'prop-types';

import { ConfigProvider, Pagination, Spin } from 'antd';

const propTypes = {
  totalRecord: PropTypes.number,
  pageSize: PropTypes.number,
  pageNo: PropTypes.number,
  onChange: PropTypes.func,
  loading: PropTypes.bool,
  currentRecord: PropTypes.number
};

const defaultProps = {
  totalRecord: 0,
  pageSize: 10,
  pageNo: 1,
  loading: false,
  currentRecord: 0
};

class CustomizePaginationNew extends PureComponent {
  constructor(props) {
    super(props);
    this.state = {
      current: props.pageNo || 1,
      pageSize: props.pageSize || 10
    };
  }

  componentDidUpdate(prevProps) {
    // Update state when props change
    if (prevProps.pageNo !== this.props.pageNo && this.props.pageNo !== this.state.current) {
      this.setState({ current: this.props.pageNo || 1 });
    }
    if (prevProps.pageSize !== this.props.pageSize && this.props.pageSize !== this.state.pageSize) {
      this.setState({ pageSize: this.props.pageSize || 10 });
    }
  }

  handleChange = (page, pageSize) => {
    this.setState({ 
      current: page, 
      pageSize: pageSize || this.state.pageSize 
    });
    
    if (this.props.onChange) {
      this.props.onChange(page, pageSize || this.state.pageSize);
    }
  };

  handleShowSizeChange = (current, size) => {
    this.setState({ 
      current: 1,
      pageSize: size 
    });
    
    if (this.props.onShowSizeChange) {
      this.props.onShowSizeChange(1, size);
    } else if (this.props.onChange) {
      this.props.onChange(1, size);
    }
  };

  render() {
    const { totalRecord, loading, currentRecord } = this.props;
    const { current, pageSize } = this.state;

    return (
      <>
        {loading ? (
          <Spin />
        ) : (
          <ConfigProvider locale={{ Pagination: { items_per_page: '/trang' } }}>
            <Pagination
              current={current}
              pageSize={pageSize}
              total={totalRecord}
              onChange={this.handleChange}
              onShowSizeChange={this.handleShowSizeChange}
              showSizeChanger
              showTotal={(total, range) =>
                `${range[0]}-${range[1]} của ${total} bản ghi`
              }
              pageSizeOptions={['10', '20', '50', '100']}
            />
          </ConfigProvider>
        )}
      </>
    );
  }
}

CustomizePaginationNew.propTypes = propTypes;
CustomizePaginationNew.defaultProps = defaultProps;

export default CustomizePaginationNew;