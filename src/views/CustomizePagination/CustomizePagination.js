import React, { PureComponent } from 'react';
import { Pagination, PaginationItem, PaginationLink } from 'reactstrap';
import PropTypes from 'prop-types';

const propTypes = {
  total: PropTypes.number,
  pageSize: PropTypes.number,
  current: PropTypes.number,
  defaultCurrent: PropTypes.number,
  pageSizeOptions: PropTypes.array,
  onChange: PropTypes.func
};

const defaultProps = {
  total: 12,
  pageSize: 10,
  current: 1,
  defaultCurrent: 1,
  pageSizeOptions: ['10 items per page ']
};

class CustomizePagination extends PureComponent {
  constructor(props) {
    super(props);
    const { current, pageSize, total } = this.props;
    this.state = {
      current,
      pageSize,
      max: Math.floor(total / pageSize) + (total % pageSize === 0 ? 0 : 1)
    };
  }

  componentDidMount() {
    const { current, pageSize, defaultCurrent, total } = this.props;
    this.setState({
      current: current === undefined ? defaultCurrent : current,
      pageSize,
      max: Math.floor(total / pageSize) + (total % pageSize === 0 ? 0 : 1)
    });
  }

  handleChange(newVal) {
    this.setState({
      current: newVal
    });
    if (this.props.onChange) this.props.onChange(newVal);
  }

  arrayRender(min, max, current) {
    if (current < min || current > max) return [];
    var minFlag = min < current - 3;
    var maxFlag = max > current + 3;
    var returnedArr = [min];
    if (minFlag) {
      returnedArr.push(-1);
      for (let i = current - 2; i <= (current + 3 > max ? max - 1 : current + 2); i++) returnedArr.push(i);
    } else
      for (let i = current - 3 > 0 ? current - 2 : min + 1; i <= (current + 3 > max ? max - 1 : current + 2); i++)
        returnedArr.push(i);
    if (maxFlag) returnedArr.push(-1);
    if (max > min) returnedArr.push(max);
    // console.log('CustomizePagination returnedArr', returnedArr, min, max, current);
    const renderArr = returnedArr.map((e, i) => {
      return (
        <PaginationItem
          key={i}
          active={e === this.props.current}
          disabled={e === -1}
          onClick={() => (e === -1 ? undefined : this.handleChange(e))}
        >
          <PaginationLink disabled={this.props.current === e}> {e === -1 ? '...' : e} </PaginationLink>
        </PaginationItem>
      );
    });
    if (max > min) {
      renderArr.push(
        <PaginationItem
          key={-1}
          disabled={this.props.current >= max}
          onClick={() => {
            if (this.props.current < max) {
              this.handleChange(this.props.current + 1);
            }
          }}
        >
          <PaginationLink disabled={this.props.current >= max} next />
        </PaginationItem>
      );

      renderArr.unshift(
        <PaginationItem
          key={-2}
          disabled={this.props.current === 1}
          onClick={() => {
            if (this.props.current > 1) {
              this.handleChange(this.props.current - 1);
            }
          }}
        >
          <PaginationLink disabled={this.props.current <= 1} previous />
        </PaginationItem>
      );
    }

    return renderArr;
  }

  render() {
    const { pageSize, total } = this.props;
    const max = Math.floor(total / pageSize) + (total % pageSize === 0 ? 0 : 1);
    return <Pagination aria-label="Page navigation example">{this.arrayRender(1, max, this.props.current)}</Pagination>;
  }
}

CustomizePagination.propTypes = propTypes;
CustomizePagination.defaultProps = defaultProps;

export default CustomizePagination;
