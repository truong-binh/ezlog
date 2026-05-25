import moment from "moment"

export const initialValue = {
    page: 1,
    pageSize: 100,
    // month: moment().format('yyyy-MM'),
    startDate: moment().startOf('month'),
    endDate: moment(),
    modedate: 4,
    isfetchMore: true
}

export const convertParams = (params) => {
    return {
        ...params,
        startDate: moment(params.startDate).format('YYYY-MM-DD'),
        endDate: moment(params.endDate).format('YYYY-MM-DD'),
    };
}