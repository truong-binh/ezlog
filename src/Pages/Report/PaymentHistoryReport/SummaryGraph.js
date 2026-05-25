import React from 'react';
import { Bar } from 'react-chartjs-2';
import { connect } from 'react-redux';
import Select from 'react-select';
import { Col, Row } from 'reactstrap';
import { chunk, sumBy } from 'lodash';
import moment from 'moment';
import { OverlayWrapper } from 'views/ConditionalWrapper';

const backgroundColor = [
  'rgba(53, 162, 235, 1)',
  'rgba(255, 159, 64, 1)',
  'rgba(255, 206, 86, 1)'
  // 'rgba(255, 99, 132, 1)',
  // 'rgba(54, 162, 235, 1)',
  // 'rgba(255, 206, 86, 1)',
  // 'rgba(75, 192, 192, 1)',
  // 'rgba(153, 102, 255, 1)',
  // 'rgba(255, 159, 64, 1)'
];
const options = {
  plugins: {
    title: {
      display: true,
      text: 'Biểu đồ thu chi'
      // position: 'top'
    }
  },
  title: {
    display: true,
    text: 'BIỂU ĐỒ THU CHI'
  },
  responsive: true,
  interaction: {
    mode: 'index',
    intersect: false
  },
  scales: {
    x: {
      stacked: true,
      z: 99
    },
    y: {
      stacked: true
    }
  },
  tooltips: {
    enabled: false
  }
};

// const labels = ['January', 'February', 'March', 'April', 'May', 'June', 'July'];

// const data = {
//   labels,
//   datasets: [
//     {
//       label: 'Thu',
//       data: [1000, 531, 150, 663, 950, 454, 130, 263],
//       backgroundColor: backgroundColor[0],
//       stack: 'Stack 0'
//     },
//     // {
//     //   label: 'Dataset 2',
//     //   data: [531, 150, 663, 950, 531, 150, 663],
//     //   backgroundColor: backgroundColor[1],
//     //   stack: 'Stack 0'
//     // },
//     // {
//     //   label: 'Dataset 3',
//     //   data: [531, 150, 663, 950, 531, 150, 663],
//     //   backgroundColor: backgroundColor[2],
//     //   stack: 'Stack 0'
//     // },
//     {
//       label: 'Chi',
//       data: [1100, 531, 150, 663, 950, 531, 150, 663],
//       backgroundColor: backgroundColor[1],
//       stack: 'Stack 1'
//     }
//     // {
//     //   label: 'Dataset 5',
//     //   data: [531, 150, 663, 950, 531, 150, 663],
//     //   backgroundColor: backgroundColor[4],
//     //   stack: 'Stack 1'
//     // },
//     // {
//     //   label: 'Dataset 6',
//     //   data: [531, 150, 663, 950, 531, 150, 663],
//     //   backgroundColor: backgroundColor[5],
//     //   stack: 'Stack 1'
//     // }
//   ]
// };

export const optionsStatistical = [
  {
    value: 'date',
    label: 'Ngày',
    type: 'date'
  },
  {
    value: 'week',
    label: 'Tuần',
    type: 'week'
  },
  {
    value: 'month',
    label: 'Tháng',
    type: 'month'
  }
];
function SummaryGraph(props) {
  const processDataDateMode = (reports = []) => {
    return {
      labels: reports.map((item) => moment(item.PaymentDate).format('DD/MM/YYYY')),
      datasets: [
        {
          label: 'Thu',
          data: reports?.map((item) => item.Collecting),
          backgroundColor: backgroundColor[0],
          stack: 'Stack 0'
        },
        {
          label: 'Chi',
          data: reports?.map((item) => item.Spending),
          backgroundColor: backgroundColor[1],
          stack: 'Stack 1'
        }
      ]
    };
  };

  const processDataWeekMode = (reports = []) => {
    const revertReports = reports;
    const dataGroupByWeek = chunk(revertReports, 7);
    const dataProcessedGroupByWeek = dataGroupByWeek.map((group) => {
      const firstItem = group[0];
      const lastItem = group[group.length - 1];
      return {
        fromDate: firstItem.PaymentDate,
        toDate: lastItem.PaymentDate,
        Collecting: sumBy(group, 'Collecting'),
        Spending: sumBy(group, 'Spending')
      };
    });
    return {
      labels: dataProcessedGroupByWeek?.map(
        (item) => `${moment(item.fromDate).format('DD/MM/YYYY')} - ${moment(item.toDate).format('DD/MM/YYYY')}`
      ),
      datasets: [
        {
          label: 'Thu',
          data: dataProcessedGroupByWeek?.map((item) => item.Collecting),
          backgroundColor: backgroundColor[0],
          stack: 'Stack 0'
        },
        {
          label: 'Chi',
          data: dataProcessedGroupByWeek?.map((item) => item.Spending),
          backgroundColor: backgroundColor[1],
          stack: 'Stack 1'
        }
      ]
    };
  };

  const processDataMonthMode = (reports = []) => {
    return {
      labels: reports?.map((item) => `${item.Month}/${item.Year}`),
      datasets: [
        {
          label: 'Thu',
          data: reports?.map((item) => item.Collecting),
          backgroundColor: backgroundColor[0],
          stack: 'Stack 0'
        },
        {
          label: 'Chi',
          data: reports?.map((item) => item.Spending),
          backgroundColor: backgroundColor[1],
          stack: 'Stack 1'
        }
      ]
    };
  };
  const processDataFollowMode = (reports) => {
    switch (props.typeSearch.type) {
      case 'date':
        return processDataDateMode(reports);
      case 'week':
        return processDataWeekMode(reports);
      case 'month':
        return processDataMonthMode(reports);
      default:
        break;
    }
  };
  const data = processDataFollowMode(props.reports);
  return (
    <Row>
      <Col lg={3}>
        <div className="sider-bar-graph">
          <div className="mt-3">
            <Select
              options={optionsStatistical}
              placeholder="Chọn loại thông kê"
              defaultValue={optionsStatistical[0]}
              onChange={(value) => {
                props.onchangeTypeSearch(value);
              }}
            />
          </div>
        </div>
      </Col>
      <Col>
        <OverlayWrapper active={props.loading}>
          <Bar options={options} data={data} />
        </OverlayWrapper>
      </Col>
    </Row>
  );
}

const mapStateToProps = (state) => ({
  ...state.reportStore
});
const mapDispatchToProps = {};
export default connect(mapStateToProps, mapDispatchToProps)(React.memo(SummaryGraph, areEqual));
function areEqual(prevProps, nextProps) {
  // const isNotChangeFieldTruckingFee = ['truckingFee'].some((field) => prevProps[field] === nextProps[field]);
  // const isNotChangeDisplayColumns = prevProps.displayColumns === nextProps.displayColumns;
  // const isNotChangeField = isNotChangeDisplayColumns && isNotChangeFieldTruckingFee;
  // if (isNotChangeField) {
  //   return true;
  // } else {
  //   return false;
  // }
  const isChange = nextProps.activeTab === '2' && prevProps.reports !== nextProps.reports;
  return !isChange;
}
