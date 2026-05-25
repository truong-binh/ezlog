import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Button, Card, CardBody, CardHeader, CustomInput, FormGroup, Label } from 'reactstrap';
import { fetchUsersNotInGroup } from 'actions/groupAction';
// React select
import CustomizeTable from 'views/CustomizeTable/CustomizeTable';

const COLUMN_TABLES = [
  {
    label: 'Chọn lựa',
    index: 'checkbox',
    bodyClassName: 'text-center'
  },
  {
    label: 'Tên người dùng',
    index: 'FullName',
    bodyStyle: {
      width: 170
    }
  },
  {
    label: 'Tên đăng nhập',
    index: 'UserName',
    bodyStyle: {
      width: 165
    }
  },
  {
    label: 'Email',
    index: 'Email',
    bodyStyle: {
      width: 170
    }
  }
];

class FormUsersInGroup extends Component {
  constructor(props) {
    super(props);
    this.state = {
      checkedItems: {},
      checkAll: {}
    };
  }

  componentDidMount() {
    this.props
      .fetchUsersNotInGroup(
        this.props.group.Id,
        this.props.usersNotInGroupPagination.pageNo,
        // this.props.usersNotInGroupPagination.pageSize
        1000
      )
      .then()
      .catch((err) => {
        this.props.toastError();
      });
  }

  onClickSubmit = () => {
    const groupId = this.props.group.Id;
    const checkedItems = this.state.checkedItems;
    const groupUsersAdd = [];
    for (let prop in checkedItems) {
      const groupUserAdd = {
        groupId: groupId,
        userId: parseInt(prop)
      };
      groupUsersAdd[groupUsersAdd.length] = groupUserAdd;
    }
    this.props.handleAddUsersToGroup(groupUsersAdd);
  };

  onChangeCheckAll = (event) => {
    const checked = event.target.checked;
    let checkedItems = this.state.checkedItems;
    this.props.usersNotInGroup.forEach((user) => {
      checkedItems[`${user.Id}`] = checked;
    });
    for (let prop in checkedItems) {
      if (!checkedItems[prop]) {
        delete checkedItems[prop];
      }
    }
    const changedCheckAll = this.state.checkAll;
    changedCheckAll[`${this.props.usersNotInGroupPagination.pageNo}`] = checked;
    this.setState({
      checkedItems: checkedItems,
      checkAll: { ...changedCheckAll }
    });
  };

  onChange(event, item) {
    const checked = event.target.checked;
    let checkedItems = this.state.checkedItems;
    checkedItems[`${item.Id}`] = checked;
    /* Change checkall status */
    let allChecked = true;
    this.props.usersNotInGroup.forEach((user) => {
      if (!!checkedItems[`${user.Id}`] === false) {
        allChecked = false;
      }
    });
    const changedCheckAll = this.state.checkAll;
    changedCheckAll[`${this.props.usersNotInGroupPagination.pageNo}`] = allChecked;
    this.setState({
      checkAll: changedCheckAll,
      checkedItems: checkedItems
    });
  }

  handleOnChangePage = (page) => {
    this.props
      .fetchUsersNotInGroup(this.props.group.Id, page, 1000)
      .then()
      .catch((err) => {
        this.props.toastError();
      });
  };

  renderCheckbox = (item) => {
    return (
      <FormGroup check inline>
        <Label check>
          {/* <Input type="checkbox" name="check" id="exampleCheck" /> */}
          <CustomInput
            id={item.Id}
            type="checkbox"
            className="box"
            value={!!this.state.checkedItems[`${item.Id}`]}
            checked={!!this.state.checkedItems[`${item.Id}`]}
            onChange={(event) => this.onChange(event, item)}
          />
        </Label>
      </FormGroup>
    );
  };

  renderTableContent() {
    return (
      <CustomizeTable
        hover
        bordered
        striped
        responsive
        ref={this.table}
        dataSource={this.props.usersNotInGroup.map((item, i) => {
          return {
            ...item,
            stt: i + 1,
            checkbox: this.renderCheckbox(item)
          };
        })}
        column={COLUMN_TABLES.map((column) => {
          if (column.index === 'checkbox') {
            return {
              ...column,
              label: (
                <FormGroup check inline>
                  <Label check>
                    {/* <Input type="checkbox" name="check" id="exampleCheck" /> */}
                    <CustomInput
                      id="checkall"
                      type="checkbox"
                      className="box"
                      value={!!this.state.checkAll[`${this.props.usersNotInGroupPagination.pageNo}`]}
                      checked={!!this.state.checkAll[`${this.props.usersNotInGroupPagination.pageNo}`]}
                      onChange={(event) => this.onChangeCheckAll(event)}
                    />
                  </Label>
                </FormGroup>
              )
            };
          }
          return column;
        })}
        className="max-content-carmanage tableScroll smallTable"
        loading={this.props.usersNotInGroupLoading}
        pageSize={this.props.usersNotInGroupPagination.pageSize}
        // formatRow={{
        //     condition: (item, index) => {
        //         return index % 2 === 0;
        //     },
        //     style: {
        //         backgroundColor: "#4287f5"
        //     }
        // }}
        pagination={{
          customizable: this.props.usersNotInGroupLoading ? true : false,
          onChange: this.handleOnChangePage,
          total: this.props.usersNotInGroupPagination.totalRecord,
          current: this.props.usersNotInGroupPagination.pageNo
        }}
        filterBy={{ FullName: 'input', onSearch: this.handleSearch }}
        noFixHeader={true}
        allowSelection
      />
    );
  }

  render() {
    const { handleCloseModal } = this.props;

    return (
      <Card>
        <CardHeader>
          <i className="fa fa-align-justify"></i>Thêm người dùng vào {this.props.group.GroupName}
        </CardHeader>
        <CardBody>
          {this.renderTableContent()}
          {/* footer */}
          <Button className="float-right" color="success" onClick={this.onClickSubmit}>
            <i className="fa fa-save"></i>&nbsp; Lưu
          </Button>
          <Button
            style={{ marginRight: '20px' }}
            className="float-right"
            color="secondary"
            onClick={() => handleCloseModal()}
          >
            <i className="fa fa-times"></i>&nbsp; Đóng
          </Button>
        </CardBody>
      </Card>
    );
  }
}

const mapStateToProps = (state) => {
  //console.log("this.props: , props", props.defaultValue);
  return {
    group: state.groupStore.group,
    usersNotInGroup: state.groupStore.usersNotInGroup,
    usersNotInGroupPagination: state.groupStore.usersNotInGroupPagination,
    usersNotInGroupLoading: state.groupStore.usersNotInGroupLoading
  };
};

export default connect(mapStateToProps, { fetchUsersNotInGroup })(FormUsersInGroup);
