import React, { Fragment } from 'react';
import { connect } from 'react-redux';
import { Button, CardBody, CustomInput, FormGroup } from 'reactstrap';
import { PAGE_SIZE } from 'const/common';
import { reduxForm } from 'redux-form';

const CustomizeTable = React.lazy(() => import('../../../views/CustomizeTable/CustomizeTable'));

// columns of table
const TABLE_COLUMNS = [
  {
    label: 'STT',
    index: 'index'
  },
  {
    label: 'Số cont',
    index: 'ContSerialNo'
  },
  {
    label: 'Số seal',
    index: 'SealNo'
  },
  {
    label: 'Số vận đơn',
    index: 'BillBookingNo'
  },
  // {
  //   label: "Loại cont",
  //   index: "contCategoryTxt"
  // },
  // {
  //   label: "Ghi chú",
  //   index: "Note"
  // },
  {
    label: 'Chức năng',
    index: 'actions'
  }
];

class ImportExcel extends React.PureComponent {
  constructor(props) {
    super(props);
    this.state = {
      isLoading: false,
      dataSources: [],
      selectedConts: [],
      checkboxSelected: [],

      pagination: {
        customizable: false
      },
      currentPage: 1
    };
  }

  componentDidMount = () => {};

  UNSAFE_componentWillReceiveProps(nextProps) {
    let dataSources =
      nextProps.sourceConts === undefined || nextProps.sourceConts === null ? [] : nextProps.sourceConts;
    // update background warning
    dataSources.map((item) => {
      item.backgroundWarning = item.PassValidate ? '' : true;
      item.isChecked =
        item.isChecked !== undefined && item.isChecked !== null ? item.isChecked : item.PassValidate ? true : false;
      return item;
    });

    this.setState({
      dataSources: this.state.dataSources.length === 0 ? dataSources : this.state.dataSources,
      isLoading: dataSources.length === 0 ? true : false,
      pagination: {
        customizable: dataSources.length === 0 || dataSources.length <= PAGE_SIZE ? true : false,
        total: dataSources.length
      }
    });
  }

  onClickClose = () => {
    this.props.onCloseModal();
  };

  onClickSubmit = () => {
    let selected = this.state.dataSources.filter((x) => x.isChecked === true);
    if (selected.length === 0) {
      return;
    }
    this.props.onHandleSubmit(selected, this.state.dataSources);
  };

  onChangeCheckBox = (item, e) => {
    let isChecked = e.target.checked;
    let checkboxSelected = { ...this.state.checkboxSelected };
    if (checkboxSelected[`${item.ContSerialNo}`] === undefined) {
      checkboxSelected[`${item.ContSerialNo}`] = item;
    }
    checkboxSelected[`${item.ContSerialNo}`].isChecked = isChecked;

    // update selected conts
    this.setState({
      checkboxSelected: checkboxSelected
    });
    item.isChecked = isChecked;
  };

  renderActions = (item) => {
    return (
      <div>
        <CustomInput
          id={`${item.ContSerialNo}checkbox1000`}
          type="checkbox"
          className="box"
          checked={item.isChecked}
          onChange={(e) => this.onChangeCheckBox(item, e)}
          disabled={!item.PassValidate}
        />
        {/* <Input
          type="checkbox"
          id={`${item.ContSerialNo}checkbox1000`}
          disabled={!item.PassValidate}
          checked={item.isChecked}
          // checked={
          //   this.state.checkboxSelected[`${item.ContSerialNo}`] === undefined ||
          //   this.state.checkboxSelected[`${item.ContSerialNo}`].isChecked ===
          //     undefined
          //     ? item.PassValidate
          //       ? true
          //       : false
          //     : this.state.checkboxSelected[`${item.ContSerialNo}`].isChecked
          // }
          onChange={e => this.onChangeCheckBox(item, e)}
          style={{
            position: "static"
          }}
        /> */}
      </div>
    );
  };

  onChangePage = (currentPage) => {
    this.setState({ currentPage });
  };

  onCheckAll = (event) => {
    const sourceConts = this.props.sourceConts ? this.props.sourceConts : [];
    const currentPageData = sourceConts.slice(
      (this.state.currentPage - 1) * PAGE_SIZE,
      this.state.currentPage * PAGE_SIZE
    );
    const checked = event.target.checked;
    currentPageData.forEach((item) => {
      item.isChecked = checked;
    });
    this.setState({ checkboxSelected: currentPageData });
  };

  renderTableContent() {
    const sourceConts = this.props.sourceConts ? this.props.sourceConts : [];
    const currentPageData = sourceConts.slice(
      (this.state.currentPage - 1) * PAGE_SIZE,
      this.state.currentPage * PAGE_SIZE
    );
    const isCheckAll = currentPageData.length > 0 && currentPageData.every((value) => value.isChecked);
    return (
      <CustomizeTable
        hover
        bordered
        striped
        responsive
        loading={this.state.isLoading}
        ref={this.table}
        isBulkData
        isPageable
        dataSource={sourceConts.map((item, i) => {
          return {
            ...item,
            index: i + 1,
            contCategoryTxt:
              item.ContCategory === null || item.ContCategory === undefined ? '' : item.ContCategory.ContCategoryName,
            actions: this.renderActions(item)
          };
        })}
        column={TABLE_COLUMNS.map((column) => {
          if (column.index === 'actions') {
            return {
              ...column,
              label: (
                <Fragment>
                  <div>
                    <CustomInput id="checkall" type="checkbox" checked={isCheckAll} onChange={this.onCheckAll} />
                  </div>
                </Fragment>
              )
            };
          }
          return column;
        })}
        pageSize={PAGE_SIZE}
        className="max-content-carmanage"
        pagination={{
          customizable: sourceConts.length === 0 || sourceConts.length <= PAGE_SIZE,
          total: sourceConts.length,
          onChange: this.onChangePage
        }}
        fixHeaderAt={0}
        allowSelection
      />
    );
  }

  render = () => {
    const { onCloseModal } = this.props;

    return (
      <div>
        <CardBody>
          {this.renderTableContent()}
          {/* footer */}{' '}
          <FormGroup className="submitSection">
            <Button
              className="submitBtn float-right"
              type="submit"
              // disabled={this.state.selectedConts.length !== 0 ? false : true}
              color="success"
              onClick={() => this.onClickSubmit()}
            >
              <i className="fa fa-save"> </i>&nbsp; Lưu{' '}
            </Button>{' '}
            <Button className="submitBtn float-right ml-2" color="secondary" onClick={() => onCloseModal()}>
              <i className="fa fa-times"> </i>&nbsp; Đóng{' '}
            </Button>{' '}
          </FormGroup>{' '}
        </CardBody>{' '}
      </div>
    );
  };
}

const mapStateToProps = (state, props) => {
  return {
    ...props,
    form: undefined,
    initialValues: {
      ...props.defaultValue
    }
  };
};

export default connect(mapStateToProps)(
  reduxForm({
    form: 'ImportExcel'
  })(ImportExcel)
);
