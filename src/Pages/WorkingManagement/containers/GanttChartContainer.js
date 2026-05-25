import React, { Component } from 'react';
import { connect } from 'react-redux';
import { setOpenWorkingModal } from 'actions';
import { getDateDistanceInHumanReadable, isNull, isNullOrEmpty } from 'commons/utils';
import moment from 'moment';
import GanttChart from 'Pages/WorkingManagement/components/GanttChart';
import PropTypes from 'prop-types';
import { OverlayWrapper } from 'views/ConditionalWrapper';

class GanttChartContainer extends Component {
  calculateDuration(task) {
    // const et = isNullOrEmpty(task.EstimatedTime) ? 0 : task.EstimatedTime;
    // const duration = et / 8;
    const startDate = moment(task.StartDate);
    const dueDate = moment(task.DueDate);
    const duration = moment.duration(dueDate.diff(startDate)).asDays();
    return duration;
  }
  calculateProgress(task) {
    const done = isNullOrEmpty(task.Done) ? 0 : task.Done;
    const progress = done / 100;
    return progress;
  }

  getTaskParent(task, tasks = []) {
    const ParentId = task.ParentId;
    const taskParent = tasks.find((item) => item.Id === ParentId);
    const parent = taskParent ? ParentId : null;
    return parent;
  }

  getColor(task) {
    const done = isNullOrEmpty(task.Done) ? 0 : task.Done;
    const { CompleteDate, DueDate } = task;
    let color = '#6acae0';
    const presentIsAfterDueDate = moment() > moment(DueDate);
    const completeDateIsAfterDueDate = moment(CompleteDate) > moment(DueDate);
    const taskIsNotCompleteUntilPresent = isNull(CompleteDate) && presentIsAfterDueDate;
    const taskWillBeCompletedInFuture = done < 90 && completeDateIsAfterDueDate;
    if (taskIsNotCompleteUntilPresent || taskWillBeCompletedInFuture) {
      color = '#f29454';
    }
    return color;
  }

  getDayToNow(fromDate) {
    const date_to = new Date(Date.now());
    const date_from = new Date(fromDate);
    const diffTime = Math.abs(date_from - date_to);
    if (diffTime / (1000 * 60 * 60) < 24) {
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60));
      return diffDays + ' ' + 'giờ';
    }
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays + ' ' + 'ngày';
  }

  mapData(tasks) {
    const mappedTasks = tasks.map((task) => {
      const mappedTask = {
        ...task,
        id: task.Id,
        update:
          task.WorkingStatusId === 5
            ? 'Đã hoàn thành'
            : ` <a className="user active">${
                task?.ModifiedBy ?? task?.CreatedBy
              } </a><a title="01/14/2021 05:12 PM"> ${this.getDayToNow(task?.ModifiedDate ?? task?.CreatedDate)}</a> `,
        text: `<a href="/management/works/${task.Id}">${task.Subject}</a>`,
        unscheduled: isNull(task.StartDate) ? true : false,
        start_date: isNull(task.StartDate) ? '' : moment(task.StartDate).format(' DD-MM-YYYY'),
        due_date: isNull(task.DueDate) ? '' : moment(task.DueDate).format('YYYY-MM-DD'),
        et: task?.EstimatedTime,
        duration: this.calculateDuration(task),
        progress: this.calculateProgress(task),
        priority: task.WorkingPriorityInfo?.Name,
        // parent: this.getTaskParent(task, tasks),
        staff: task.Assignee?.UserName,
        staffId: task.Assignee?.Id,
        open: true,
        color: this.getColor(task),
        progressColor: '#1786b3',
        status: task?.WorkingStatusInfo?.Name,
        statusId: task?.WorkingStatusInfo?.Id,
        comment: task?.Comment,
        assignee: task?.Assignee?.Email
      };
      // if (!isNullOrEmpty(task.ParentId)) {
      //   mappedTask.parent = task.ParentId;
      // }
      return mappedTask;
    });
    return mappedTasks;
  }

  mapLinks(tasks) {
    return [];
  }

  mapTasks(tasks) {
    const data = this.mapData(tasks);
    // const links = this.mapLinks(tasks);
    return { data };
  }

  // onDbClickGanttTask = (id, event) => {
  //   this.props.history.push(`/management/works/${id}`);
  //   return true;
  // }

  onDbClickGanttTask = (id, e) => {
    this.props.history.push(`/management/works/${id}`);
    return true;
  };

  render() {
    const { tasks, onTaskAdd, activeTab } = this.props;
    const mappedTasks = this.mapTasks(tasks);
    return (
      <OverlayWrapper active={this.props.loading}>
        <GanttChart
          {...this.props}
          tasks={mappedTasks}
          onTaskAdd={onTaskAdd}
          activeTab={activeTab}
          onDbClickGanttTask={this.onDbClickGanttTask}
        />
      </OverlayWrapper>
    );
  }
}

GanttChartContainer.propTypes = {
  tasks: PropTypes.array,
  onTaskAdd: PropTypes.func,
  activeTab: PropTypes.number,
  onDbClickGanttTask: PropTypes.func
};

export default connect(null, { setOpenWorkingModal })(GanttChartContainer);
