import React, { Component } from 'react';
import PropTypes from 'prop-types';

import Description from './Description';
import FileItems from './FileItems';
import PropertyItems from './PropertyItems';
import Title from './Title';

class WorkHistoryItem extends Component {
  renderTitle() {
    const { data } = this.props;
    return <Title data={data} />;
  }

  renderFiles() {
    const { data } = this.props;
    return <FileItems data={data} onClickDeleteFile={this.props.onClickDeleteFile} />;
  }

  renderPropertyChanged() {
    const { data } = this.props;
    return <PropertyItems data={data} />;
  }

  renderFilePreview() {
    const { data } = this.props;
    return <Description data={data} />;
  }

  renderComment() {
    const { data } = this.props;
    return <Description data={data} />;
  }
  render() {
    return (
      <div style={{ marginLeft: 14 }}>
        {this.renderTitle()}
        {this.renderFiles()}
        {this.renderPropertyChanged()}
        {/* {this.renderFilePreview()} */}
        {this.renderComment()}
      </div>
    );
  }
}

WorkHistoryItem.propTypes = {
  data: PropTypes.object
};

export default WorkHistoryItem;
