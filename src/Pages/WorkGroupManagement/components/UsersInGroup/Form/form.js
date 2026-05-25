import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Button, Card, CardBody, CardHeader, CustomInput, FormGroup, Label } from 'reactstrap';
import { fetchUsersNotInWorkGroup } from 'actions';
import { tableScroll } from 'const/styleConstant';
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
    index: 'FullName'
  },
  {
    label: 'Tên đăng nhập',
    index: 'UserName'
  },
  {
    label: 'Email',
    index: 'Email'
  }
];

class FormUsersInGroup extends Component {
  constructor(props) {
    super(props);
    this.state = {
      checkedItems: {},
      checkAll: false
    };
  }

  componentDidMount() {
    this.props
      .fetchUsersNotInWorkGroup(this.props.match.params.workGroupId)
      .then()
      .catch((err) => {
        this.props.toastError();
      });
  }

  onClickSubmit = () => {
    const groupId = this.props.match.params.workGroupId;
    const checkedItems = this.state.checkedItems;
    const checkedFields = Object.keys(checkedItems).filter((field) => checkedItems[field]);
    const userIds = checkedFields.map((field) => ({ Id: parseInt(field) }));
    this.props.handleAddUsersToGroup(groupId, userIds);
  };

  onChangeCheckAll = (event) => {
    const checked = event.target.checked;
    const checkedItems = {};
    this.props.usersNotInWorkGroup.forEach((user) => {
      checkedItems[`${user.Id}`] = checked;
    });
    this.setState({
      checkedItems: checkedItems,
      checkAll: checked
    });
  };

  onChange(event, item) {
    const checked = event.target.checked;
    const checkedItems = { ...this.state.checkedItems, [`${item.Id}`]: checked };
    /* Change checkall status */
    let allChecked = this.props.usersNotInWorkGroup.every((item) => !!checkedItems[`${item.Id}`]);

    this.setState({
      checkAll: allChecked,
      checkedItems: checkedItems
    });
  }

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
        className={`max-content-carmanage ${tableScroll}`}
        isBulkData
        loading={this.props.usersNotInWorkGroupLoading}
        dataSource={this.props.usersNotInWorkGroup.map((item, i) => {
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
                      value={!!this.state.checkAll}
                      checked={!!this.state.checkAll}
                      onChange={(event) => this.onChangeCheckAll(event)}
                    />
                  </Label>
                </FormGroup>
              )
            };
          }
          return column;
        })}
        pagination={{
          customizable: true
        }}
        fixHeaderAt={65}
        headerZIndex={2}
        allowSelection
      />
    );
  }

  render() {
    const {
      handleCloseModal,
      workGroups,
      match: {
        params: { workGroupId }
      }
    } = this.props;
    const group = workGroups.find((group) => group.Id === workGroupId);
    return (
      <Card>
        <CardHeader className="title-add-user-group-sticky">
          <div className="clearfix">
            <div className="float-left">
              <i className="fa fa-align-justify"></i>Thêm người dùng vào nhóm {group?.GroupName}
            </div>
            <div className="float-right">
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
            </div>
          </div>
        </CardHeader>
        <CardBody>
          {this.renderTableContent()}
          {/* footer */}
        </CardBody>
      </Card>
    );
  }
}

const mapStateToProps = (state) => {
  //console.log("this.props: , props", props.defaultValue);
  return {
    ...state.workGroupStore
  };
};

export default connect(mapStateToProps, { fetchUsersNotInWorkGroup })(FormUsersInGroup);
