import React, { Component, PureComponent } from "react";
import Scheduler, { SchedulerData } from "react-big-scheduler";
import { Col, Row } from "reactstrap";
import moment from "moment";

import { DATE_FORMAT, ViewTypes } from "./utils";
import withDragDropContext from "./withDnDContext";

// import 'antd/lib/style/index.less';
import "moment/locale/vi";
import "react-big-scheduler/lib/css/style.css";
import "./style.css";

class AppScheduler extends PureComponent {
  constructor(props) {
    super(props);
    moment.locale("vi");
    const viewType = props.viewType ? props.viewType : ViewTypes.Week;
    let schedulerData = this.createNewSchedulerData(props, viewType);
    schedulerData.setResources(props.valueScheduler.resources);
    schedulerData.setEvents(props.valueScheduler.events);

    this.state = {
      viewModel: schedulerData,
    };

    // let schedulerData = new SchedulerData('2020-12-17', ViewTypes.Week);
    // schedulerData.localeMoment.locale('en');
    // console.log('DemoData', DemoData);
    // schedulerData.setResources(DemoData.resources);
    // schedulerData.setEvents(DemoData.events);
    // console.log('schedulerData', schedulerData);
    // this.state = {
    //   viewModel: schedulerData
    // };
  }

  getDateLabel = (schedulerData, viewType, startDate, endDate) => {
    let start = schedulerData.localeMoment(startDate);
    let end = schedulerData.localeMoment(endDate);
    let dateLabel = start.format("D/M/YYYY");

    if (viewType === ViewTypes.Week) {
      dateLabel = `${start.format("D/M/YYYY")}-${end.format("D/M/YYYY")}`;
      if (start.month() !== end.month())
        dateLabel = `${start.format("D/M/YYYY")}-${end.format("D/M/YYYY")}`;
      if (start.year() !== end.year())
        dateLabel = `${start.format("D/M/YYYY")}-${end.format("D/M/YYYY")}`;
    } else if (viewType === ViewTypes.Month) {
      dateLabel = start.format("M/YYYY");
    } else if (viewType === ViewTypes.Quarter) {
      dateLabel = `${start.format("D/M/YYYY")}-${end.format("D/M")}`;
    } else if (viewType === ViewTypes.Year) {
      dateLabel = start.format("YYYY");
    }
    return dateLabel;
  };

  isNonWorkingTime = (schedulerData, time) => {
    const { localeMoment } = schedulerData;
    if (schedulerData.viewType === ViewTypes.Day) {
      let hour = localeMoment(time).hour();
      if (hour < 9 || hour > 18) return true;
    } else {
      let dayOfWeek = localeMoment(time).weekday();
      if (dayOfWeek === 5 || dayOfWeek === 6) return true;
    }

    return false;
  };

  getSummary = (
    schedulerData,
    headerEvents,
    slotId,
    slotName,
    headerStart,
    headerEnd,
  ) => {
    // console.log('slotId', slotId);
    // console.log('headerStart', headerStart);
    // console.log('headerEvents', headerEvents);
    // console.log('schedulerData', schedulerData);
    let text = headerEvents.length.toString();

    let color = "#d9d9d9";

    if (headerEvents.length > 0)
      color = headerEvents.length <= 1 ? "green" : "red";
    // if (slotId === 'total') {
    //   console.log('ok ban ei');
    // }
    return { text: text, color: color, fontSize: "12px" };
  };

  getNonAgendaViewBodyCellBgColor = (schedulerData, slotId, header) => {
    const background = "#F3E2A9";
    const timeHeaderInitMoment = new moment(header.time);
    const fomatDateHeader = timeHeaderInitMoment.format(DATE_FORMAT);
    const dateNow = new moment().format(DATE_FORMAT);
    if (fomatDateHeader === dateNow) {
      return background;
    }
  };

  componentDidMount() {}

