import React, { Fragment } from 'react';
import { connect } from 'react-redux';
import { Link } from 'react-router-dom';
import { Card, CardBody, CardHeader,Nav, NavItem, NavLink } from 'reactstrap';
import { fetchWarningCars } from 'actions/dashboardAction';
import { sliceDate } from 'commons/utils';

const CustomizeTable = React.lazy(() => import('../../views/CustomizeTable/CustomizeTable'));
const WARNING_CAR_COLUMN_TABLES_REGISTRY = [
  {
    index: 'ExpirationDate',
    label: 'Hạn đăng kiểm & lưu thông',
    bodyClassName: 'text-center'
  }
];

const WARNING_CAR_COLUMN_TABLES_INSURANCE_TNDS = [
  {
    index: 'ExpirationDate',
    label: 'Hạn bảo hiểm (TNDS + VC)',
    bodyClassName: 'text-center'
  }
];

const WARNING_CAR_COLUMN_TABLES_INSURANCE_MATERIAL = [
  {
    index: 'ExpirationDate',
    label: 'Hạn ngân hàng',
    bodyClassName: 'text-center'
  }
];

const WARNING_CAR_COLUMN_TABLES_SIGN = [
  {
    index: 'ExpirationDate',
    label: 'Hạn định vị',
    bodyClassName: 'text-center'
  }
];

const WARNING_CAR_TABS = [
  {
    index: 'registry',
    label: 'Hạn đăng kiểm & lưu thông',
    columns: WARNING_CAR_COLUMN_TABLES_REGISTRY
  },
  {
    index: 'insuranceTnds',
    label: 'Hạn bảo hiểm (TNDS + VC)',
    columns: WARNING_CAR_COLUMN_TABLES_INSURANCE_TNDS
  },
  {
    index: 'insuranceMaterial',
    // Hạn ngân hàng đổi tên thành khấu hao
    label: 'Khấu hao',
    columns: WARNING_CAR_COLUMN_TABLES_INSURANCE_MATERIAL
  },
  {
    index: 'sign',
    // Hạn định vị đổi tên thành dịch vụ theo xe
    label: 'Dịch vụ theo xe',
    columns: WARNING_CAR_COLUMN_TABLES_SIGN
  }
];

const REGISTRY_TYPE = 10;
const CIRCULATE = 11;
const INSURANCETNDS = 12;
const INSURANCEVC = 16;
const BANKLOAN = 13;
const BANKINTEREST = 14;
const LOCATE = 15;
const MOOC_REGISTRY = 42;
const TRANSPORTATION_COSTS = 43;
const OTHER_INSURANCE_FEES = 51;
const CAR_PURCHASE_DEPRECIATION = 45;
const UPGRADE_DEPRECIATION = 46;
const OTHER_DEPRECIATION = 47;
const CAMERA_FEE = 48;
const FIRST_BACKUP = 49;
const SECOND_BACKUP = 50;

class WarningCarTable extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      warningCarActiveTab: 0,
      animationClass: ''
    };
  }

  componentDidMount() {
    const type = this.getType(this.state.warningCarActiveTab);
    this.props
      .fetchWarningCars(type, this.props.warningCarsPagination.pageNo, this.props.warningCarsPagination.pageSize)
      .catch((err) => {
        this.props.showToastError();
      });
  }

  changeActiveTab(tabIndex) {
    if (tabIndex !== this.state.warningCarActiveTab) {
      const type = this.getType(tabIndex);
      this.props.fetchWarningCars(type, 1, this.props.warningCarsPagination.pageSize).catch((err) => {
        this.props.showToastError();
      });
    }
    this.setState({
      warningCarActiveTab: tabIndex
    });
  }

  getType(tabIndex) {
    switch (tabIndex) {
      // 0 Hạn đăng kiểm & lưu thông
      // 1 Hạn bảo hiểm (TNDS + VC)
      // 2 Hạn ngân hàng đổi tên thành khấu hao
      // 3 Hạn định vị đổi tên thành dịch vụ theo xe
      case 0:
        return `${REGISTRY_TYPE},${CIRCULATE},${MOOC_REGISTRY},${TRANSPORTATION_COSTS},${OTHER_INSURANCE_FEES}`;
      case 1:
        return `${INSURANCETNDS},${INSURANCEVC}`;
      case 2:
        return `${BANKLOAN},${BANKINTEREST},${CAR_PURCHASE_DEPRECIATION},${UPGRADE_DEPRECIATION},${OTHER_DEPRECIATION}`;
      case 3:
        return `${LOCATE},${CAMERA_FEE},${FIRST_BACKUP},${SECOND_BACKUP}`;
      default:
        return;
    }
  }

  renderWarningCarTabs() {
    return (
      <Nav tabs>
        {WARNING_CAR_TABS.map((tab, tabIndex) => {
          return (
            <NavItem key={tabIndex}>
              <NavLink
                style={{ cursor: 'pointer' }}
                active={this.state.warningCarActiveTab === tabIndex}
                onClick={() => {
                  this.changeActiveTab(tabIndex);
                }}
              >
                {tab.label}
              </NavLink>
            </NavItem>
          );
        })}
      </Nav>
    );
  }

  handleOnChangePageWarningCar = (page) => {
    const type = this.getType(this.state.warningCarActiveTab);
    this.props.fetchWarningCars(type, page, this.props.warningCarsPagination.pageSize).catch((err) => {
      this.showToastError();
    });
  };

  renderWarningCarsTable() {
    return (
      <Fragment>
        <CustomizeTable
          hover
          bordered
          striped
          responsive
          ref={this.table}
          loading={this.props.loading}
          dataSource={this.props.warningCars.map((item, i) => {
            const car = `${item?.PrePlateNo ?? ''}-${item?.PlateNo ?? ''}`;
            const expirationDate = sliceDate(item.ExpirationDate);
            return {
              ...item,
              CarPlate: (
                <Link className="link" to={`/management/annual-fees/${car}/${expirationDate}`}>
                  {car}
                </Link>
              ),
              stt: (this.props.warningCarsPagination.pageNo - 1) * this.props.warningCarsPagination.pageSize + i + 1,
              ExpirationDate: expirationDate
            };
          })}
          pageSize={this.props.warningCarsPagination.pageSize}
          column={[
            {
              index: 'stt',
              label: 'STT'
            },
            {
              index: 'CarPlate',
              label: 'Xe',
              bodyClassName: 'text-center'
            },
            ...WARNING_CAR_TABS[this.state.warningCarActiveTab].columns
          ]}
          pagination={{
            customizable: this.props.loading || this.props.warningCarsPagination.totalPage <= 1 ? true : false,
            onChange: this.handleOnChangePageWarningCar,
            total: this.props.warningCarsPagination.totalRecord,
            current: this.props.warningCarsPagination.pageNo
          }}
          formatRow={[
            {
              condition: (record, index) => record.Warning,
              style: {
                backgroundColor: '#f58b40'
              }
            }
          ]}
          keepPositionWhenChangeData
          allowSelection
        />
      </Fragment>
    );
  }

  render() {
    return (
      <Card>
        <CardHeader>{this.renderWarningCarTabs()}</CardHeader>
        <CardBody>{this.renderWarningCarsTable()}</CardBody>
      </Card>
    );
  }
}

function mapStateToProps(state) {
  return {
    loading: state.dashboardStore.warningCarsLoading,
    warningCars: state.dashboardStore.warningCars,
    warningCarsPagination: state.dashboardStore.warningCarsPagination,
    alertMessage: state.dashboardStore.alertMessage
  };
}

export default connect(mapStateToProps, {
  fetchWarningCars
})(WarningCarTable);
