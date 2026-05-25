import React from 'react';
import CIcon from '@coreui/icons-react';
import { CImg, CListGroupItem } from '@coreui/react';
import { getDateDistanceInHumanReadable } from 'commons/utils';
import PropTypes from 'prop-types';

class Notification extends React.PureComponent {
  constructor(props) {
    super();
    this.state = {
      imgSrc: '/assets/img/defaultAvt.png'
    };
  }

  componentDidMount() {
    this.updateImgSrc();
  }

  componentDidUpdate(prevProps) {
    if (prevProps.notification !== this.props.notification) {
      this.updateImgSrc();
    }
  }

  updateImgSrc = () => {
    const _that = this;
    if (this.props.notification.imgSrc) {
      fetch(this.props.notification.imgSrc)
        .then((res) => res.blob())
        .then((blob) => {
          const reader = new FileReader();
          reader.readAsDataURL(blob);
          reader.onload = function() {
            _that.setState({
              imgSrc: this.result
            });
          };
        })
        .catch(() => {
          console.log('err');
        });
    }
  };
  onClickListGroupItem() {
    const linkTo = this.props.notification.linkTo;
    if (linkTo) {
      this.props.history.push(linkTo);
    }
  }

  render() {
    const {
      notification: { message, createdDate, messageExtend, color = null },
      history,
      ...props
    } = this.props;
    return (
      <>
        <CListGroupItem
          accent="warning"
          href="#"
          className="list-group-item-divider"
          onClick={(event) => this.onClickListGroupItem()}
        >
          <div className="c-avatar float-right">
            <CImg
              className="c-avatar-img"
              src={this.state.imgSrc}
              width={36}
              height={36}
              // src={this.result}
              alt="admin@bootstrapmaster.com"
            />
          </div>
          <div style={{ display: 'flex', color: color }}>
            <span style={{whiteSpace: 'pre-wrap'}}>{message}</span>
            {messageExtend ? messageExtend() : null}
          </div>

          <small className="text-muted mr-3">
            <CIcon name="cil-calendar" /> Tạo <strong>{getDateDistanceInHumanReadable(createdDate)}</strong> trước
          </small>
          {/* <small className="text-muted"><CIcon name="cil-location-pin" /> Palo Alto, CA</small> */}
        </CListGroupItem>
      </>
    );
  }
}

Notification.propTypes = {
  notification: PropTypes.shape({
    message: PropTypes.string,
    createdDate: PropTypes.string,
    imgSrc: PropTypes.string
  })
};

export default Notification;