  componentWillReceiveProps(nextProps) {
    // if (this.props.valueScheduler !== nextProps.valueScheduler && this.props.isHovered) {
    //   console.log('this.props.valueScheduler', this.props.valueScheduler);
    //   console.log('nextProps.valueScheduler', this.props.valueScheduler);
    //   moment.locale('vi');
    //   const viewType = nextProps.viewType ? nextProps.viewType : ViewTypes.Week;
    //   let schedulerData = this.createNewSchedulerData(nextProps, viewType);
    //   schedulerData.setResources(nextProps.valueScheduler.resources);
    //   schedulerData.setEvents(nextProps.valueScheduler.events);
    //   this.setState({ viewModel: schedulerData });
    // }
    if (this.props.valueScheduler !== nextProps.valueScheduler) {
      moment.locale("vi");
      const viewType = nextProps.viewType ? nextProps.viewType : ViewTypes.Week;
      const { viewModel } = this.state;
      viewModel.setResources(nextProps.valueScheduler.resources);
      viewModel.setEvents(nextProps.valueScheduler.events);
      this.setState({ viewModel: viewModel });
    }
  }

  // shouldComponentUpdate(nextProps) {
  //   const columnsWasChanged = ['valueScheduler'].some(
  //     (field) => this.props[field] !== nextProps[field]
  //   );
  //   return columnsWasChanged;
  // }

  createNewSchedulerData = (props, viewType) => {
    return new SchedulerData(
      new moment().format(DATE_FORMAT),
      viewType,
      false,
      false,
      {
        dayMaxEvents: 2,
        weekMaxEvents: 4,
        monthMaxEvents: 4,
        yearMaxEvents: 4,
        resourceName: props.config.title_resources,
        taskName: "Taskname",
        agendaViewHeader: "",
        addMorePopoverHeaderFormat: DATE_FORMAT,
        eventItemPopoverDateFormat: "D/M",
        nonAgendaDayCellHeaderFormat: "HH:mm",
        nonAgendaOtherCellHeaderFormat: "ddd|D/M",
        schedulerMaxHeight: 500,
        summaryPos: "Bottom",
        schedulerWidth: "70%",
        eventItemPopoverEnabled: props.isHovered ? false : true,

        views: [
          // { viewName: 'Ngày', viewType: ViewTypes.Day, showAgenda: false, isEventPerspective: false },
          // { viewName: 'Tuần', viewType: ViewTypes.Week, showAgenda: false, isEventPerspective: false }
          // { viewName: 'Tháng', viewType: ViewTypes.Month, showAgenda: false, isEventPerspective: false }
          //   { viewName: 'Nửa tháng', viewType: ViewTypes.Quarter, showAgenda: false, isEventPerspective: false },
          //   { viewName: 'Năm', viewType: ViewTypes.Year, showAgenda: false, isEventPerspective: false }
        ],
      },
      {
        getDateLabelFunc: this.getDateLabel,
        isNonWorkingTimeFunc: this.isNonWorkingTime,
        // getSummaryFunc: this.getSummary,
        // getNonAgendaViewBodyCellBgColorFunc: this.getNonAgendaViewBodyCellBgColor
      },
      moment,
    );
  };

  prevClick = (schedulerData, a, b) => {
    schedulerData.prev();
    schedulerData.setEvents(this.props.valueScheduler.events);
    this.setState({
      viewModel: schedulerData,
    });
    this.props.getDataScheduler(schedulerData);
  };

  nextClick = (schedulerData) => {
    schedulerData.next();
    schedulerData.setEvents(this.props.valueScheduler.events);
    this.setState({
      viewModel: schedulerData,
    });
    this.props.getDataScheduler(schedulerData);
  };

  onViewChange = (schedulerData, view) => {
    schedulerData.setViewType(
      view.viewType,
      view.showAgenda,
      view.isEventPerspective,
    );
    schedulerData.setEvents(this.props.valueScheduler.events);
    this.setState({
      viewModel: schedulerData,
    });
  };

