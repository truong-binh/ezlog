import React from 'react';
import { connect } from 'react-redux';
import { Button, Col, FormGroup, Modal, ModalBody, ModalHeader, Row } from 'reactstrap';
import Label from 'reactstrap/lib/Label';
import {
  fetchImageEmail,
  fetchTemplateEmail,
  setCloseSelectImageModal,
  setLoadingEmail,
  setOpenSelectImageModal
} from 'actions';
import { normalizeToOptions } from 'commons/SelectUtils';
import { convertFilesToBase64, retrieveFormValues } from 'commons/utils';
import { required } from 'commons/ValidateType';
import { doEmailHasCorrectFormat } from 'commons/ValidateUtils';
import { Field, Form, reduxForm } from 'redux-form';
import { OverlayWrapper } from 'views/ConditionalWrapper';
import renderField from 'views/CustomInput/ValidateField';
import renderTagsInput from 'views/FormComponent/renderTagsInput';
import renderTextEditors from 'views/FormComponent/renderTextEdittors';
import SearchableSelectInput from 'views/FormComponent/SearchableSelectInput';
import ImageGallerySelect from 'views/ImageGallerySelect/ImageGallerySelect';

import './style.css';

/* 2021/08/03 HuongPT Create Email Form */
class EmailForm extends React.PureComponent {
  constructor(props) {
    super(props);
    this.state = {};

    this.uploadFile = React.createRef();
    this.uploadImage = React.createRef();
  }
  componentDidMount() {
    this.props.fetchTemplateEmail();
    if (this.props.urlGetImage) {
      this.props.fetchImageEmail(this.props.urlGetImage);
    }
  }

  // componentWillReceiveProps(nextProps) {
  //   if (this.props.images !== nextProps.images) {
  //     this.props.change('images', nextProps.images);
  //   }
  // }

  onChangeUploadFile = (event) => {
    const files = (this.props.formData.AttachFile || []).concat(...event.target.files);
    this.props.change('AttachFile', files);
  };

  onClickRaiseButton = (item) => {
    this.uploadFile.click();
  };

  onClickReset = () => {
    this.props.reset();
    this.props.change('images', this.props.images);
  };

  onClickRemoveFile = (index) => {
    let files = this.props.formData.AttachFile;
    files = index === 0 ? files.slice(index + 1) : files.slice(0, index).concat(files.slice(index + 1));
    this.props.change('AttachFile', files);
  };

  renderFileListInfo = (data, onClickRemove, keyText) => {
    // console.log('keyText', data);
    if (!data || !data.length) return null;
    return (
      <>
        {data.map((file, index) => {
          return (
            <div key={keyText + index} className="name-file">
              {file?.name ? file.name : file}{' '}
              <span className="button-delete-file" onClick={() => onClickRemove(index)}>
                <i className="fas fa-trash-alt"></i>
              </span>
            </div>
          );
        })}
      </>
    );
  };

  handlePreSubmit = async (payload) => {
    this.props.setLoadingEmail();
    let Attachments = [];
    // image from server
    payload.AttachmentUrls = payload?.AttachmentImages?.map((image) => image.urlOrigin) || [];
    // convert file to base64
    convertFilesToBase64(payload.AttachFile).then((data) => {
      Attachments = data.map((item) => item.value);
      payload.AttachmentsString = Attachments;
      payload.FileNames = payload.AttachFile?.map((item) => item.name) || [];
      // add to payload if have default file
      if (payload?.fileDefaultInfo) {
        payload.FileNames.unshift(payload.fileDefaultInfo.name);
        payload.AttachmentsString.unshift(payload.fileDefaultInfo.fileBase64);
      }
      // submit
      // setTimeout(() => {
      this.props.onHandleSubmit(payload);
      // }, 1000);
    });
    // update to payload
  };

  onClickRemoveFileDefault = () => {
    this.props.change('fileDefaultInfo', null);
  };

