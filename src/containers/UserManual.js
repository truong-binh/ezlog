import React from 'react';
import { connect } from 'react-redux';
import { Card, CardBody, CardSubtitle, Col, Modal, ModalBody, ModalHeader, Row } from 'reactstrap';
import { setCloseUserManualModal } from 'actions';
import imgSrc from 'assets/img/video-tutorial.png';

class UserManual extends React.PureComponent {
  constructor(props) {
    super(props);
    this.state = {
      Images: [],
      ImagesDefault: [
        {
          original: '/assets/img/empty.png',
          thumbnail: '/assets/img/empty.png'
        }
      ]
    };
  }

  closeBox = () => {
    this.props.closeModal();
  };
  render() {
    const { userManuals } = this.props;
    // const ImageSorted = _.sortBy(this.state.Images, ['index']) || [];
    return (
      <div>
        {/* <OverlayWrapper active = {this.state.isLoading}> */}
        <Modal
          backdrop="static"
          isOpen={this.props.isOpenFormModal}
          className={'modal-primary modal-lg ' + this.props.className}
        >
          <ModalHeader toggle={() => this.closeBox()}>Hướng dẫn sử dụng</ModalHeader>
          <ModalBody>
            {/* <div style={{ minHeight: 200 }}> */}
            {/* <ImageGallery
              items={ImageSorted || this.state.ImagesDefault}
              showPlayButton={true}
              showFullscreenButton={false}
              showBullets={true}
              showIndex={true}
              slideDuration={200}
            /> */}
            {/* </div> */}
            <Row>
              {userManuals.map((el, i) => (
                <Col key={i} className={`example-value${i}`}>
                  <a target="_blank" rel="noopener noreferrer" href={el.Url} style={{ color: 'black' }}>
                    <Card className="text-center examples">
                      <div className="row justify-content-center">
                        <img src={imgSrc} alt="Avatar" width={100} height="auto" />
                      </div>
                      <CardBody>
                        <CardSubtitle tag="h6" className={`mb-2 text-center`}>
                          {el.ScreenPartPartDisplayText}
                        </CardSubtitle>
                      </CardBody>
                    </Card>
                  </a>
                </Col>
              ))}
            </Row>
          </ModalBody>
        </Modal>
        {/* </OverlayWrapper> */}
      </div>
    );
  }
}
const mapStateToProps = (state) => ({
  ...state.themeOptionsStore,
  ...state.UserManualStore
});

const mapDispatchToProps = (dispatch) => {
  return {
    closeModal: () => dispatch(setCloseUserManualModal())
  };
};

export default connect(mapStateToProps, mapDispatchToProps)(UserManual);
