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
import { getScreenSetting } from "actions/driverManyPlan";
import { updateShowAlert } from "actions";
import { getDataById, updateTripNumber } from "actions/mobile/driverPlan";
import { TIME_SHOW_ALERT_MESS } from "const/common";
import style from "Pages/MobileWeb/style.module.css";
import CustomAlert from "views/CustomAlert";

import { sliceDate } from "./CommonsDate";
import FormInputCont from "./FormInputCont";
import FormInputTripNumber from "./FormInputTripNumber";

import "Pages/MobileWeb/style.css";
const styleContant = {
  cardBody: "card-body",
  navLink: "nav-link",
  navtabs: "nav-tabs",
  navItems: "nav-item",
};

class ContentDetail extends React.Component {
  constructor(props) {
    super(props);
    this.state = { active: 0, renderAlert: false };
  }

  setActive(index) {
    this.setState({ active: index });
  }
  onHandleSubmit(payload) {
    const Id = payload.Id;
    const TrunckingStatusId = payload.TrunckingStatusId;
    const ConsignmentId = payload.ConsignmentId;
    const ContSerialNoId1 = payload.ContSerialNoId1
      ? payload.ContSerialNoId1
      : null;
    const ContSerialNoId2 = payload.ContSerialNoId2
      ? payload.ContSerialNoId2
      : null;
    const FullContSerialNo1 =
      payload.FullContSerialNo1 && payload.FullContSerialNo1 !== ""
        ? payload.FullContSerialNo1
        : "";
    const FullContSerialNo2 =
      payload.FullContSerialNo2 && payload.FullContSerialNo2 !== ""
        ? payload.FullContSerialNo2
        : "";
    const GoodTypeId =
      payload.Consignment && payload.Consignment.GoodTypeId
        ? payload.Consignment.GoodTypeId
        : null;
    const TruckingTypeId =
      payload.Consignment && payload.Consignment.TruckingTypeId
        ? payload.Consignment.TruckingTypeId
        : null;
    this.props.updateTripNumber({
      Id: Id,
      DeliveryWeight: null,
      ReceiveWeight: null,
      TrunckingStatusId: TrunckingStatusId,
      ContSerialNoId1: ContSerialNoId1,
      ContSerialNoId2: ContSerialNoId2,
      FullContSerialNo1: FullContSerialNo1,
      FullContSerialNo2: FullContSerialNo2,
      ConsignmentId: ConsignmentId,
      GoodTypeId: GoodTypeId,
      TruckingTypeId: TruckingTypeId,
    });
  }

  onHandleSubmitTripNumber(payload) {
    const Id = payload.Id;
    const DeliveryWeight = parseFloat(payload.DeliveryWeight);
    const ReceiveWeight = parseFloat(payload.ReceiveWeight);
    const TrunckingStatusId = payload.TrunckingStatusId;
    const ConsignmentId = payload.ConsignmentId;
    const GoodTypeId =
      payload.Consignment && payload.Consignment.GoodTypeId
        ? payload.Consignment.GoodTypeId
        : null;
    const TruckingTypeId =
      payload.Consignment && payload.Consignment.TruckingTypeId
        ? payload.Consignment.TruckingTypeId
        : null;
    this.props.updateTripNumber({
      Id: Id,
      DeliveryWeight: DeliveryWeight,
      ReceiveWeight: ReceiveWeight,
      TrunckingStatusId: TrunckingStatusId,
      ContSerialNoId1: null,
      ContSerialNoId2: null,
      FullContSerialNo1: "",
      FullContSerialNo2: "",
      GoodTypeId: GoodTypeId,
      ConsignmentId: ConsignmentId,
      TruckingTypeId: TruckingTypeId,
    });
  }

