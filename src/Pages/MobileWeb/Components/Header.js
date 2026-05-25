import React from 'react';
import { connect } from 'react-redux';
import { signoutUser } from 'actions/authAction';
class Header extends React.Component {
  //   constructor(props) {
  //     super(props);
  //     this.goBack = this.goBack.bind(this); // i think you are missing this
  //   }

  //   goBack() {
  //     this.props.history.goBack();
  //   }

  onClickIcon = () => {
    this.props.goBack();
  };

  onClickLogOut = () => {
    localStorage.clear();
    this.props.signoutUser();
  };

  render() {
    return (
      <React.Fragment>
        <div style={{ paddingLeft: 15 }} className="container-fluid">
          <div className="row pt-3 pb-3 header-home">
            <div className="col-md-4 col-sm-4 col-4">
              <i className={this.props.icon} aria-hidden="true" onClick={this.onClickIcon} style={{ color: 'white' }}>
                {' '}
                TTS Soft
              </i>
            </div>
            <div className="col-md-6 col-sm-5 col-6">
              <p className="float-left" style={{ color: 'white' }}>
                {this.props.code !== '' ? `${this.props.code}` : ''}
              </p>
            </div>
            <div className="col-md-2 col-sm-3 col-2">
              <i
                className="fa fa-sign-out float-right logout"
                style={{ color: 'white' }}
                aria-hidden="true"
                onClick={this.onClickLogOut}
              ></i>
            </div>
          </div>
        </div>
      </React.Fragment>
    );
  }
}
const mapStateToProps = (state) => ({
  ...state
});
const mapDispatchToProps = (dispatch) => {
  return {
    signoutUser: () => {
      dispatch(signoutUser());
    }
  };
};
export default connect(mapStateToProps, mapDispatchToProps)(Header);
