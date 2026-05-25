import React, { PureComponent } from 'react';
import Gallery from 'react-grid-gallery';
import _ from 'lodash';
import PropTypes from 'prop-types';
import CustomizePagination from 'views/CustomizePagination/CustomizePagination';

import './style.css';

/* 2021/08/03 HuongPT Create ImageGallerySelect */
export class ImageGallerySelect extends PureComponent {
  constructor(props) {
    super(props);
    this.state = {
      images: this.props.images || [],
      selectAllChecked: false,
      // useProps: this.props.useProps ?? true,
      currentPage: 1,
      imageSelected: this.props.imageSelected || []
    };
    this.onSelectImage = this.onSelectImage.bind(this);
    this.getSelectedImages = this.getSelectedImages.bind(this);
    this.onClickSelectAll = this.onClickSelectAll.bind(this);
    this.pagination = React.createRef();
  }

  componentDidMount() {
    if (this.props.pagination && this.props.pagination.totalPage > 1) {
      this.props.didMountFunc();
    }
    this.updateStateImageFromProps();
    // const selectAllChecked = this.allImagesSelected(this.state.images);
    // this.setState({ selectAllChecked });
  }

  updateStateImageFromProps(imagesList = this.state.images) {
    var images = imagesList.slice();
    const imageSelected = this.state.imageSelected || this.props.imageSelected;
    images.forEach((img) => {
      const isSelected = imageSelected.find((item) => item.name === img.name) ? true : false;
      img.isSelected = isSelected;
    });
    const selectAllChecked = this.allImagesSelected(images);
    this.setState({ selectAllChecked, images });
  }
  componentWillReceiveProps(nextProps) {
    if (nextProps.images !== this.props.images) {
      this.updateStateImageFromProps(nextProps.images);
    }
  }

  allImagesSelected(images) {
    var f = images.filter(function(img) {
      return img.isSelected == true;
    });
    return f.length == images.length && images.length;
  }

  onSelectImage(index, image) {
    const imagesList = this.state.images;
    var images = imagesList.slice();
    var img = images[index];
    if (img.hasOwnProperty('isSelected')) img.isSelected = !img.isSelected;
    else img.isSelected = true;

    this.setState({
      images: images
    });
    // if (this.props.onChangeImage) {
    //   this.props.onChangeImage(images);
    // }
    const fieldId = this.props.fieldId ?? null;
    const imageSelected = img.isSelected
      ? [...this.state.imageSelected, img]
      : this.state.imageSelected.filter((item) =>
          fieldId && item[fieldId] ? item[fieldId] !== img[fieldId] : item.name !== img.name
        );
    this.setState({ imageSelected });

    if (this.props.onChangeImageSelectList) {
      this.props.onChangeImageSelectList(imageSelected);
    }
    if (this.allImagesSelected(images)) {
      this.setState({
        selectAllChecked: true
      });
    } else {
      this.setState({
        selectAllChecked: false
      });
    }
  }

  getSelectedImages() {
    var selected = [];
    const images = this.state.images;
    for (var i = 0; i < images.length; i++) if (images[i].isSelected == true) selected.push(i);
    return selected;
  }

  onClickSelectAll() {
    var selectAllChecked = !this.state.selectAllChecked;
    this.setState({
      selectAllChecked: selectAllChecked
    });

    const imagesList = this.state.images;
    var images = imagesList.slice();
    if (selectAllChecked) {
      for (let i = 0; i < this.state.images.length; i++) images[i].isSelected = true;
    } else {
      for (let j = 0; j < this.state.images.length; j++) images[j].isSelected = false;
    }

    this.setState({
      images: images
    });
    // if (this.props.onChangeImage) {
    //   this.props.onChangeImage(images);
    // }
    let imageSelected = [...this.state.imageSelected, ...images];
    imageSelected = imageSelected.filter((item) => item.isSelected);
    // console.log('imageSelected', imageSelected);
    imageSelected = _.uniqBy(imageSelected, 'name');
    this.setState({ imageSelected });

    if (this.props.onChangeImageSelectList) {
      this.props.onChangeImageSelectList(imageSelected);
    }
  }

  getCurrentPage = () => {
    const currentPage = this.state.currentPage;
    return currentPage;
  };

  onChangePage = (currentPage) => {
    this.setState({
      currentPage
    });
    if (this.props.onChangePage) {
      this.props.onChangePage(currentPage);
    }
  };
  render() {
    const styleCheckbox = {
      color: this.state.selectAllChecked ? '#4285f4' : 'rgba(0,0,0,0.54)',
      cursor: 'pointer',
      fontSize: 20
    };
    const images = this.state.images;
    const { pagination, className } = this.props;
    return (
      <div className={className ? className : ''}>
        {this.props?.renderCustomeHearder ? this.props?.renderCustomeHearder() : null}
        <div style={{ marginBottom: 10, display: 'inline-block', cursor: 'pointer' }} onClick={this.onClickSelectAll}>
          {images?.length ? (
            <div>
              <i className="fas fa-check-circle" style={styleCheckbox}></i>
              <span
                style={{
                  marginLeft: 8
                }}
              >
                Chọn tất cả
              </span>
            </div>
          ) : null}
        </div>

        {/* <div
          style={{
            padding: '2px',
            color: '#666'
          }}
        >
          Selected images: {this.getSelectedImages().toString()}
        </div> */}
        <div
          style={{
            display: 'block',
            minHeight: '1px',
            width: '100%',
            border: '1px solid #ddd',
            overflow: 'auto'
          }}
        >
          <Gallery images={images} onSelectImage={this.onSelectImage} showLightboxThumbnails={true} />
        </div>
        {pagination && pagination.totalPage > 1 ? (
          <div
            className="row"
            style={{
              justifyContent: 'center'
            }}
          >
            <CustomizePagination
              ref={this.pagination}
              pageSize={pagination.pageSize}
              defaultCurrent={1}
              // total={dataSource.length}
              {...pagination}
              total={pagination.totalRecord}
              current={this.getCurrentPage()}
              onChange={this.onChangePage}
            />
          </div>
        ) : null}
      </div>
    );
  }
}

ImageGallerySelect.propTypes = {
  images: PropTypes.arrayOf(
    PropTypes.shape({
      src: PropTypes.string.isRequired,
      thumbnail: PropTypes.string.isRequired,
      srcset: PropTypes.array,
      caption: PropTypes.oneOfType([PropTypes.string, PropTypes.element]),
      thumbnailWidth: PropTypes.number.isRequired,
      thumbnailHeight: PropTypes.number.isRequired,
      isSelected: PropTypes.bool
    })
  ).isRequired,
  onChangeImageSelectList: PropTypes.func,
  onChangeImage: PropTypes.func,
  useProps: PropTypes.bool // use for synchronized state local and props// used for form
};
export default ImageGallerySelect;
