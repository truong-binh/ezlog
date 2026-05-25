import React from "react";
import { connect } from "react-redux";
import { Card } from "reactstrap";
import CIcon from "@coreui/icons-react";
import {
  CCard,
  CCardBody,
  CCol,
  CNav,
  CNavItem,
  CNavLink,
  CTabContent,
  CTabPane,
  CTabs,
} from "@coreui/react";
import { updateShowAlert } from "actions";
import {
  getDataById,
  getFeeById,
  updateFeeData,
} from "actions/mobile/driverPlan";
import { fommatCurrency } from "commons/ValidateEditable";
import { TIME_SHOW_ALERT_MESS } from "const/common";
import style from "Pages/MobileWeb/style.module.css";
import CustomAlert from "views/CustomAlert";

import FormInputFee from "./FormInputFee";

import "Pages/MobileWeb/style.css";
const styleContant = {
  cardBody: "card-body",
  navLink: "nav-link",
  navtabs: "nav-tabs",
  navItems: "nav-item",
};

class ContentFee extends React.Component {
  constructor(props) {
    super(props);
    this.state = { active: 0, renderAlert: false };
  }
  setActive(index) {
    this.setState({ active: index });
  }
  onHandleSubmit(payload) {
    const Id = payload.Id;
    const IsCheckFee = payload.IsCheckFee;
    const ReceiveStatusId =
      IsCheckFee === undefined || IsCheckFee === false ? 29 : 31;
    const ReturnTruckingFeeDate = payload.ReturnTruckingFeeDate;

    this.props.updateFeeData({ ReturnTruckingFeeDate, ReceiveStatusId, Id });
  }

  componentDidMount() {
    this.props.getDataById(this.props.id);
    this.props.getFeeById(this.props.id);
  }

  UNSAFE_componentWillUpdate(nextProps) {
    if (nextProps.loading) {
      return;
    }
    if (nextProps.isShowMessage) {
      if (this.state.renderAlert) {
        return;
      }
      this.setState({ renderAlert: nextProps.isShowMessage });
      this.props.updateShowAlert();
      setTimeout(() => {
        this.setState({ renderAlert: false });
      }, TIME_SHOW_ALERT_MESS);
    }
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    if (this.props.isReload !== nextProps.isReload) {
      this.props.getDataById(this.props.id);
      this.props.getFeeById(this.props.id);
    }
  }

  renderShowAlert() {
    return (
      <React.Fragment>
        {this.state.renderAlert ? (
          <CustomAlert
            type={this.props.typeMessage}
            message={this.props.message}
          />
        ) : null}
      </React.Fragment>
    );
  }

