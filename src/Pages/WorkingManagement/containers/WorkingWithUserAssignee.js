// import libarary
import React from "react";
import Chart from "react-apexcharts";
import { connect } from "react-redux";
import { isEmptyArray, isNull, retrieveFormValues } from "commons/utils";
// import components
import { WORKING_SEARCH_FORM_NAME } from "Pages/WorkingManagement/components";
const STATUS = ["Đúng hạn", "Chậm", "Từ chối", "Chưa hoàn thành"];

class WorkingWithUserAssignee extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      series: [],
      options: {
        chart: {
          type: "bar",
          stacked: true,
          //   animations: { enabled: false }
        },
        plotOptions: {
          bar: {
            horizontal: true,
            barHeight: "10",
          },
        },
        stroke: {
          width: 1,
          colors: ["#fff"],
        },
        title: {
          //   text: 'Công việc theo người thực hiện'
        },
        // xaxis: {
        //   categories: [2008, 2009, 2010, 2011, 2012, 2013, 2014],
        //   labels: {
        //     formatter: function(val) {
        //       return val;
        //     }
        //   }
        // },
        yaxis: {
          title: {
            text: undefined,
          },
        },
        // tooltip: {
        //   y: {
        //     formatter: function(val) {
        //       return val;
        //     }
        //   }
        // },
        tooltip: {
          enabled: false,
        },
        fill: {
          opacity: 1,
        },
        legend: {
          position: "bottom",
          horizontalAlign: "right",
          offsetX: 40,
        },
        noData: {
          text: "Không có dữ liệu tổng hợp",
          align: "center",
          verticalAlign: "middle",
          offsetX: 0,
          offsetY: 0,
          style: {
            color: undefined,
            fontSize: "14px",
            fontFamily: undefined,
          },
        },
      },
    };
  }

  componentDidMount() {
    this.updateDataChart(this.props.Workings);
  }

  componentWillReceiveProps(nextProps) {
    if (this.props.Workings !== nextProps.Workings) {
      this.updateDataChart(nextProps.Workings);
    }
    if (this.props.searchFormData !== nextProps.searchFormData) {
      this.updateDataChart(nextProps.Workings);
    }
  }

  findWorkingsFollowAssignee(workings) {
    let results = [];
    if (isNull(workings) || isEmptyArray(workings)) return [];
    const users = this.findUserAssigneed(workings);
    users.forEach((user, i) => {
      const works = workings.filter((el) => {
        const userName = el?.Assignee?.UserName ?? "Không xác định";
        return user === userName;
      });
      results[i] = works;
    });
    return results;
  }

  findUserAssigneed(datas) {
    if (isNull(datas) || isEmptyArray(datas)) return [];
    let users = [];
    let usersAssigneed = null;
    datas.forEach((el) => {
      const user = el?.Assignee?.UserName ?? "Không xác định";
      if (!this.findUsersExisted(users, user)) {
        usersAssigneed = user;
        users.push(user);
      } else {
        return;
      }
    });
    return users;
  }

  findUsersExisted(users, condition) {
    const result = users.find((el) => {
      return el === condition;
    });
    return result ? true : false;
  }
  //   mapWorkings(workings, pagination) {
  //     const mappedWorkings = this.props.mapWorkings(workings, pagination);
  //     return mappedWorkings;
  //   }

  countWorkingWithStatus(workings) {
    if (isNull(workings) || isEmptyArray(workings)) return [];
    let result = [];
    workings.forEach((el, i) => {
      result[i] = [];
      STATUS.forEach((status) => {
        result[i].push(this.countStatus(el, status));
      });
    });
    return result;
  }

  countStatus(arr, status) {
    const results = arr.filter((el) => {
      return el.StatusWorking === status;
    });
    return results.length;
  }

  mapWorkingWithStatus(workings) {
    if (isNull(workings) || isEmptyArray(workings)) return [];
    const results = workings.map((el) => {
      return {
        ...el,
        StatusWorking: this.mapStatus(el),
      };
    });
    return results;
  }

  mapStatus(item) {
    let statusResults = "";
    const status = item?.WorkingStatusInfo?.Name ?? "";
    const deadLine = item.DueDate;
    const completeDate = item?.CompleteDate ?? null;
    if (status === STATUS[2]) {
      statusResults = STATUS[2];
    } else {
      if (!completeDate) {
        statusResults = STATUS[3];
      } else {
        const initDeadlineDate = new Date(deadLine);
        const initCompleteDate = new Date(completeDate);
        if (initCompleteDate <= initDeadlineDate) {
          statusResults = STATUS[0];
        } else {
          statusResults = STATUS[1];
        }
      }
    }
    return statusResults;
  }

  covertToSeriesDataChart(workings) {
    const results = STATUS.map((el, i) => {
      const works = workings.map((work) => {
        return work[i];
      });
      return {
        name: el,
        data: works,
      };
    });
    return results;
  }

  updateDataChart(workings) {
    const mapWorkingWithStatus = this.mapWorkingWithStatus(workings);
    const users = this.findUserAssigneed(workings);
    const findWorkingsFollowAssignee =
      this.findWorkingsFollowAssignee(mapWorkingWithStatus);
    const countWorkingWithStatus = this.countWorkingWithStatus(
      findWorkingsFollowAssignee,
    );
    const series = this.covertToSeriesDataChart(countWorkingWithStatus, users);
    const options = {
      ...this.state.options,
      xaxis: {
        categories: users,
        labels: {
          formatter: function (val) {
            return val.toFixed(1);
          },
          //   maxHeight: '40'

          // decimalsInFloat:1,
        },
      },
    };
    this.setState({ series: series, options: options });
  }

  render() {
    const { workings, pagination, listLoading, deleteLoading, displayColumns } =
      this.props;
    const { options, series } = this.state;
    // const mappedWorkings = this.mapWorkings(workings, pagination);

    // console.log('mappedWorkings assignee', options, series);

    return (
      <div id="chart" style={{ height: "calc(100vh - 260px)" }}>
        {<Chart options={options} series={series} type="bar" height="100%" />}
      </div>
    );
  }
}

// WorkingWithUserAssignee.propTypes = {
//   handleOnChangePage: PropTypes.func,
//   onClickOpenFormModal: PropTypes.func,
//   onClickDelete: PropTypes.func,
//   mapWorkings: PropTypes.func
// };

function mapStateToProps(state) {
  const searchFormData = retrieveFormValues(state, WORKING_SEARCH_FORM_NAME);
  return {
    ...state.workingStore,
    ...state.setupDialogStore,
    searchFormData,
  };
}

export default connect(mapStateToProps)(WorkingWithUserAssignee);
