import React, { Fragment } from 'react';
import { connect } from 'react-redux';
import { Link } from 'react-router-dom';
import { Card, CardBody, CardHeader,Nav, NavItem, NavLink } from 'reactstrap';
import { fetchWarningRepairingParts } from 'actions/dashboardAction';
import { sliceDate } from 'commons/utils';

const CustomizeTable = React.lazy(() => import('../../views/CustomizeTable/CustomizeTable'));
const WARNING_CAR_COLUMN_TABLES = [
  {
    index: 'SparePartName',
    label: 'Phụ tùng'
  },
  {
    index: 'ExpirationDate',
    label: 'Hạn sửa chữa',
    bodyClassName: 'text-center'
  }
];

const WARNING_CAR_TABS = [
  {
    index: 'repair',
    label: 'Cảnh báo thay thế sửa chữa',
    columns: WARNING_CAR_COLUMN_TABLES
  }
];

class WarningCarTable extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      warningCarActiveTab: 0,
      animationClass: ''
    };
  }

  componentDidMount() {
    this.props
      .fetchWarningRepairingParts(
        this.state.warningCarActiveTab + 1,
        this.props.warningRepairingPartsPagination.pageNo,
        this.props.warningRepairingPartsPagination.pageSize
      )
      .catch((err) => {
        this.props.showToastError();
      });
  }

  changeActiveTab(tabIndex) {
    if (tabIndex !== this.state.warningCarActiveTab) {
      this.props
        .fetchWarningRepairingParts(tabIndex + 1, 1, this.props.warningRepairingPartsPagination.pageSize)
        .catch((err) => {
          this.props.showToastError();
        });
    }

    this.setState({
      warningCarActiveTab: tabIndex
    });
  }

  renderWarningCarTabs() {
    return (
      <Nav tabs>
        {WARNING_CAR_TABS.map((tab, tabIndex) => {
          return (
            <NavItem key={tabIndex}>
              <NavLink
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
    this.props
      .fetchWarningRepairingParts(
        this.state.warningCarActiveTab + 1,
        page,
        this.props.warningRepairingPartsPagination.pageSize
      )
      .catch((err) => {
        this.showToastError();
      });
  };

  renderWarningRepairingPartsTable() {
    return (
      <Fragment>
        <CustomizeTable
          hover
          bordered
          striped
          responsive
          ref={this.table}
          loading={this.props.loading}
          dataSource={this.props.warningRepairingParts.map((item, i) => {
            const car = `${item?.PrePlateNo ?? ''}-${item?.PlateNo ?? ''}`;
            const expirationDate = sliceDate(item.ExpirationDate);
            return {
              ...item,
              CarPlate: (
                <Link className="link" to={`/repair/repair-list/${car}/${expirationDate}`}>
                  {car}
                </Link>
              ),
              stt:
                (this.props.warningRepairingPartsPagination.pageNo - 1) *
                  this.props.warningRepairingPartsPagination.pageSize +
                i +
                1,
              ExpirationDate: expirationDate
            };
          })}
          pageSize={this.props.warningRepairingPartsPagination.pageSize}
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
            ...WARNING_CAR_COLUMN_TABLES
          ]}
          pagination={{
            customizable:
              this.props.loading || this.props.warningRepairingPartsPagination.totalPage <= 1 ? true : false,
            onChange: this.handleOnChangePageWarningCar,
            total: this.props.warningRepairingPartsPagination.totalRecord,
            current: this.props.warningRepairingPartsPagination.pageNo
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
        <CardBody>{this.renderWarningRepairingPartsTable()}</CardBody>
      </Card>
    );
  }
}

function mapStateToProps(state) {
  return {
    loading: state.dashboardStore.warningRepairingPartsLoading,
    warningRepairingParts: state.dashboardStore.warningRepairingParts,
    warningRepairingPartsPagination: state.dashboardStore.warningRepairingPartsPagination,
    alertMessage: state.dashboardStore.alertMessage
  };
}

export default connect(mapStateToProps, {
  fetchWarningRepairingParts
})(WarningCarTable);
