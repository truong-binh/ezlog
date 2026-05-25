import React, { Fragment } from 'react';

import Tag from './Tag';

class Tags extends React.PureComponent {
  handleCloseTag = (tag, index) => {
    this.props.handleCloseTag(tag, index);
  };

  render() {
    const tags = this.props.value;
    // console.log('Tags render', tags);
    return (
      <Fragment>
        {tags.map((tag, index) => {
          return (
            <Tag
              key={index}
              value={tag}
              index={index}
              handleCloseTag={this.handleCloseTag}
              isValidFormat={this.props.isValidFormat}
              formatValue={this.props.formatValue}
            />
          );
        })}
      </Fragment>
    );
  }
}

export default Tags;
