import React, { Fragment } from 'react';
import { Line } from 'react-chartjs-2';
import moment from 'moment';
const LINE_COLOR = [
    [75, 192, 192],
    [255, 155, 0]
]

const LINE_COLOR_WITH_ALPHA = Array.from({length: 2}, (element, index) => {
    return (alpha) => `rgba(${LINE_COLOR[index].join(",")},${alpha ? alpha : 1})`;
});
const LEGENDS = [
    {
        index: 'NewConsignmentCnt',
        label: 'Lô hàng'
    },
    {
        index: 'NewTruckingCnt',
        label: 'Điều xe'
    }
];

class ConsignmentDriverPlanInfoChart extends React.Component {

    getChartDatasets(datasets) {
        const labels = datasets.map(data => {
            let dateFormat = '';
            if (data.CreateDate) {
                const dateString = data.CreateDate.substring(0, 10);
                const date = moment(dateString);
                dateFormat = date.format('DD/MM');
            }
            return dateFormat;
        });
        const newDatasets = LEGENDS.map((legend, legendIndex) => {
            const data = datasets.map(data => {
                return data[legend.index];
            });
            return {
                label: legend.label,
                fill: true,
                // lineTension: 0.4,
                backgroundColor: LINE_COLOR_WITH_ALPHA[legendIndex](0.4),
                borderColor: LINE_COLOR_WITH_ALPHA[legendIndex](1),
                borderCapStyle: 'butt',
                borderDash: [],
                borderDashOffset: 0.0,
                borderJoinStyle: 'miter',
                pointBorderColor: LINE_COLOR_WITH_ALPHA[legendIndex](1),
                pointBackgroundColor: '#fff',
                pointBorderWidth: 1,
                pointHoverRadius: 5,
                pointHoverBackgroundColor: LINE_COLOR_WITH_ALPHA[legendIndex](1),
                pointHoverBorderColor: LINE_COLOR_WITH_ALPHA[legendIndex](1),
                pointHoverBorderWidth: 2,
                pointRadius: 1,
                // pointHitRadius: 2,
                data: data
            }
        });
        const data = {
            labels: labels,
            datasets: newDatasets
        }
        return data;
    }
    render() {
        const { datasets } = this.props;
        const data = this.getChartDatasets(datasets);
        
        return (
            <Fragment>
                <Line data={data} ></Line>
            </Fragment>
        );
    }
}

export default ConsignmentDriverPlanInfoChart;