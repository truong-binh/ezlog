import React from "react";
import { connect } from "react-redux";
import CIcon from "@coreui/icons-react";
import {
  // CBadge,
  CDropdown,
  CDropdownItem,
  CDropdownMenu,
  CDropdownToggle,
  CImg,
} from "@coreui/react";
import { signoutUser } from "actions/authAction";
import { resetSideBarNav } from "actions/navAction";
import { getDetailUser } from "actions/UserManagementAction";
import { unsubcribeToken } from "commons/notificationConfigUtils";
import { DISPLAY_NAME } from "const/common";
import { DownOutlined } from '@ant-design/icons';

class TheHeaderDropdown extends React.PureComponent {
  constructor(props) {
    super(props);
    this.state = { isLoadAvatar: true };
  }
  onClickSignout = (event) => {
    event.preventDefault();
    unsubcribeToken();
    this.props.resetSideBarNav();
    this.props.signoutUser();
    this.props.history.push("/login");
  };

  onClickChangePassword = (event) => {
    this.props.history.push("/change-password");
  };

  componentDidMount() {
    const imgUser = localStorage.getItem("imgUser");
    const userId = localStorage.getItem("userId");
    if (!imgUser) {
      this.props
        .getDetailUser(userId)
        .then((res) => {
          this.setUserImage(res);
        })
        .catch();
    }
  }

  setUserImage(res) {
    const imgUrl = res?.value?.data?.data?.FaceImageDetail?.Url ?? null;
    if (imgUrl) {
      localStorage.setItem("imgUser", imgUrl);
    }
  }

  concatImgeUrl(url) {
    if (!url) return null;

    const imgUrl = `/avatars/${url}`;
    return imgUrl;
  }

  render() {
    const { employee } = this.props;
    const { isLoadAvatar } = this.state;
    const imgUrlFromStore = employee?.data?.FaceImageDetail?.Url ?? null;
    const imgUser = localStorage.getItem("imgUser");
    const imageUrlHasData = imgUrlFromStore || imgUser;
    const defaultImg = "/assets/img/avatars/user.png";
    const imageUrl = isLoadAvatar
      ? this.concatImgeUrl(imageUrlHasData)
      : defaultImg;
    return (
      <CDropdown inNav className="c-header-nav-items mx-2" direction="down">
        <CDropdownToggle className="c-header-nav-link" caret={false}>
          <div className="c-avatar">
            <CImg
              src={imageUrl}
              className="c-avatar-img"
              alt={`${this.props.authUser}`}
              onError={() => this.setState({ isLoadAvatar: false })}
            />
            <div style={{display: 'flex', gap: 4, alignItems: 'center'}}>
              <span className="user-name">{this.props[DISPLAY_NAME]? this.props[DISPLAY_NAME]: this.props.authUser}</span>
              <DownOutlined style={{ fontSize: 10, color: '#94a3b8'}}/>
            </div>
          </div>
        </CDropdownToggle>
        <CDropdownMenu className="pt-0" placement="bottom-end">
          <CDropdownItem onClick={this.onClickChangePassword}>
            <CIcon name="cil-lock-locked" className="mfe-2" />
            Đổi mật khẩu
          </CDropdownItem>
          <CDropdownItem onClick={this.onClickSignout}>
            <CIcon name="cil-lock-locked" className="mfe-2" />
            Đăng xuất
          </CDropdownItem>
        </CDropdownMenu>
      </CDropdown>
    );
  }
}

function mapStateToProps(state) {
  return {
    authUser: state.authStore.authUser,
    employee: state.userStore.usersDetail,
    [DISPLAY_NAME]: state.authStore[DISPLAY_NAME],
  };
}

export default connect(mapStateToProps, {
  signoutUser,
  resetSideBarNav,
  getDetailUser,
})(TheHeaderDropdown);