  render() {
    const { data, fee } = this.props;
    // const fee=feeInfo?feeInfo:{},
    const destination = fee.Destination ? "-" + fee.Destination.Address : "";
    const startPoint = fee.StartingPoint ? fee.StartingPoint.Address : "";
    const ticketFee = data.TicketFee ? parseInt(data.TicketFee) : 0;
    const otherFee = data.OtherFee ? parseInt(data.OtherFee) : 0;
    const lawFee = data.LawFee ? parseInt(data.LawFee) : 0;
    const tyreFee = data.TyreFee ? parseInt(data.TyreFee) : 0;
    const total = ticketFee + otherFee + lawFee + tyreFee;
    return (
      <React.Fragment>
        {this.renderShowAlert()}
        <CCol xs="12" md="12" className={`${style[styleContant.cardBody]} `}>
          <CCard className={style.card}>
            <CCardBody>
              <CTabs
                activeTab={this.state.active}
                onActiveTabChange={(idx) => this.setActive(idx)}
              >
                <CNav
                  variant="tabs"
                  className={`${style[styleContant.navtabs]} `}
                >
                  <CNavItem className={`${style[styleContant.navItems]}`}>
                    <CNavLink
                      className={`${style[styleContant.navLink]} ${style[styleContant.navtabs]} ${
                        this.state.active === 0 && style.active
                      } `}
                    >
                      <CIcon name="cil-color-fill" />
                      <span className="header-tabs"> ĐM Dầu</span>
                    </CNavLink>
                  </CNavItem>
                  <CNavItem className={`${style[styleContant.navItems]}`}>
                    <CNavLink
                      className={`${style[styleContant.navLink]} ${style[styleContant.navtabs]} ${
                        this.state.active === 1 && style.active
                      } `}
                    >
                      <CIcon name="cil-calculator" />
                      <span className="header-tabs"> Tiền đường</span>
                    </CNavLink>
                  </CNavItem>
                  <CNavItem className={`${style[styleContant.navItems]}`}>
                    <CNavLink
                      className={`${style[styleContant.navLink]} ${style[styleContant.navtabs]} ${
                        this.state.active === 2 && style.active
                      } `}
                    >
                      <CIcon name="cil-cash" />
                      <span className="header-tabs"> Lưu ca</span>
                    </CNavLink>
                  </CNavItem>
                </CNav>
                <CTabContent className="pt-5">
                  <CTabPane>
                    <div className="item-info">
                      <p className="title-item">Tuyến đường</p>
                      <p className="content-item">
                        {startPoint + "" + destination}
                      </p>
                    </div>
                    <div className="item-info">
                      <p className="title-item">Km có tải</p>
                      <p className="content-item">
                        {data.LoadDistance
                          ? fommatCurrency(data.LoadDistance)
                          : 0}
                      </p>
                    </div>
                    <div className="item-info">
                      <p className="title-item">Km không tải</p>
                      <p className="content-item">
                        {data.NonLoadDistance
                          ? fommatCurrency(data.NonLoadDistance)
                          : 0}
                      </p>
                    </div>
                    <div className="item-info">
                      <p className="title-item">Định mức có tải</p>
                      <p className="content-item">
                        {" "}
                        {data.LoadStandardOil
                          ? fommatCurrency(data.LoadStandardOil)
                          : 0}
                      </p>
                    </div>
                    <div className="item-info">
                      <p className="title-item">Định mức không tải</p>
                      <p className="content-item">
                        {data.NonLoadStandardOil
                          ? fommatCurrency(data.NonLoadStandardOil)
                          : 0}
                      </p>
                    </div>
                    <div className="item-info">
                      <p className="title-item">Định mức dầu</p>
                      <p className="content-item">
                        {data.StandardOil
                          ? fommatCurrency(data.StandardOil)
                          : 0}
                      </p>
                    </div>
                  </CTabPane>
                  <CTabPane>
                    <div className="item-info">
                      <p className="title-item">Tiền vé</p>
                      <p className="content-item">
                        {data.TicketFee
                          ? fommatCurrency(data.TicketFee) + " "
                          : 0 + " "}
                        VNĐ
                      </p>
                    </div>
                    <div className="item-info">
                      <p className="title-item">Tiền làm luật</p>
                      <p className="content-item">
                        {data.LawFee
                          ? fommatCurrency(data.LawFee) + " "
                          : 0 + " "}
                        VNĐ
                      </p>
                    </div>
                    <div className="item-info">
                      <p className="title-item">Chi phí phát sinh</p>
                      <p className="content-item">
                        {data.TyreFee
                          ? fommatCurrency(data.TyreFee) + " "
                          : 0 + " "}{" "}
                        VNĐ
                      </p>
                    </div>
                    <div className="item-info">
                      <p className="title-item">Chi phí khác</p>
                      <p className="content-item">
                        {data.OtherFee
                          ? fommatCurrency(data.OtherFee) + " "
                          : 0 + " "}{" "}
                        VNĐ
                      </p>
                    </div>
                    <div className="item-info">
                      <p className="title-item">Tổng</p>
                      <p className="content-item">
                        {fommatCurrency(total)} VNĐ
                      </p>
                    </div>
                  </CTabPane>
                  <CTabPane>
                    <Card className={style.card}>
                      <FormInputFee
                        defaultValue={data}
                        onHandleSubmit={(payload) =>
                          this.onHandleSubmit(payload)
                        }
                      />
                    </Card>
                  </CTabPane>
                </CTabContent>
              </CTabs>
            </CCardBody>
          </CCard>
        </CCol>
      </React.Fragment>
    );
  }
}

const mapStateToProps = (state) => ({
  ...state,
  data: state.driverPlanMobileStore.item,
  //   listTransportCompany: state.driverPlanMobileStore.listTransportCompany,
  loading: state.driverPlanMobileStore.loading,
  pagination: state.driverPlanMobileStore.pagination,
  typeMessage: state.driverPlanMobileStore.typeMessage,
  message: state.driverPlanMobileStore.message,
  isShowMessage: state.driverPlanMobileStore.isShowMessage,
  isCloseModal: state.driverPlanMobileStore.isCloseModal,
  fee: state.driverPlanMobileStore.fee,
  isReload: state.driverPlanMobileStore.isReload,
  isSearch: state.driverPlanMobileStore.isSearch,
});

const mapDispatchToProps = (dispatch) => {
  return {
    getDataById: (params) => {
      dispatch(getDataById(params));
    },
    getFeeById: (id) => dispatch(getFeeById(id)),
    updateFeeData: (params) => {
      dispatch(updateFeeData(params));
    },
    updateShowAlert: () => {
      dispatch(updateShowAlert());
    },
  };
};
export default connect(mapStateToProps, mapDispatchToProps)(ContentFee);