  renderSelectImage() {
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row className="mt-1">
            <Col sm={12} md={12} lg={12} xl={8}></Col>
            <Col sm={12} md={12} lg={12} xl={4}>
              <Modal
                backdrop='static'
                isOpen={this.props.isOpenSelectImageFormModal}
                toggle={() => this.props.setCloseSelectImageModal()}
                className={'modal-primary modal-lg email-modal-image'}
              >
                <ModalHeader toggle={() => this.props.setCloseSelectImageModal()}>Chọn ảnh</ModalHeader>
                <ModalBody>
                  <ImageGallerySelect
                    // images={IMAGES}
                    images={this.props.images}
                    imageSelected={this.props.formData.AttachmentImages}
                    onChangeImageSelectList={this.onChangeImageSelectList}
                    // onChangeImage={(images) => {
                    //   this.onChangeImage(images);
                    // }}
                    renderCustomeHearder={this.props.renderCustomeHearder ? this.props.renderCustomeHearder : null}
                    onChangePage={this.props.onChangePageSelectImage}
                    pagination={this.props.paginationImage}
                    didMountFunc={() => this.props.onChangePageSelectImage(1)}
                    className="email-image-select"
                  />
                </ModalBody>
              </Modal>
            </Col>
          </Row>
        </Col>
      </Row>
    );
  }

  onChangeImageSelectList = (images) => {
    this.props.change('AttachmentImages', images);
  };
  // onChangeImage = (images) => {
  //   this.props.change('images', images);
  // };
  onClickRemoveImage = (index) => {
    let images = this.props.formData.AttachmentImages;
    images = index === 0 ? images.slice(1) : images.slice(0, index).concat(images.slice(index + 1));
    this.props.change('AttachmentImages', images);
  };

  onChangeTemplate = (value) => {
    this.props.change('HtmlPart', value?.MailTemplateContent);
  };

  render() {
    const {
      handleSubmit,
      onHandleSubmit,
      invalid,
      formLoading,
      pristine,
      submitting,
      formData,
      isRenderSelectImageButton,
      images,
      isRenderSelectTemplate,
      alwayRenderButtonImage
    } = this.props;
    const isRenderAttachImage = isRenderSelectImageButton && images && images.length;
    return (
      <OverlayWrapper active={formLoading}>
        <Form onSubmit={handleSubmit(this.handlePreSubmit)}>
          <Row form className="email-form">
            <Col lg={2} md={2} sm={4}>
              <Label>Người nhận:</Label>
            </Col>
            <Col>
              <Field
                type="email"
                name="Tos"
                component={renderTagsInput}
                placeholder="Nhập địa chỉ email"
                isValidFormat={doEmailHasCorrectFormat}
                // append="Cc Bcc"
                validate={[required]}
              />
            </Col>
          </Row>
          <Row form className="email-form">
            <Col lg={2} md={2} sm={4}>
              <Label>Chủ đề:</Label>
            </Col>
            <Col>
              <Field type="text" name="Subject" component={renderField} label="Nhập chủ đề" />
            </Col>
          </Row>

          {isRenderSelectTemplate ? (
            <Row form className="email-form">
              <Col lg={2} md={2} sm={4}>
                <Label>Chọn mẫu:</Label>
              </Col>
              <Col>
                <Field
                  type="select"
                  name="Template"
                  component={SearchableSelectInput}
                  placeholder="Chọn mẫu email"
                  options={this.props?.templates}
                  onChange={this.onChangeTemplate}
                  isClearable
                />
              </Col>
            </Row>
          ) : null}

          <FormGroup className="email-form">
            <Label>Nội dung:</Label>
            <Field type="text" name="HtmlPart" component={renderTextEditors} placeholder="Nhập nội dung" />
          </FormGroup>

          <div className="email-file-attach">
            {this.props.formData?.fileDefaultInfo ? (
              <div className="name-file">
                {this.props.initialValues?.fileDefaultInfo?.name}{' '}
                <span className="button-delete-file" onClick={() => this.onClickRemoveFileDefault()}>
                  <i className="fas fa-trash-alt"></i>
                </span>
              </div>
            ) : null}

            {this.renderFileListInfo(formData.AttachFile, this.onClickRemoveFile, 'file')}
            {this.renderFileListInfo(formData.AttachmentImages, this.onClickRemoveImage, 'image')}
          </div>
          <FormGroup>
            <Button
              color="primary"
              onClick={handleSubmit((values) => this.handlePreSubmit(values))}
              disabled={invalid || submitting || pristine || formLoading}
            >
              Gửi thư
            </Button>
            <Button onClick={this.onClickRaiseButton}>
              <input
                hidden
                type="file"
                ref={(ref) => (this.uploadFile = ref)}
                onChange={this.onChangeUploadFile}
                multiple
              />
              <i className="fas fa-paperclip"></i>
            </Button>

            {isRenderAttachImage || alwayRenderButtonImage ? (
              <Button onClick={this.props.setOpenSelectImageModal}>
                <i className="fas fa-image"></i>
              </Button>
            ) : null}

            {/* <Button onClick={() => this.onClickReset()}>
              <i class="fas fa-eraser"></i>
            </Button> */}
          </FormGroup>
          {this.renderSelectImage()}
        </Form>
      </OverlayWrapper>
    );
  }
}

const mapStateToProps = (state, props) => ({
  ...props,
  ...state.EmailStore,
  // initialValues: state.EmailStore.email,
  initialValues: {
    // Tos: ['huongvp98@gmail.com'],
    Subject: '',
    AttachFile: [],
    ...state.EmailStore.email,
    AttachmentImages: [],
    images: []
  },
  formData: retrieveFormValues(state, 'MailForm'),
  templates: normalizeToOptions(state.EmailStore.templates, 'MailTemplateName')
});

const mapDispatchToProps = {
  // onHandleSubmit: sendEmail,
  setLoadingEmail,
  setOpenSelectImageModal,
  setCloseSelectImageModal,
  fetchImageEmail,
  fetchTemplateEmail
};
// EmailForm.propTypes = {
//   images: PropTypes.arrayOf(
//     PropTypes.shape({
//       src: PropTypes.string.isRequired,
//       thumbnail: PropTypes.string.isRequired,
//       srcset: PropTypes.array,
//       caption: PropTypes.oneOfType([PropTypes.string, PropTypes.element]),
//       thumbnailWidth: PropTypes.number.isRequired,
//       thumbnailHeight: PropTypes.number.isRequired,
//       isSelected: PropTypes.bool
//     })
//   ),
//   onHandleSubmit: PropTypes.func,
//   isRenderSelectImageButton: PropTypes.bool,
//   isRenderSelectTemplate: PropTypes.bool,
//   urlGetImage : PropTypes.string
// };

export default connect(mapStateToProps, mapDispatchToProps)(reduxForm({ form: 'MailForm' })(EmailForm));