  onSelectDate = (schedulerData, date) => {
    schedulerData.setDate(date);
    schedulerData.setEvents(this.props.valueScheduler.events);
    this.setState({
      viewModel: schedulerData,
    });
  };

  eventClicked = (schedulerData, event) => {
    this.props.onClickEventDriverPlan(schedulerData, event);
  };

  ops1 = (schedulerData, event) => {
    alert(
      `You just executed ops1 to event: {id: ${event.id}, title: ${event.title}}`,
    );
  };

  ops2 = (schedulerData, event) => {
    alert(
      `You just executed ops2 to event: {id: ${event.id}, title: ${event.title}}`,
    );
  };

  newEvent = (schedulerData, slotId, slotName, start, end, type, item) => {
    let newFreshId = 0;
    schedulerData.events.forEach((item) => {
      if (item.id >= newFreshId) newFreshId = item.id + 1;
    });

    let newEvent = {
      id: newFreshId,
      title: "New event you just created",
      start: start,
      end: end,
      resourceId: slotId,
      bgColor: "purple",
    };
    schedulerData.addEvent(newEvent);
    this.setState({
      viewModel: schedulerData,
    });
  };

  updateEventStart = (schedulerData, event, newStart) => {
    schedulerData.updateEventStart(event, newStart);
    this.setState({
      viewModel: schedulerData,
    });
  };

  updateEventEnd = (schedulerData, event, newEnd) => {
    schedulerData.updateEventEnd(event, newEnd);
    this.setState({
      viewModel: schedulerData,
    });
  };

  moveEvent = (schedulerData, event, slotId, slotName, start, end) => {
    schedulerData.moveEvent(event, slotId, slotName, start, end);
    this.setState({
      viewModel: schedulerData,
    });
  };

  onScrollRight = (schedulerData, schedulerContent, maxScrollLeft) => {
    if (schedulerData.ViewTypes === ViewTypes.Day) {
      schedulerData.next();
      schedulerData.setEvents(this.props.valueScheduler.events);
      this.setState({
        viewModel: schedulerData,
      });

      schedulerContent.scrollLeft = maxScrollLeft - 10;
    }
  };

  onScrollLeft = (schedulerData, schedulerContent, maxScrollLeft) => {
    if (schedulerData.ViewTypes === ViewTypes.Day) {
      schedulerData.prev();
      schedulerData.setEvents(this.props.valueScheduler.events);
      this.setState({
        viewModel: schedulerData,
      });

      schedulerContent.scrollLeft = 10;
    }
  };

  onScrollTop = (schedulerData, schedulerContent, maxScrollTop) => {
    console.log("onScrollTop");
  };

  onScrollBottom = (schedulerData, schedulerContent, maxScrollTop) => {
    console.log("onScrollBottom");
  };

  toggleExpandFunc = (schedulerData, slotId) => {
    schedulerData.toggleExpandStatus(slotId);
    this.setState({
      viewModel: schedulerData,
    });
  };