  componentDidMount() {
    this.props.getDataById(this.props.code);
    this.props.getScreenSetting();
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    if (this.props.isReload !== nextProps.isReload) {
      this.props.getDataById(this.props.code);
    }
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

  getAddressTxt(item, field, index = 0) {
    // console.log('getAddressTxt', item, field, index);
    const Routes = item.Routes;
    if (!Routes || Routes.length === 0 || index < 0 || index >= Routes.length)
      return "";
    const indexRoute = Routes[index];
    const indexRouteField = indexRoute[field];
    if (!indexRouteField) return "";
    return indexRouteField.Address;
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
    const { data } = this.props;
    const item = data ? data : {};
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
                      <CIcon name="cil-address-book" />
                      <span className="header-tabs"> Thông tin chung</span>
                    </CNavLink>
                  </CNavItem>
                  <CNavItem className={`${style[styleContant.navItems]}`}>
                    <CNavLink
                      className={`${style[styleContant.navLink]} ${style[styleContant.navtabs]} ${
                        this.state.active === 1 && style.active
                      } `}
                    >
                      <CIcon name="cil-clipboard" />
                      <span className="header-tabs"> Chi tiết lô hàng</span>
                    </CNavLink>
                  </CNavItem>
                </CNav>
                <CTabContent className="pt-5">
                  <CTabPane>
                    <div className="item-info">
                      <p className="title-item">Khách hàng</p>
                      <p className="content-item">
                        {item.Consignment && item.Consignment.Customer
                          ? item.Consignment.Customer.CustomerName
                          : ""}
                      </p>
                    </div>
                    <div className="item-info">
                      <p className="title-item">Ngày giao hàng</p>
                      <p className="content-item">
                        {sliceDate(item.DeliveryDate)}
                      </p>
                    </div>
                    <div className="item-info">
                      <p className="title-item">Địa chỉ giao hàng</p>
                      <p className="content-item">
                        {this.getAddressTxt(item, "Destination")}
                      </p>
                    </div>
                    <div className="item-info">
                      <p className="title-item">Hình thức VC</p>
                      <p className="content-item">
                        {item.Consignment &&
                        item.Consignment.TruckingTypeId === 1
                          ? "Hàng rời"
                          : "Hàng Cont"}
                      </p>
                    </div>
                    <div className="item-info">
                      <p className="title-item">Loại hàng</p>
                      <p className="content-item">
                        {" "}
                        {item.Consignment && item.Consignment.GoodTypeId === 1
                          ? "Hàng nhập"
                          : "Hàng xuất"}
                      </p>
                    </div>
                    {item.Consignment &&
                    item.Consignment.TruckingTypeId === 2 ? (
                      <div className="item-info">
                        <p className="title-item">Điểm lưu giữ vỏ</p>
                        <p className="content-item">
                          {this.getAddressTxt(
                            item,
                            "Destination",
                            item.Routes && item.Routes.length - 1,
                          )}
                        </p>
                      </div>
                    ) : null}

                    <div className="item-info">
                      <p className="title-item">Ghi chú</p>
                      <p className="content-item">
                        {item.Note ? item.Note : "_"}
                      </p>
                    </div>
                  </CTabPane>
                  <CTabPane>
                    {/*<div className="row text-center pb-3">
                      <div className="col-6">
                        <i className="fa fa-archive" aria-hidden="true">
                          {" "}
                          Hàng Cont
                        </i>
                      </div>
                      <div className="col-6">
                        <i className="fa fa-balance-scale" aria-hidden="true">
                          {" "}
                          2
                        </i>
                      </div>
                        </div>*/}
                    <Card className={style.card}>
                      {item.Consignment &&
                      item.Consignment.TruckingTypeId === 2 ? (
                        <FormInputCont
                          defaultValue={item}
                          transportCode={this.props.driverplanCode}
                          code={this.props.code}
                          onHandleSubmit={(payload) =>
                            this.onHandleSubmit(payload)
                          }
                        />
                      ) : (
                        <FormInputTripNumber
                          defaultValue={item}
                          transportCode={this.props.driverplanCode}
                          code={this.props.code}
                          onHandleSubmit={(payload) =>
                            this.onHandleSubmitTripNumber(payload)
                          }
                        />
                      )}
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
  isSearch: state.driverPlanMobileStore.isSearch,
  screenSettings: state.driverManyPlanReducers.screenSettings,
  isReload: state.driverPlanMobileStore.isReload,
});

const mapDispatchToProps = (dispatch) => {
  return {
    getDataById: (params) => {
      dispatch(getDataById(params));
    },
    updateTripNumber: (params) => {
      dispatch(updateTripNumber(params));
    },
    getScreenSetting: () => dispatch(getScreenSetting()),

    // getJobPosition: () => {
    //   dispatch(getJobPosition());
    // },
    // getTransportCompany: () => {
    //   dispatch(getTransportCompany());
    // },
    updateShowAlert: () => {
      dispatch(updateShowAlert());
    },
    // actionSearchEmployees: (value, pageNo, pageSize) => {
    //   dispatch(actionSearchEmployees(value, pageNo, pageSize));
    // },
    // fetchSetupDialogColumns: (screenName) =>
    //   dispatch(fetchSetupDialogColumns(screenName)),
  };
};
export default connect(mapStateToProps, mapDispatchToProps)(ContentDetail);
