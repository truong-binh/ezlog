import React, { Fragment } from 'react';

import './Tag.css';

class Tag extends React.PureComponent {
  constructor(props) {
    super(props);
    this.state = {
      onHover: false
    };
  }

  onHover = (value) => {
    this.setState({ onHover: value });
  };

  onCloseTag = () => {
    this.props.handleCloseTag(this.props.value, this.props.index);
  };

  render() {
    let hoverClassname = '';
    const isHover = this.state.onHover;
    const isValid = !this.props.isValidFormat || this.props.isValidFormat(this.props.value);
    if (isHover && isValid) {
      hoverClassname = 'tag-hover-normal';
    } else if (isHover && !isValid) {
      hoverClassname = 'tag-hover-error';
    } else if (!isHover && isValid) {
      hoverClassname = 'tag-normal';
    } else {
      hoverClassname = 'tag-error';
    }
    return (
      <Fragment>
        <span
          className={`tag ${hoverClassname}`}
          onMouseEnter={(event) => this.onHover(true)}
          onMouseLeave={(event) => this.onHover(false)}
        >
          {this.props.formatValue ? this.props.formatValue(this.props.value) : this.props.value}
          <span className={`close-tag ${this.state.onHover ? 'close-tag-hover' : ''}`} onClick={this.onCloseTag}>
            {isHover ? '' : 'x'}
          </span>
        </span>
      </Fragment>
    );
  }
}

export default Tag;