  eventItemPopoverTemplateResolver = (
    schedulerData,
    eventItem,
    title,
    start,
    end,
    statusColor,
  ) => {
    return (
      <div className="font-weight-bold" style={{ width: "400px" }}>
        <Row>
          <Col span={2}>Mã lô :</Col>
          <Col span={22} className="overflow-text">
            {title}
          </Col>
        </Row>
        <Row>
          <Col span={2}>Loại hàng :</Col>
          <Col span={22} className="overflow-text">
            {eventItem.goodType}
          </Col>
        </Row>
        <Row>
          <Col span={2}>Khách hàng :</Col>
          <Col span={22} className="overflow-text">
            {eventItem.customer}
          </Col>
        </Row>
        <Row>
          <Col span={2}>Mã chuyến :</Col>
          <Col span={22} className="overflow-text">
            {eventItem.DriverPlanCode}
          </Col>
        </Row>
        <Row>
          <Col span={2}>Hình thức vận chuyển :</Col>
          <Col span={22} className="overflow-text">
            {eventItem?.CalculateCategory}
          </Col>
        </Row>
        <Row>
          <Col span={2}>Tuyến đường :</Col>
          <Col span={22} className="overflow-text">
            {eventItem?.Route}
          </Col>
        </Row>
        <Row>
          <Col span={2}>Tên lái xe :</Col>
          <Col span={22} className="overflow-text">
            {eventItem.driverTxt}
          </Col>
        </Row>
        <Row>
          <Col span={2}>Ngày vận chuyển :</Col>
          <Col span={22} className="overflow-text">
            {eventItem.departureDateTxt}
          </Col>
        </Row>
      </div>
    );
    // return (
    //   <div style={{ width: '300px' }}>
    //     <Row type="flex" align="middle">
    //       <Col span={2}>
    //         <div className="status-dot" style={{ backgroundColor: statusColor }} />
    //       </Col>
    //       <Col span={22} className="overflow-text">
    //         <span className="header2-text" title={title}>
    //           {title}
    //         </span>
    //       </Col>
    //     </Row>
    //     <Row type="flex" align="middle">
    //       <Col span={2}>
    //         <i className="fa fa-bookmark-o" aria-hidden="true" style={{ color: statusColor }}></i>
    //       </Col>
    //       <Col span={22}>
    //         <span className="header3-text">{eventItem.goodType}</span>
    //       </Col>
    //     </Row>
    //     <Row type="flex" align="middle">
    //       <Col span={2}>
    //         <i className="fa fa-building-o" aria-hidden="true" style={{ color: statusColor }}></i>
    //       </Col>
    //       <Col span={22}>
    //         <span className="header3-text">{eventItem.customer}</span>
    //       </Col>
    //     </Row>
    //   </div>
    // );
  };

  nonAgendaCellHeaderTemplateResolver = (
    schedulerData,
    item,
    formattedDateItems,
    style,
  ) => {
    style.backgroundColor = "#118dea";
    style.color = "#ffffff";

    return (
      <th key={item.time} className={`header3-text`} style={style}>
        {formattedDateItems.map((formattedItem, index) => (
          <div
            key={index}
            dangerouslySetInnerHTML={{
              __html: formattedItem.replace(/[0-9]/g, "<b>$&</b>"),
            }}
          />
        ))}
      </th>
    );
  };
  slotItemTemplateResolver = (
    schedulerData,
    slot,
    slotClickedFunc,
    width,
    clsName,
  ) => {
    // console.log(slot);
    return <span style={{ color: "#005bed" }}>{slot.slotName}</span>;
  };

  render() {
    const { viewModel } = this.state;
    return (
      <React.Fragment>
        <div className="p-1">
          <Scheduler
            schedulerData={viewModel}
            // schedulerData={this.createNewSchedulerData(this.props, 1)}
            prevClick={this.prevClick}
            nextClick={this.nextClick}
            onSelectDate={this.onSelectDate}
            onViewChange={this.onViewChange}
            eventItemClick={this.eventClicked}
            nonAgendaCellHeaderTemplateResolver={
              this.nonAgendaCellHeaderTemplateResolver
            }
            slotItemTemplateResolver={this.slotItemTemplateResolver}
            // viewEventText="Chi tiết"
            // viewEvent2Text="Xóa"
            // viewEventClick={this.ops1}
            // viewEvent2Click={this.ops2}
            // updateEventStart={this.updateEventStart}
            // updateEventEnd={this.updateEventEnd}
            // moveEvent={this.moveEvent}
            // newEvent={this.newEvent}

            // onScrollLeft={this.onScrollLeft}
            // onScrollRight={this.onScrollRight}
            // onScrollTop={this.onScrollTop}
            // onScrollBottom={this.onScrollBottom}
            toggleExpandFunc={this.toggleExpandFunc}
            eventItemPopoverTemplateResolver={
              this.eventItemPopoverTemplateResolver
            }
          />
        </div>
      </React.Fragment>
    );
  }
}

export default withDragDropContext(AppScheduler);
