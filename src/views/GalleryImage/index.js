import React from 'react';
import Viewer from 'react-viewer';
import PropTypes from 'prop-types';

import './style.css';

export default class GalleryImage extends React.PureComponent {
  constructor() {
    super();

    this.state = {
      loading: false,
      currentImg: null
    };
  }

  componentDidMount() {
    this.setState({
      loading: true
    });
    // this.fixViewerInterval = setInterval(() => {
    //   this.setState({ fixViewer: true });
    // }, 3000);
  }

  onBlank() {
    if (this.state.currentImg?.alt?.includes('.pdf')) {
      window.open(this.state.currentImg?.alt ?? this.props?.images?.[0]?.alt, '_blank');
    } else {
      if (!this.state.currentImg && this.props?.images?.[0]?.alt?.includes('.pdf')) {
        window.open(this.props?.images?.[0]?.alt, '_blank');
      } else return;
    }
  }

  render() {
    const { onClose } = this.props;
    const images =
      this.props.images && this.props.images?.length > 0 ? this.props.images : [{ src: `/assets/img/empty.png` }];
    return (
      <div id="viewerContainer" style={{ width: '764px', height: '700px' }} className="viewerContainer">
        <Viewer
          defaultScale={1.2}
          drag={false}
          scalable={false}
          visible={true}
          onClose={onClose}
          images={images}
          container={document.getElementById('viewerContainer')}
          onMaskClick={(e) => this.onBlank()}
          onChange={(activeImage) => this.setState({ currentImg: activeImage })}
        />
      </div>
    );
  }
}

GalleryImage.propTypes = { onClose: PropTypes.func, images: PropTypes.array };
