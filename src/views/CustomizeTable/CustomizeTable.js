// import Pagination from 'react-js-pagination';
import React, { Fragment } from "react";
import { ContextMenu, ContextMenuTrigger, MenuItem } from "react-contextmenu";
import InfiniteScroll from "react-infinite-scroll-component";
// import ReactMultiSelectCheckboxes from 'react-multiselect-checkboxes';
import { connect } from "react-redux";
import { ViewportList } from "react-viewport-list";
import { Button, Input, InputGroup, Table } from "reactstrap";
import {
  extractDisplayColumnInfo,
  fillColSpanForColumns,
  fillRowSpanForColumns,
} from "commons/columnTreeUtils";
import { fillUpRecord } from "commons/exportUtils";
import * as MathUtils from "commons/MathUtils";
import { toFloat } from "commons/MathUtils";
import {
  isArrayEqual,
  isNull,
  isNullOrEmpty,
  removeAccents,
  getLeftValue,
} from "commons/utils";
import {
  DRIVER_PLAN_HIGHLIGHT_COLORS,
  // MIN_TABLE_HEIGHT,
  EMPTY_PAGING_RESULT_MSG,
  OPERATED_ITEM_COLOR,
  PAGE_SIZE,
  TABLE_HEADER_BACKGROUND_COLOR,
  TABLE_HEADER_COLOR,
} from "const/common";
import _ from "lodash";
import PropTypes from "prop-types";
import styled, { css } from "styled-components";
import { ConditionalWrapper } from "views/ConditionalWrapper";
import CustomInputCheckbox from "views/CustomInputCheckbox";
import CustomizePagination from "views/CustomizePagination/CustomizePagination";
import DeletePopConfirm from "views/DeletePopConfirm";
import TableLoading from "views/OverlayLayer/OverlayLayer";

import { FreezeTr, Wrapper } from "./styled_components";

import "./style.css";

const NO_COL_WIDTH = 50;
const ACTION_COL_WIDTH = 200;
const PADDING_TOP_BOTTOM = 3;
const TABLE_BODY_START_FIXED_POSITION = 49 + 100;
const MAX_PAGE_SIZE = 1500;
// const TABLE_HEAD_START_FIXED_POSITION = 53;
const TABLE_HEAD_NORMAL_HEIGHT = 49;
 const MONEY_FIELDS = [
      'PaymentOnBehalfAmount',
      'InternalSettlementAmount',
      'SettlementAmount',
    ];
export const FilterRow = "FilterRow";
const propTypes = {
  dataSource: PropTypes.array,
  column: PropTypes.oneOfType([PropTypes.array, PropTypes.object]),
  pagination: PropTypes.object,
  hover: PropTypes.bool,
  bordered: PropTypes.bool,
  striped: PropTypes.bool,
  responsive: PropTypes.bool,
  className: PropTypes.string,
  pageSize: PropTypes.number,
  size: PropTypes.bool,
  dark: PropTypes.bool,
  loading: PropTypes.bool,
  keepPositionWhenChangeData: PropTypes.bool,
  updateScrollTo: PropTypes.shape({
    x: PropTypes.number,
    y: PropTypes.number,
  }),
  formatRow: PropTypes.arrayOf(
    PropTypes.shape({
      condition: PropTypes.func,
      style: PropTypes.object,
    }),
  ),
  allowSelection: PropTypes.bool,
  numberAlign: PropTypes.bool,
  haveTypesIndex: PropTypes.bool,
  groupBy: PropTypes.shape({
    columnIndex: PropTypes.string, // Column index to be grouped by
    aggregations: PropTypes.arrayOf(
      PropTypes.shape({
        index: PropTypes.oneOfType([PropTypes.number, PropTypes.string]), // calculating aggregation on this field in normal case
        maskIndex: PropTypes.oneOfType([PropTypes.number, PropTypes.string]), // Calculating aggregation on this field instead of "index" field
        func: PropTypes.oneOf(["sum", "avg", "min", "max", "first", "last"]), // aggregate function in MathUtils
        getValue: PropTypes.func,
      }),
    ),
    isAllowRecalculateIndex: PropTypes.bool, // Recalculate index of aggregate children in each group
  }),
  summaryBy: PropTypes.shape({
    label: PropTypes.string, // Label to display as summary display name
    aggregations: PropTypes.arrayOf(
      PropTypes.shape({
        index: PropTypes.oneOfType([PropTypes.number, PropTypes.string]), // calculating aggregation on this field in normal case
        maskIndex: PropTypes.oneOfType([PropTypes.number, PropTypes.string]), // Calculating aggregation on this field instead of "index" field
        func: PropTypes.oneOf(["sum", "avg", "min", "max", "first", "last"]), // aggregate function in MathUtils
      }),
    ),
  }),
  isBulkData: PropTypes.bool, // Co phải dữ liệu lấy 1 lần hay không
  isPageable: PropTypes.bool, // Nếu dữ liêu lấy 1 lần thì có phân trang cho nó không
  contextMenuProps: PropTypes.shape({
    showContextMenu: PropTypes.bool,
    contextMenus: PropTypes.arrayOf(
      PropTypes.shape({
        icon: PropTypes.string,
        color: PropTypes.string,
        text: PropTypes.string,
      }),
    ),
    handleClick: PropTypes.func,
  }),
  isColumnFixed: PropTypes.bool, // Freeze 1 cột
  deleteBulk: PropTypes.shape({
    field: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    onClickDeleteBulk: PropTypes.func,
    isRenderRowDelete: PropTypes.bool,
    onClickCheckbox: PropTypes.func,
    renderTitle: PropTypes.oneOfType([PropTypes.func]),
  }),
  freezeColumns: PropTypes.arrayOf(PropTypes.number), // Số thứ tự của cột cần freeze, bắt đầu từ 1,
  fixHeaderAt: PropTypes.number,
  headerZIndex: PropTypes.number,
  columnsFixed: PropTypes.number,
  onRowDoubleClick: PropTypes.func,
};

const defaultProps = {
  dataSource: [],
  column: [],
  pagination: {},
  freezeColumns: [],
  fixHeaderAt: 100,
  headerZIndex: 0,
};

const STT_COL = ["stt", "no", "no.", "index"];

const TableEmpty = styled.tr`
  width: 100%;
  height: 108px;
  background: #ffffff;

  td {
    padding: 0;
    border-radius: 0px 0px 5px 5px;
  }

  td > div {
    display: flex;
    flex-direction: column;
    justify-content: center;
    background: #ffffff;
    height: 220px;
    font-size: 1.3rem;
    font-weight: 400;
    text-align: center;
    vertical-align: middle;
    border-collapse: collapse;
    border-top: 1px solid #f1f1f2 !important;
    border-radius: 0px 0px 5px 5px;
  }
`;

const StickyTh = styled.th`
  background: #dce5ed;
  border: 1px solid #dee2e6;
  color: #000000;
  margin: 0;
  padding: 8px 12px;
  position: -webkit-sticky;
  position: sticky;
  height: 40px;
  text-transform: uppercase;
  font-weight: 600;
  font-size: 12px;
  letter-spacing: 0.5px;
  ${({ level = 1, fixHeaderAt = 105, zIndex = 0 }) => {
    const topOffset =
      fixHeaderAt === 0
        ? (level - 1) * 40
        : fixHeaderAt + (level - 1) * 30 - 3;
    return css`
      top: ${topOffset}px;
      z-index: ${zIndex};
    `;
  }}
`;

const widthCheckboxCell = 40;

class CustomizeTable extends React.PureComponent {
  constructor(props) {
    super(props);
    this.state = {
      currentPage: 1,
      pageSize: 20,
      data: defaultProps.dataSource,
      tableHeight: 0,
      selectedRow: -1,
      // bulk delete
      allChecked: false,
      checkedItems: {},
      // filter
      dataFilters: props.defaultFilters ? props.defaultFilters : {},
      dataFilterOptions: {},
      typing: null,
      maxPageSize: props.maxPageSize ?? 1500,
      columnsFixed: 0,
      columnWithRowAndColSpan: [],
      column: [],
    };
    this.clickTimer = null;
    this.onChangePage = this.onChangePage.bind(this);
    this.pagination = React.createRef();
    this.divRef = React.createRef();
    this.tableHeadRef = React.createRef();
    this.tableBodyRef = React.createRef();
  }

  // shouldComponentUpdate(nextProps, nextState) {
  //   const objState = [
  //     'dataFilters',
  //     'dataFilterOptions',
  //     'checkedItems',
  //     'pagination',
  //     'filterBy',
  //     'tableHeadPositionStyle',
  //     'selectedData',
  //     'tableBorderStyle',
  //     'cellBorderStyle'
  //   ];
  //   const arrayState = ['data', 'columnWithRowAndColSpan', 'column', 'dataSource'];

  //   const objProps = ['pagination', 'summaryBy', 'contextMenuProps', 'filterBy'];
  //   const arrayProps = ['freezeColumns', 'dataSource', 'column', 'formatRow'];

  //   let otherTypeProps = { ...this.props };
  //   [...objProps, ...arrayProps].forEach((item) => delete otherTypeProps[item]);
  //   let otherTypeState = { ...this.state };
  //   [...objState, ...arrayState].forEach((item) => delete otherTypeState[item]);

  //   const compareObjState = objState.some((el) => {
  //     return !_.isEqual(this.state[el], nextState[el]);
  //   });
  //   const compareArrayState = arrayState.some((el) => {
  //     return !isArrayEqual(this.state[el], nextState[el]);
  //   });

  //   const compareObj = objProps.some((el) => {
  //     return !_.isEqual(this.props[el], nextProps[el]);
  //   });
  //   const compareArray = arrayProps.some((el) => {
  //     return !isArrayEqual(this.props[el], nextProps[el]);
  //   });

  //   const comparePropsOther = Object.keys(otherTypeProps).some((el) => {
  //     if (this.props[el] !== nextProps[el]) console.log(el);
  //     return this.props[el] !== nextProps[el];
  //   });
  //   const compareStateOther = Object.keys(otherTypeState).some((el) => {
  //     return this.state[el] !== nextState[el];
  //   });

  //   console.log(
  //     '🚀 ~ file: CustomizeTable.js ~ line 209 ~ CustomizeTable ~ shouldComponentUpdate ~ propsChange',
  //     compareObj,
  //     compareArray,
  //     comparePropsOther,
  //     compareObjState,
  //     compareArrayState,
  //     compareStateOther
  //   );
  //   return compareObj || compareArray || comparePropsOther || compareObjState || compareArrayState || compareStateOther;
  //   // return true;
  // }

  componentDidMount() {
    const {
      dataSource,
      pageSize = this.props.pageSize ||
        import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE,
    } = this.props;
    setTimeout(() => {
      this.setState({
        data: dataSource.slice(0, 10),
        pageSize,
      });
    }, 0);
    this.tick = false;
  }

  static getDerivedStateFromProps(props, state) {
    const { dataSource, pagination, filterBy } = props;
    const tableStyle = CustomizeTable.getTableStyle(props, state);
    const dataFilterOptions = CustomizeTable.calculateDataFilterOptions(
      props,
      state,
    );
    let dataFilters = state.dataFilters;
    if (
      props.filterByDefault !== state.filterByDefault &&
      props.filterByDefault !== undefined &&
      props.filterByDefault !== null
    ) {
      dataFilters = props.filterByDefault;
    }
    let columnsFixed = state.columnsFixed;
    let column = state.column;
    if (
      props.column !== state.column ||
      props.columnsFixed !== state._columnsFixedProp
    ) {
      column = props.column;
      const leafColumns = extractDisplayColumnInfo(props.column || []);
      columnsFixed = Math.min(props.columnsFixed || 0, leafColumns.length);
    }
    return {
      ...state,
      dataSource,
      pagination,
      ...tableStyle,
      filterBy,
      dataFilterOptions,
      dataFilters,
      columnsFixed,
      column,
      _columnsFixedProp: props.columnsFixed,
    };
  }

  static calculateDataFilterOptions(props, state) {
    const dataFilterOptions = state.dataFilterOptions ?? {};
    if (
      props.filterBy &&
      props.dataSource &&
      (props.filterBy !== state.filterBy ||
        props.dataSource !== state.dataSource)
    ) {
      const { filterBy, dataSource } = props;
      Object.keys(filterBy).forEach((columnIndex) => {
        if (filterBy[columnIndex] === "select") {
          const dataFilterOption = dataSource.reduce((acc, record) => {
            const recordValue = record[columnIndex];
            if (Array.isArray(recordValue)) {
              recordValue.forEach((item) =>
                CustomizeTable.addDataItem(acc, item),
              );
            } else {
              CustomizeTable.addDataItem(acc, recordValue);
            }
            return acc;
          }, []);

          dataFilterOptions[columnIndex] = dataFilterOption.map((item) => ({
            label: item,
            value: item,
            className: "react-select-option",
          }));
        } else if (filterBy[columnIndex]?.functionGetOption) {
          const functionGetOption = filterBy[columnIndex].functionGetOption;
          const dataFilterOption = dataSource.reduce((acc, record) => {
            const recordValue = functionGetOption(record[columnIndex]);
            if (Array.isArray(recordValue)) {
              recordValue.forEach((item) =>
                CustomizeTable.addDataItem(acc, item),
              );
            } else {
              CustomizeTable.addDataItem(acc, recordValue);
            }
            return acc;
          }, []);

          dataFilterOptions[columnIndex] = dataFilterOption.map((item) => ({
            label: item,
            value: item,
            className: "react-select-option",
          }));
        } else if (
          typeof filterBy[columnIndex] !== "string" &&
          columnIndex !== "onSearch"
        ) {
          const optionsFilterByArray = Array.isArray(filterBy[columnIndex])
            ? filterBy[columnIndex]
            : [];
          const optionsFilterByObject = filterBy[columnIndex]?.options
            ? filterBy[columnIndex].options
            : [];
          const dataFilterOption =
            optionsFilterByObject && optionsFilterByObject.length
              ? optionsFilterByObject
              : optionsFilterByArray;
          dataFilterOptions[columnIndex] = dataFilterOption.map((item) => ({
            ...item,
            className: "react-select-option",
          }));
        }
      });
    }
    return dataFilterOptions;
  }

  static getTableStyle(props, state) {
    const dataSourceIsChanged = props.dataSource !== state.dataSource;
    const paginationIsChanged =
      props.pagination?.current !== state.pagination?.current;
    let tableStyle = {};
    if (dataSourceIsChanged || paginationIsChanged) {
      tableStyle = { selectedRow: -1 };
      if (props.keepPositionWhenChangeData) {
        tableStyle = {
          ...tableStyle,
          tableHeadPositionStyle: {},
          tableBorderStyle: {},
          cellBorderStyle: {},
        };
      }
    }
    return tableStyle;
  }

  static addDataItem(acc, item) {
    if (!acc.includes(item)) {
      acc.push(item);
    }
  }
  onUpdatePageSize(e) {
    var pageSize = e?.target?.value;
    pageSize = !pageSize || pageSize < 0 ? 1 : pageSize;
    this.setState({
      pageSize: pageSize,
    });
    if (this.props.pagination?.onChangePageSize) {
      this.props.pagination.onChangePageSize(pageSize);
    }
  }
  onChangePageSize(e) {
    var pageSize = e?.target?.value;
    pageSize =
      pageSize > this.state.maxPageSize
        ? this.state.maxPageSize
        : parseInt(pageSize);
    this.setState({
      pageSize: pageSize,
    });
  }

  onChangePage(currentPage) {
    this.setState({
      currentPage,
    });
    if (this.props.pagination?.onChange !== undefined) {
      this.props.pagination.onChange(currentPage);
    }
  }
  mapTableBody(data, page, pageSize) {
    const { isBulkData, isPageable } = this.props;
    let result = data;
    if (isBulkData && isPageable) {
      const pageStartIndex = pageSize * (page - 1);
      const pageEndIndex = pageSize * page;
      result = data.slice(pageStartIndex, pageEndIndex);
    }

    return result;
  }

  renderHeaderTreeColumns(columnWithRowAndColSpan, level, startLeft = 0) {
    if (columnWithRowAndColSpan.length === 0) {
      return null;
    }
    const { freezeColumns, column, isColumnFixed, deleteBulk, columnsFixed } =
      this.props;
    const columnDataInfos = extractDisplayColumnInfo(column);
    const queue = [];
    const CustomTr = ({ children, className, ...props }) =>
      level === 1 ? (
        <FreezeTr {...props} className={className}>
          {children}
        </FreezeTr>
      ) : (
        <tr className={className}>{children}</tr>
      );
    const freezeTrProps =
      level === 1 ? { freezeColumns, columns: columnDataInfos } : {};
    const fixedClass = this.getFixedColumnClass(
      this.props.sidebarShow,
      this.props.minimize,
    );
    const columnsFixedState = this.state.columnsFixed;
    const columnsFixedAfterCheckbox = deleteBulk
      ? columnsFixedState - 1
      : columnsFixedState;
    let left = startLeft;
    let startChildLeft = 0;
    return (
      <Fragment>
        <CustomTr
          key={columnWithRowAndColSpan.reduce(
            (acc, element) => `${acc}_${element.index}`,
            "",
          )}
          {...freezeTrProps}
          sidebarShow={this.props.sidebarShow}
          minimize={this.props.minimize}
        >
          {columnWithRowAndColSpan.map((column, i) => {
            const isFixedColumn =
              (((i === 1 && isColumnFixed) || i < columnsFixed) &&
                level === 1) ||
              (column?.isParentFixed ? true : false);
            const prevLeft = left;
            // start sticky left form first child fixed
            startChildLeft =
              isFixedColumn &&
              column.SysSettingGrids &&
              column.SysSettingGrids.length &&
              !startChildLeft
                ? prevLeft
                : startChildLeft;
            left += this.getStickyColumnWidth(column);
            const leftStyle = isFixedColumn
              ? {
                  position: "sticky",
                  left: prevLeft,
                  zIndex: 15,
                  background: TABLE_HEADER_BACKGROUND_COLOR,
                }
              : {};

            const isCellFixedLeftLast =
              isFixedColumn &&
              (level === 1
                ? i === columnsFixed - 1
                : column?.SysSettingGridsParentLength - 1 === i &&
                  column?.isParentFixedLast);
            let classNameTd =
              "text-center" +
              (column.headerClassName ? `${column.headerClassName}` : "") +
              (isFixedColumn ? " " + fixedClass : "");
            const isLastLeft = isCellFixedLeftLast;
            classNameTd += isLastLeft ? " table-cell-fix-left-last" : "";
            return (
              <StickyTh
                level={level}
                fixHeaderAt={this.props.fixHeaderAt}
                zIndex={this.props.headerZIndex}
                key={i}
                className={classNameTd}
                style={{
                  verticalAlign: "middle",
                  paddingTop: PADDING_TOP_BOTTOM,
                  paddingBottom: PADDING_TOP_BOTTOM,
                  ...(column.headerStyle ? column.headerStyle : undefined),
                  ...leftStyle,
                }}
                colSpan={column.colSpan}
                rowSpan={column.rowSpan}
              >
                {column.label}
              </StickyTh>
            );
            if (column.SysSettingGrids && column.SysSettingGrids.length) {
              column.SysSettingGrids.forEach((child) => {
                queue[queue.length] = {
                  ...child,
                  isParentFixed: isFixedColumn,
                  isParentFixedLast: isCellFixedLeftLast,
                  SysSettingGridsParentLength: column.SysSettingGrids.length,
                };
              });
            }
            return renderColumn;
          })}
        </CustomTr>
        {this.renderHeaderTreeColumns(queue, ++level, startChildLeft)}
      </Fragment>
    );
  }

  renderColumnHeaderArray(columns) {
    // Extract only leaf columns (no grouped headers)
    const leafColumns = extractDisplayColumnInfo(columns);
    return this.renderFlatHeaders(leafColumns);
  }

  renderFlatHeaders(leafColumns) {
    const { freezeColumns, column, isColumnFixed, deleteBulk } = this.props;
    const columnDataInfos = extractDisplayColumnInfo(column);
    const fixedClass = this.getFixedColumnClass(
      this.props.sidebarShow,
      this.props.minimize,
    );
    let left = 0;

    return (
      <FreezeTr
        freezeColumns={freezeColumns}
        columns={columnDataInfos}
        sidebarShow={this.props.sidebarShow}
        minimize={this.props.minimize}
      >
        {leafColumns.map((column, i) => {
          const isFixedColumn =
            (i === 1 && isColumnFixed) || i < this.state.columnsFixed;
          const prevLeft = left;
          left += this.getStickyColumnWidth(column);
          const leftStyle = isFixedColumn
            ? {
                position: "sticky",
                left: prevLeft,
                zIndex: 15,
                background: TABLE_HEADER_BACKGROUND_COLOR,
              }
            : {};

          const isLastLeft = isFixedColumn && i === this.state.columnsFixed - 1;
          let classNameTd =
            "text-center " +
            (column.headerClassName ? `${column.headerClassName} ` : "") +
            (isFixedColumn ? fixedClass : "");
          classNameTd += isLastLeft ? " table-cell-fix-left-last" : "";
          const isActionCol = column.index === "actions";
          if (isActionCol) {
            classNameTd += " sticky-right-column";
          }

          return (
            <StickyTh
              level={1}
              fixHeaderAt={this.props.fixHeaderAt}
              zIndex={this.props.headerZIndex}
              key={i}
              className={classNameTd}
              style={{
                verticalAlign: "middle",
                paddingTop: PADDING_TOP_BOTTOM,
                paddingBottom: PADDING_TOP_BOTTOM,
                ...(this.props.fixHeaderAt === 0 ? { top: 0 } : {}),
                ...(isActionCol
                  ? {
                      position: "sticky",
                      right: 0,
                      zIndex: 15,
                      width: ACTION_COL_WIDTH,
                      minWidth: ACTION_COL_WIDTH,
                      maxWidth: ACTION_COL_WIDTH,
                      background: TABLE_HEADER_BACKGROUND_COLOR,
                      boxShadow: "-2px 0 4px rgba(0,0,0,0.08)",
                    }
                  : {}),
                ...(column.headerStyle ? column.headerStyle : undefined),
                ...leftStyle,
              }}
            >
              {column.label}
            </StickyTh>
          );
        })}
      </FreezeTr>
    );
  }

  onChangeBulkSelectAll = (event) => {
    const { dataSource, deleteBulk } = this.props;
    const checked = event.target.checked;
    const stateCheckedItems = {};
    dataSource.forEach(
      (record) =>
        (stateCheckedItems[toString(record[deleteBulk.field])] =
          !record.disabledSelectButton ? checked : false),
    );

    const entriesToDelete = deleteBulk
      ? dataSource.filter(
          (record) => stateCheckedItems[record[deleteBulk.field]],
        )
      : [];

    if (deleteBulk.onClickCheckbox) {
      deleteBulk.onClickCheckbox(entriesToDelete);
    }
    this.setState({ checkedItems: stateCheckedItems });
  };

  getEntriesToDelete(dataSource, deleteBulk) {
    const entriesToDelete = deleteBulk
      ? dataSource.filter(
          (record) => this.state.checkedItems[record[deleteBulk.field]],
        )
      : [];
    return entriesToDelete;
  }

  renderHeader(column) {
    const { dataSource, deleteBulk } = this.props;
    const entriesToDelete = this.getEntriesToDelete(dataSource, deleteBulk);
    const dataSourceCanDelete = dataSource.filter(
      (item) => !item.disabledSelectButton,
    );
    const value =
      (dataSourceCanDelete.length === entriesToDelete.length ||
        dataSource.length === entriesToDelete.length) &&
      dataSourceCanDelete.length > 0 &&
      entriesToDelete.length > 0;
    const columns = deleteBulk
      ? [
          {
            index: "checkAll",
            label: (
              <CustomInputCheckbox
                entriesToDelete={entriesToDelete}
                isAll
                name="all"
                onChange={this.onChangeBulkSelectAll}
                value={value}
              />
            ),
            Size: widthCheckboxCell,
          },
          ...column,
        ]
      : column;
    return this.renderColumnHeaderArray(columns);
  }

  // extractColumnDataInfo(columns) {
  //   const leaves = [];
  //   const tree = { SysSettingGrids: columns}
  //   findAllLeaves(tree, leaves);
  //   return leaves;
  // }

  findDepth(record, columnInfos) {
    let depth = 1;
    columnInfos.forEach((columnName) => {
      const data = record[columnName];
      if (data && Array.isArray(data)) {
        const dataDepth = data.length;
        if (depth < dataDepth) {
          depth = dataDepth;
        }
      }
    });
    return depth;
  }

  formatRowByCondition(record, index) {
    let rowStyle = {};
    if (this.props.formatRow && Array.isArray(this.props.formatRow)) {
      this.props.formatRow.forEach((element) => {
        const isMatched = element.condition
          ? element.condition(record, index)
          : false;
        if (isMatched) {
          // merge 2 object, obj2 overwrite obj1
          rowStyle = { ...rowStyle, ...element.style };
        }
      });
    }
    return rowStyle;
  }

  formatCellStyle(columnDataInfos, columnIndex) {
    let cellStyle = columnDataInfos[columnIndex]?.cellStyle
      ? columnDataInfos[columnIndex]?.cellStyle
      : {
          verticalAlign: "middle",
          paddingTop: PADDING_TOP_BOTTOM,
          paddingBottom: PADDING_TOP_BOTTOM,
        };
    if (Array.isArray(columnDataInfos)) {
      cellStyle = {
        ...cellStyle,
        ...columnDataInfos[columnIndex].bodyStyle,
      };
    }
    return cellStyle;
  }

  formatCellClassName(columnDataInfos, columnIndex) {
    let cellClassNames = {};
    const { loading } = this.props;
    if (loading) {
      cellClassNames["loading"] = "loading";
    }
    if (Array.isArray(columnDataInfos)) {
      const bodyClassNames = columnDataInfos[columnIndex].bodyClassName
        ? columnDataInfos[columnIndex].bodyClassName.split(" ")
        : [];
      bodyClassNames.forEach((className) => {
        if (className !== "") {
          cellClassNames[className] = className;
        }
      });
    }
    cellClassNames = Object.keys(cellClassNames).join(" ");
    return cellClassNames;
  }

  isNullOrObjectOrEmptyArray(array) {
    if (!array || !Array.isArray(array) || array.length === 0) return true;
    else return false;
  }

  getSelectionStyle(record, columnDataInfos) {
    if (this.isNullOrObjectOrEmptyArray(columnDataInfos)) return {};
    let selectedRowStyle = {};
    const checkedItems = this.state.checkedItems;
    const field = this.props?.deleteBulk?.field;
    const fieldCheck = field ? record[field] : null;
    const checked = fieldCheck && checkedItems && checkedItems[fieldCheck];
    if (columnDataInfos.length > 0) {
      const firstRowIndex = this.getIndexCol(columnDataInfos);
      const stt = record[firstRowIndex];
      const hasSelectionColor = this.props.allowSelection
        ? this.props.haveTypesIndex
          ? record.index === this.state.selectedRow
          : stt === this.state.selectedRow
        : null;
      const hasBackgroundColor = !isNullOrEmpty(record.backgroundWarning);
      if (hasSelectionColor && hasBackgroundColor) {
        selectedRowStyle = {
          backgroundColor: DRIVER_PLAN_HIGHLIGHT_COLORS.SELECT_ARISING_POINT,
        };
      } else if (hasSelectionColor && !hasBackgroundColor) {
        selectedRowStyle = {
          backgroundColor: OPERATED_ITEM_COLOR,
        };
      } else if (hasBackgroundColor) {
        selectedRowStyle = {
          backgroundColor: DRIVER_PLAN_HIGHLIGHT_COLORS.ARISING_POINT,
        };
      } else if (checked) {
        selectedRowStyle = {
          backgroundColor: DRIVER_PLAN_HIGHLIGHT_COLORS.CHECKED,
        };
      }
    }
    return selectedRowStyle;
  }

  onChangeBulk = (event, Id) => {
    const checked = event.target.checked;
    const stateCheckedItems = { ...this.state.checkedItems };
    stateCheckedItems[toString(Id)] = checked;
    this.setState({ checkedItems: stateCheckedItems });
    const { dataSource, deleteBulk } = this.props;
    const entriesToDelete = deleteBulk
      ? dataSource.filter(
          (record) => stateCheckedItems[record[deleteBulk.field]],
        )
      : [];
    if (deleteBulk.onClickCheckbox) {
      deleteBulk.onClickCheckbox(entriesToDelete);
    }
  };

  getFixedColumnClass(sidebarShow, minimize) {
    return sidebarShow && minimize
      ? "fixed-column_showSideBar_minimize"
      : "fixed-column_disappearSideBar";
  }

  getStickyColumnWidth(column) {
    if (!column) return 100;
    if (column.Size) return Number(column.Size) || 100;
    const width =
      column.headerStyle?.width ??
      column.bodyStyle?.width ??
      column.headerStyle?.minWidth ??
      column.bodyStyle?.minWidth;
    if (width != null) {
      const parsed = parseInt(String(width), 10);
      if (!Number.isNaN(parsed)) return parsed;
    }
    const name = (column.index || "").toLowerCase();
    if (STT_COL.includes(name)) return NO_COL_WIDTH;
    if (name === "actions") return ACTION_COL_WIDTH;
    if (name === "consignmentcode") return 150;
    return 100;
  }

  renderFirstRow(record, columnDataInfos, rowConditionalStyle, recordDepth) {
    const { freezeColumns, isColumnFixed } = this.props;
    const { columnsFixed } = this.state;
    let selectedRowStyle = this.getSelectionStyle(record, columnDataInfos);
    const recordIndex = this.getIndexValue(record, columnDataInfos);
    const { dataSource, deleteBulk } = this.props;
    const entriesToDelete = this.getEntriesToDelete(dataSource, deleteBulk);

    const styleRow = {
      ...rowConditionalStyle,
      ...selectedRowStyle,
    };
    const fixedClass = this.getFixedColumnClass(
      this.props.sidebarShow,
      this.props.minimize,
    );
    const leftStyleCheckox = {
      left: 0,
    };
    const columnsFixedAfterCheckbox = deleteBulk
      ? columnsFixed - 1
      : columnsFixed;
    let left = deleteBulk ? widthCheckboxCell : 0;
    return (
      <FreezeTr
        style={styleRow}
        onClick={() => this.handleRowClick(record, columnDataInfos)}
        freezeColumns={freezeColumns}
        columns={columnDataInfos}
        sidebarShow={this.props.sidebarShow}
        minimize={this.props.minimize}
      >
        {deleteBulk ? (
          <td
            className={(columnsFixed ? fixedClass + " " : "") + "text-center"}
            style={{
              verticalAlign: "middle",
              ...leftStyleCheckox,
              ...styleRow,
            }}
            rowSpan={recordDepth}
          >
            <CustomInputCheckbox
              disabled={record.disabledSelectButton}
              entriesToDelete={entriesToDelete}
              isAll={false}
              name={`checked${record[deleteBulk.field]}`}
              onChange={(event) =>
                this.onChangeBulk(event, record[deleteBulk.field])
              }
              value={
                entriesToDelete.filter(
                  (entry) =>
                    toString(entry[deleteBulk.field]) ===
                    toString(record[deleteBulk.field]),
                ).length > 0
              }
            />
          </td>
        ) : null}
        {columnDataInfos.map((columnDataInfo, columnIndex) => {
          const index = columnDataInfo.index;
          const cellStyle = this.formatCellStyle(columnDataInfos, columnIndex);
          const cellClassNames = this.formatCellClassName(
            columnDataInfos,
            columnIndex,
          );
          const recordIndexData = record[index];
          const recordIndexDataIsArray = Array.isArray(recordIndexData);
          const rowSpan =
            recordIndexDataIsArray && recordIndexData.length > 1
              ? 1
              : recordDepth;
          let cellData = recordIndexDataIsArray
            ? recordIndexData[0]
            : recordIndexData;
          let cellDataIsNumber = false;
          if (cellData || cellData === 0) {
            const cellDataIsObject = typeof cellData === "object";
            const cellDataIsComponent =
              cellData["$$typeof"] === Symbol.for("react.element");
            if (cellDataIsObject && !cellDataIsComponent) {
              cellData = undefined;
            }
            // căn lề phải cho số (giá tiền, lít dầu,...)
            // Mặc định là có căn lề phải cho đối với giá trị có thể chuyển thành số
            if (this.props.numberAlign !== false) {
              cellDataIsNumber = this.isAllowNumberAlign(cellData);
            }
          }
          const stt = this.getIndexValue(record, columnDataInfos);
          //TODO:  style fixed column
          const isFixedColumn =
            (columnIndex === 1 && isColumnFixed) ||
            columnIndex < columnsFixedAfterCheckbox;
          const lastLeft = left;
          left += this.getStickyColumnWidth(columnDataInfo);
          const leftStyle = isFixedColumn
            ? {
                position: "sticky",
                left: lastLeft,
                zIndex: 4,
                minWidth: this.getStickyColumnWidth(columnDataInfo),
                backgroundColor: styleRow?.backgroundColor ?? "#fff",
              }
            : {};
          //END:  style fixed column
          let classNameTd = isFixedColumn ? fixedClass : cellClassNames;
          const isLastLeft = columnIndex === columnsFixedAfterCheckbox - 1;
          classNameTd += isLastLeft ? " table-cell-fix-left-last" : "";
          const isActionCol = index === "actions";
          return (
            <td
              className={classNameTd + (isActionCol ? " sticky-right-column" : "")}
              style={{
                ...cellStyle,
                ...(isFixedColumn ? leftStyle : {}),
                ...(isActionCol
                  ? {
                      position: "sticky",
                      right: 0,
                      zIndex: 1,
                      width: ACTION_COL_WIDTH,
                      minWidth: ACTION_COL_WIDTH,
                      maxWidth: ACTION_COL_WIDTH,
                      background: styleRow?.backgroundColor ?? "#fff",
                      boxShadow: "-2px 0 4px rgba(0,0,0,0.08)",
                    }
                  : {}),
                textAlign: cellDataIsNumber ? "right" : "left",
                border: "1px solid #dee2e6",
                ...(!isActionCol ? { cursor: "pointer" } : {}),
              }}
              key={columnIndex}
              rowSpan={rowSpan}
              {...(isActionCol ? { "data-sticky-right": "true" } : {})}
              onDoubleClick={
                isActionCol
                  ? undefined
                  : (e) => this.handleCellDoubleClick(e, record)
              }
              onClick={() =>
                this.setState({
                  selectedCol: `${record.Id}-${index}`,
                  selectedData: { recordId: record.Id, index },
                })
              }
              title={typeof cellData === 'string' ? cellData : ''}
            >
              <ConditionalWrapper
                condition={
                  this.props.contextMenuProps?.showContextMenu &&
                  this.state.selectedCol === `${record.Id}-${index}`
                }
                wrapper={(children) => (
                  <ContextMenuTrigger id={`customize_table_ctx_menu_id`}>
                    <div style={{ width: "100%", height: "100%" }}></div>
                    {children}
                  </ContextMenuTrigger>
                )}
              >
                <div>{cellData}</div>
              </ConditionalWrapper>
            </td>
          );
        })}
      </FreezeTr>
    );
  }

  getIndexCol(columnDataInfos) {
    let index = "";
    columnDataInfos.forEach((column) => {
      const columnIndex = column.index;
      if (!columnIndex) return;
      const lowerColumnIndex = `${columnIndex}`.toLowerCase();
      if (STT_COL.includes(lowerColumnIndex)) {
        index = columnIndex;
      }
    });
    return index;
  }

  getIndexValue(record, columnDataInfos) {
    const indexCol = this.getIndexCol(columnDataInfos);
    const stt = record[indexCol];
    return stt;
  }

  handleRowClick = (record, columnDataInfos) => {
    if (this.clickTimer) {
      clearTimeout(this.clickTimer);
      this.clickTimer = null;
      return; // double click đang xảy ra, bỏ qua single click
    }
    this.clickTimer = setTimeout(() => {
      this.clickTimer = null;
      // Logic single click cũ
      if (this.isNullOrObjectOrEmptyArray(columnDataInfos)) return;
      let stt = null;
      if (this.props.haveTypesIndex) {
        stt = record.index;
      } else {
        stt = this.getIndexValue(record, columnDataInfos);
      }
      this.setState({ selectedRow: stt });
    }, 250); // 250ms — đủ để phân biệt single vs double click
  };

  handleCellDoubleClick = (e, record) => {
    if (this.clickTimer) {
      clearTimeout(this.clickTimer);
      this.clickTimer = null;
    }
    if (
      e.target.closest(
        "button, .button-action, .action-btn, input, select, textarea",
      )
    ) {
      return;
    }
    e.preventDefault();
    e.stopPropagation();
    if (this.props.onRowDoubleClick) {
      this.props.onRowDoubleClick(record);
    }
  };

  isAllowNumberAlign(cellData) {
    let cellDataIsNumber = false;
    try {
      let cellDataIsString = typeof cellData === "string";
      if (cellDataIsString) {
        let cellDataClone = cellData.slice();
        // format cell data
        cellDataClone = cellDataClone.replaceAll(/,/g, "");
        cellDataClone = cellDataClone.replaceAll(/\s/g, "");
        // Kiểm tra dữ liệu có phải là dạng number
        // Exception cho trường hợp là biển số xe VD: 15C-12345
        // Regex for unicode
        cellDataIsNumber =
          /[A-Za-zàáãạảăắằẳẵặâấầẩẫậèéẹẻẽêềếểễệđìíĩỉịòóõọỏôốồổỗộơớờởỡợùúũụủưứừửữựỳỵỷỹýÀÁÃẠẢĂẮẰẲẴẶÂẤẦẨẪẬÈÉẸẺẼÊỀẾỂỄỆĐÌÍĨỈỊÒÓÕỌỎÔỐỒỔỖỘƠỚỜỞỠỢÙÚŨỤỦƯỨỪỬỮỰỲỴỶỸÝ]/.test(
            cellDataClone,
          )
            ? false
            : typeof toFloat(cellDataClone) === "number";
      } else {
        cellDataIsNumber = typeof toFloat(cellData) === "number";
      }
    } catch (error) {
      // do nothing
    }
    return cellDataIsNumber;
  }

  calculateFreezeColumnForExtraRow(record, columnDataInfos, freezeColumns) {
    const extraFreezeColumns = [];
    let extraColumnCount = 0;
    columnDataInfos.forEach((column, index) => {
      const cellData = record[column.index];
      const cellDataIsArray = Array.isArray(cellData);
      if (cellDataIsArray && cellData.length > 1) {
        extraColumnCount++;
        const thisColumnCanFreeze = freezeColumns.includes(index + 1);
        if (thisColumnCanFreeze) {
          extraFreezeColumns.push(extraColumnCount);
        }
      }
    });
    return extraFreezeColumns;
  }

  renderExtraRow(record, columnDataInfos, rowConditionalStyle, recordDepth) {
    const { freezeColumns } = this.props;
    const extraFreezeColumns = this.calculateFreezeColumnForExtraRow(
      record,
      columnDataInfos,
      freezeColumns,
    );
    let selectedRowStyle = this.getSelectionStyle(record, columnDataInfos);
    const styleRow = {
      ...rowConditionalStyle,
      ...selectedRowStyle,
    };
    return Array.from({ length: recordDepth - 1 }, (item, extraIndex) => {
      let left = 0;
      return (
        <FreezeTr
          key={extraIndex}
          className={`${!isNullOrEmpty(record.backgroundWarning) ? "rows_background_warning" : ""}`}
          style={styleRow}
          onClick={() => this.handleRowClick(record, columnDataInfos)}
          freezeColumns={extraFreezeColumns}
          columns={columnDataInfos}
          sidebarShow={this.props.sidebarShow}
          minimize={this.props.minimize}
        >
          {columnDataInfos.map((columnDataInfo, columnIndex) => {
            const index = columnDataInfo.index;
            const cellStyle = this.formatCellStyle(
              columnDataInfos,
              columnIndex,
            );
            const cellClassNames = this.formatCellClassName(
              columnDataInfos,
              columnIndex,
            );
            const fixedClass = this.getFixedColumnClass(
              this.props.sidebarShow,
              this.props.minimize,
            );
            const recordIndexData = record[index];
            const recordIndexDataIsArray = Array.isArray(recordIndexData);
            let rowSpan = 1;
            let cellData = undefined;
            const currentRowIndex = extraIndex + 1;
            let cellDataIsNumber = false;
            //TODO:  style fixed column
            const lastLeft = left;
            left += this.getStickyColumnWidth(columnDataInfo);
            const isFixedColumn =
              (columnIndex === 1 && this.props.isColumnFixed) ||
              columnIndex < this.state.columnsFixed;
            const leftStyle = isFixedColumn
              ? {
                  position: "sticky",
                  left: lastLeft,
                  zIndex: 4,
                  minWidth: this.getStickyColumnWidth(columnDataInfo),
                  backgroundColor: styleRow?.backgroundColor ?? "#fff",
                }
              : {};
            // END style fixed column
            let classNameTd = isFixedColumn ? fixedClass : cellClassNames;
            const isLastLeft = columnIndex === this.state.columnsFixed - 1;
            classNameTd += isLastLeft ? " table-cell-fix-left-last" : "";
            if (recordIndexDataIsArray) {
              if (currentRowIndex < recordIndexData.length) {
                cellData = recordIndexData[currentRowIndex];
              }
              if (
                recordIndexData.length < recordDepth &&
                currentRowIndex === recordIndexData.length
              ) {
                rowSpan = recordDepth - currentRowIndex;
              }
            }
            if (cellData !== undefined) {
              // căn lề phải cho số (giá tiền, lít dầu,...)
              // Mặc định là có căn lề phải cho đối với giá trị có thể chuyển thành số
              if (this.props.numberAlign !== false) {
                cellDataIsNumber = this.isAllowNumberAlign(cellData);
              }

              return (
                <td
                  className={classNameTd}
                  style={{
                    ...cellStyle,
                    textAlign: cellDataIsNumber ? "right" : "unset",
                    ...leftStyle,
                  }}
                  key={`${index}-${columnIndex}`}
                  rowSpan={rowSpan}
                  onClick={() =>
                    this.setState({
                      selectedCol: `${record.Id}-${index}`,
                      selectedData: { recordId: record.Id, index },
                    })
                  }
                >
                  <ConditionalWrapper
                    condition={
                      this.props.contextMenuProps?.showContextMenu &&
                      this.state.selectedCol === `${record.Id}-${index}`
                    }
                    wrapper={(children) => (
                      <ContextMenuTrigger id={`customize_table_ctx_menu_id`}>
                        <div style={{ width: "100%", height: "100%" }}></div>
                        {children}
                      </ContextMenuTrigger>
                    )}
                  >
                    <span>{cellData}</span>
                  </ConditionalWrapper>
                </td>
              );
            } else {
              return null;
            }
          })}
        </FreezeTr>
      );
    });
  }

  renderRows = (record, index, columnDataInfos, columnInfos, isGroupTable) => {
    const recordDepth = this.findDepth(record, columnInfos);
    const rowConditionalStyle = this.formatRowByCondition(record, index);
    const filledUpRecord = fillUpRecord(record, recordDepth, columnDataInfos);
    return isGroupTable ? (
      <tr key={index}>
        {this.renderFirstRow(
          filledUpRecord,
          columnDataInfos,
          rowConditionalStyle,
          recordDepth,
        )}
        {this.renderExtraRow(
          filledUpRecord,
          columnDataInfos,
          rowConditionalStyle,
          recordDepth,
        )}
      </tr>
    ) : (
      <Fragment key={index}>
        {this.renderFirstRow(
          filledUpRecord,
          columnDataInfos,
          rowConditionalStyle,
          recordDepth,
        )}
        {this.renderExtraRow(
          filledUpRecord,
          columnDataInfos,
          rowConditionalStyle,
          recordDepth,
        )}
      </Fragment>
    );
  };

  findGroup(groups, columnIndexValue) {
    const foundGroup = groups.find((group) => (group.name = columnIndexValue));
    return foundGroup;
  }

  addRecordToGroupChildren(foundGroup, record) {
    const children = foundGroup.children;
    children.push(record);
  }

  initializeGroup(columnIndexValue) {
    const newGroup = { name: columnIndexValue, children: [] };
    return newGroup;
  }

  recalculateIndexColVal(groups, indexCol) {
    let index = 1;
    groups.forEach((group, groupIndex) => {
      group.children.forEach((child, childIndex) => {
        child[indexCol] = index;
        index++;
      });
    });
  }

  groupDataByColumnIndex(records, columnIndex, columnDataInfos) {
    const groups = _.chain(records)
      .groupBy(columnIndex)
      .map((children, name) => ({ children, name }))
      .value();
    const indexCol = this.getIndexCol(columnDataInfos);
    const {
      groupBy: { isAllowRecalculateIndex = true },
    } = this.props;
    if (isAllowRecalculateIndex) {
      this.recalculateIndexColVal(groups, indexCol);
    }

    return groups;
  }

  findGroupColSpan(columnInfo, aggregations, groupLabelStartIndex) {
    let groupColSpan = columnInfo.length - groupLabelStartIndex;
    if (aggregations) {
      aggregations.forEach((aggregation) => {
        const aggregationIndex = aggregation.index;
        const arrayIndex = columnInfo.indexOf(aggregationIndex);
        const tempColSpan = arrayIndex - groupLabelStartIndex;
        if (
          -1 !== arrayIndex &&
          groupColSpan > tempColSpan &&
          tempColSpan > 0
        ) {
          groupColSpan = tempColSpan;
        }
      });
    }
    return groupColSpan;
  }

  calculateAggregations(group, aggregations) {
    const calculatedAggregations = {};
    aggregations.forEach((aggregation) => {
      const aggregationIndex = aggregation.index;
      const aggregationMaskIndex = aggregation.maskIndex;
      const aggregationFunc = aggregation.func;
      const aggregationParams = group.children.reduce((acc, child, index) => {
        const childValue = child[aggregationMaskIndex ?? aggregationIndex];
        if (Array.isArray(childValue)) {
          const ChildValue = childValue.map((item) => {
            const value = aggregation?.getValue
              ? aggregation.getValue(item, aggregationIndex)
              : item;
            return MathUtils.numberOf(value);
          });
          return [...acc, ...ChildValue];
        } else {
          const value = aggregation?.getValue
            ? aggregation.getValue(childValue, aggregationIndex)
            : childValue;
          return [...acc, MathUtils.numberOf(value)];
        }
      }, []);
      const value = MathUtils[aggregationFunc].call(this, ...aggregationParams);
      calculatedAggregations[aggregationIndex] =
        MathUtils.formatNumberToReadableString(MathUtils.roundNumber(value));
    });
    return calculatedAggregations;
  }

  renderRowHeaderValue(columns, calculatedAggregations, isGroupTable) {
    return columns.map((column, index) => {
      const columnIndex = column.index;
      const cellStyle = isGroupTable
        ? { ...this.formatCellStyle(columns, index), height: "50px" }
        : {};

      const rawValue = calculatedAggregations[columnIndex];

      let displayValue = rawValue;
      if (MONEY_FIELDS.includes(columnIndex)) {
        const numStr = rawValue !== undefined && rawValue !== null
          ? String(rawValue).replaceAll(',', '')
          : '0';
        const numericValue = parseFloat(numStr);
        displayValue = isNaN(numericValue)
          ? (rawValue ?? '0')
          : numericValue.toLocaleString('vi-VN');
      }

      return (
        <td
          key={index}
          className="row-header-value"
          style={{
            ...cellStyle,
            textAlign: MONEY_FIELDS.includes(columnIndex) ? 'right' : 'left',  
            fontWeight: 'bold',
          }}
        >
          {displayValue}
        </td>
      );
    });
  }

  renderGroupColumn(columns, index, group) {
    return columns.map((column, i) => {
      const cellStyle = this.formatCellStyle(columns, i);
      const styleGroup = i < columns.length - 1 ? { border: "none" } : {};
      return (
        <td
          key={i}
          className="row-header-value"
          style={{ ...cellStyle, ...styleGroup, height: "50px" }}
        >
          {i === 0
            ? isNull(index)
              ? null
              : `${MathUtils.romanize(index + 1)}. `
            : ""}
          {i === 0 ? group.name : ""}
        </td>
      );
    });
  }

  renderSummaryFooterRow(calculatedAggregations, group, columnDataInfos) {
    const { columnsFixed } = this.state;
    const fixedClass = this.getFixedColumnClass(
      this.props.sidebarShow,
      this.props.minimize,
    );
    let left = this.props.deleteBulk ? widthCheckboxCell : 0;

    return (
      <tr className="row-header sticky-footer-summary-table">
        {this.props.deleteBulk ? (
          <td
            style={{
              position: "sticky",
              bottom: 0,
              left: 0,
              zIndex: 12,
              background: TABLE_HEADER_BACKGROUND_COLOR,
              verticalAlign: "middle",
              border: "1px solid #dee2e6",
              boxShadow: "0 -2px 4px rgba(0,0,0,0.08)",
            }}
          />
        ) : null}
        {columnDataInfos.map((column, columnIndex) => {
          const columnKey = column.index;
          const isFixedLeft = columnIndex < columnsFixed;
          const isActionCol = columnKey === "actions";
          const prevLeft = left;
          if (isFixedLeft) {
            left += this.getStickyColumnWidth(column);
          }

          let displayValue = "";
          if (columnIndex === 0) {
            displayValue = group.name;
          } else if (
            calculatedAggregations[columnKey] !== undefined &&
            calculatedAggregations[columnKey] !== null
          ) {
            const rawValue = calculatedAggregations[columnKey];
            if (MONEY_FIELDS.includes(columnKey)) {
              const numStr = String(rawValue).replaceAll(",", "");
              const numericValue = parseFloat(numStr);
              displayValue = isNaN(numericValue)
                ? rawValue
                : numericValue.toLocaleString("vi-VN");
            } else {
              displayValue = rawValue;
            }
          }

          let classNameTd = "row-header-value";
          const cellStyle = {
            fontWeight: "bold",
            background: TABLE_HEADER_BACKGROUND_COLOR,
            padding: "6px 10px",
            whiteSpace: "nowrap",
            verticalAlign: "middle",
            border: "1px solid #dee2e6",
            position: "sticky",
            bottom: 0,
            zIndex: 8,
            boxShadow: "0 -2px 4px rgba(0,0,0,0.08)",
          };

          if (isFixedLeft) {
            classNameTd += ` ${fixedClass}`;
            Object.assign(cellStyle, {
              left: prevLeft,
              zIndex: 12,
              minWidth: this.getStickyColumnWidth(column),
            });
            if (columnIndex === columnsFixed - 1) {
              classNameTd += " table-cell-fix-left-last";
            }
          }

          if (isActionCol) {
            classNameTd += " sticky-right-column";
            Object.assign(cellStyle, {
              right: 0,
              zIndex: 11,
              width: ACTION_COL_WIDTH,
              minWidth: ACTION_COL_WIDTH,
              maxWidth: ACTION_COL_WIDTH,
              boxShadow: "-2px 0 4px rgba(0,0,0,0.08), 0 -2px 4px rgba(0,0,0,0.08)",
            });
          }

          if (MONEY_FIELDS.includes(columnKey)) {
            cellStyle.textAlign = "right";
          }

          return (
            <td key={columnIndex} className={classNameTd} style={cellStyle}>
              {displayValue}
            </td>
          );
        })}
      </tr>
    );
  }

  renderRowHeader(
    group,
    index,
    groupLabelStartIndex,
    groupColSpan,
    calculatedAggregations,
    columnDataInfos,
    isSummaryFooter,
    isGroupTable,
  ) {
    if (isSummaryFooter && !isGroupTable) {
      return this.renderSummaryFooterRow(
        calculatedAggregations,
        group,
        columnDataInfos,
      );
    }

    const prevColumns = this.renderRowHeaderValue(
      columnDataInfos.slice(0, groupLabelStartIndex),
      calculatedAggregations,
      isGroupTable,
    );
    const groupColumn = groupLabelStartIndex >= 0 &&
  groupLabelStartIndex < columnDataInfos.length && (
    <td
      colSpan={groupColSpan}
      style={{
        position: 'sticky',
        left: 0,
        zIndex: 3,
        fontWeight: 'bold',
        whiteSpace: 'nowrap',
      }}
    >
      {isNull(index) ? null : `${MathUtils.romanize(index + 1)}. `}
      {group.name}
    </td>
  );

    const newGroupColumn =
      groupLabelStartIndex >= 0 &&
      groupLabelStartIndex < columnDataInfos.length &&
      this.renderGroupColumn(
        columnDataInfos.slice(groupLabelStartIndex, groupColSpan),
        index,
        group,
        groupColSpan,
      );

    const postColumns = this.renderRowHeaderValue(
      columnDataInfos.slice(groupLabelStartIndex + groupColSpan),
      calculatedAggregations,
      isGroupTable,
    );

    const classFooter = isSummaryFooter ? " sticky-footer-summary-table" : "";
    const stickyFooterStyle = isSummaryFooter ? {   // ← THÊM
      position: 'sticky',
      bottom: 0,
      zIndex: 2,
      background: TABLE_HEADER_BACKGROUND_COLOR,
      fontWeight: 'bold',
    } : { zIndex: 0 };
    return isGroupTable ? (
      <tr className={"row-header" + classFooter} style={stickyFooterStyle}>
        <tr>
          {this.props.deleteBulk ? (
            <td style={{ width: "39px", height: "50px" }}></td>
          ) : null}
          {prevColumns}
          {newGroupColumn}
          {postColumns}
        </tr>
      </tr>
    ) : (
      <tr className={"row-header" + classFooter} style={stickyFooterStyle}>
        {this.props.deleteBulk ? <td></td> : null}
        {prevColumns}
        {groupColumn}
        {postColumns}
      </tr>
    );
  }

  findGroupLabelStartIndex(columnIndexes, aggregations) {
    let startIndex = columnIndexes.length;
    columnIndexes.forEach((columnIndex, i) => {
      const foundColumn = aggregations.find((agg) => agg.index === columnIndex);
      if (!foundColumn && i < startIndex) {
        startIndex = i;
      }
    });
    return startIndex;
  }

  renderBodyWithGroupByField(records, columnDataInfo, columnInfo) {
    const {
      groupBy: { columnIndex, aggregations = [] },
    } = this.props;
    const recordGroups = this.groupDataByColumnIndex(
      records,
      columnIndex,
      columnDataInfo,
    );
    const groupLabelStartIndex = this.findGroupLabelStartIndex(
      columnInfo,
      aggregations,
    );
    const groupColSpan = this.findGroupColSpan(
      columnInfo,
      aggregations,
      groupLabelStartIndex,
    );

    return recordGroups.map((group, index) => {
      const calculatedAggregations = this.calculateAggregations(
        group,
        aggregations,
      );
      return (
        <Fragment key={index}>
          {this.renderRowHeader(
            group,
            index,
            groupLabelStartIndex,
            groupColSpan,
            calculatedAggregations,
            columnDataInfo,
          )}
          {group.children.map((child, index) =>
            this.renderRows(child, index, columnDataInfo, columnInfo),
          )}
        </Fragment>
      );
    });
  }

  renderBodyInNormalCase(mappedData, columnDataInfo, columnInfo, isGroupTable) {
    // console.log(mappedData, 'data');
    return this.props.useVirtualize ? (
      <ViewportList viewportRef={this.tableBodyRef} items={mappedData}>
        {(item, index) =>
          this.renderRows(item, index, columnDataInfo, columnInfo, isGroupTable)
        }
      </ViewportList>
    ) : (
      <Fragment>
        {mappedData.map((record, index) =>
          this.renderRows(
            record,
            index,
            columnDataInfo,
            columnInfo,
            isGroupTable,
          ),
        )}
      </Fragment>
    );
  }

  renderBodySummary(
    mappedData,
    columnDataInfo,
    columnInfo,
    isSummaryFooter = false,
    isGroupTable,
  ) {
    const {
      summaryBy: { label, aggregations },
    } = this.props;
    const group = {
      name: label,
      children: mappedData,
    };
    const groupLabelStartIndex = this.findGroupLabelStartIndex(
      columnInfo,
      aggregations,
    );
    const groupColSpan = this.findGroupColSpan(
      columnInfo,
      aggregations,
      groupLabelStartIndex,
    );

    const calculatedAggregations = this.calculateAggregations(
      group,
      aggregations,
    );
    return this.renderRowHeader(
      group,
      null,
      groupLabelStartIndex,
      groupColSpan,
      calculatedAggregations,
      columnDataInfo,
      isSummaryFooter,
      isGroupTable,
    );
  }

  getCurrentPage() {
    const { isBulkData, isPageable, pagination } = this.props;
    const currentPage = this.state.currentPage;
    let current = 1;
    if (!isBulkData) {
      current = pagination?.current ?? 1;
    } else if (isBulkData && isPageable) {
      current = currentPage;
    }
    return current;
  }

  renderBody(data, column, isGroupTable) {
    let columnDataInfo = null;
    if (Array.isArray(column)) {
      columnDataInfo = extractDisplayColumnInfo(column);
    }

    const columnInfo = columnDataInfo.map((e) => e.index);
    const currentPage = this.getCurrentPage();
    const pageSize = this.props.pageSize;

    const mappedData = this.mapTableBody(data, currentPage, pageSize);
    const isSummaryFooter = true;
    return (
      <Fragment>
        {this.props.groupBy
          ? this.renderBodyWithGroupByField(
              mappedData,
              columnDataInfo,
              columnInfo,
            )
          : this.renderBodyInNormalCase(
              mappedData,
              columnDataInfo,
              columnInfo,
              isGroupTable,
            )}
        {this.props.summaryBy
          ? this.renderBodySummary(
              mappedData,
              columnDataInfo,
              columnInfo,
              isSummaryFooter,
              isGroupTable,
            )
          : null}
      </Fragment>
    );
  }

  fillDefaultStyleToColumn = (columns) => {
    if (!Array.isArray(columns)) return columns;
    const columnWithDefaultStyle = columns.map((singleColumn) => {
      let columnName = singleColumn.index;
      if (columnName) {
        columnName = columnName.toLowerCase();
      }
      if (STT_COL.includes(columnName)) {
        const fixNoWidth = {
          width: NO_COL_WIDTH,
          maxWidth: NO_COL_WIDTH,
        };
        return {
          ...singleColumn,
          Size: singleColumn.Size || NO_COL_WIDTH,
          headerStyle: {
            ...fixNoWidth,
            ...singleColumn.headerStyle,
          },
          bodyStyle: {
            ...fixNoWidth,
            ...singleColumn.bodyStyle,
          },
          bodyClassName: "text-right",
        };
      } else if (columnName === "actions") {
        const fixActionWidth = {
          width: ACTION_COL_WIDTH,
          maxWidth: ACTION_COL_WIDTH,
        };
        return {
          ...singleColumn,
          headerStyle: {
            ...fixActionWidth,
            ...singleColumn.headerStyle,
          },
          bodyStyle: {
            ...fixActionWidth,
            ...singleColumn.bodyStyle,
          },
          bodyClassName: "text-center",
        };
      } else {
        return singleColumn;
      }
    });
    return columnWithDefaultStyle;
  };

  renderCustomDataRowAndColumns() {
    const { dataCustomColumnsAndRow } = this.props;
    const data = dataCustomColumnsAndRow ? dataCustomColumnsAndRow : null;
    return data;
  }

  onClickDeleteBulk = (entriesToDelete) => {
    const {
      deleteBulk: { onClickDeleteBulk },
    } = this.props;
    if (onClickDeleteBulk) {
      onClickDeleteBulk(entriesToDelete);
    }
  };

  renderDeleteBulkButton() {
    const { dataSource, deleteBulk, column } = this.props;
    const displayColumnInfos = extractDisplayColumnInfo(column);
    const colSpan = 1 + displayColumnInfos.length;
    const entriesToDelete = this.getEntriesToDelete(dataSource, deleteBulk);
    return (
      <Wrapper>
        <td colSpan={colSpan}>
          {deleteBulk.renderTitle !== undefined ? (
            deleteBulk.renderTitle()
          ) : (
            <DeletePopConfirm
              onOk={() => this.onClickDeleteBulk(entriesToDelete)}
              onCancel={() => {}}
              button={{
                color: "danger",
              }}
              buttonText={`Xóa ${entriesToDelete.length} hàng?`}
              confirmTitle={"Thông báo"}
              okText={"Xóa"}
              cancelText={"Hủy"}
              okIcon={"fa fa-check"}
              cancelIcon={"fa fa-times"}
              className="btn-delete-bulk"
            />
          )}
        </td>
      </Wrapper>
    );
  }

  onChangeFilterInput = (event, columnIndex) => {
    const value = event.target.value;
    const dataFilters = {
      ...this.state.dataFilters,
      [columnIndex]: value,
    };
    const dataDefaultValue = {
      ...this.state.dataDefaultValue,
      [columnIndex]: true,
    };
    this.setState({
      dataFilters,
      dataDefaultValue,
    });
    if (this.props?.filterBy?.onSearch) {
      if (this.state.typing) {
        try {
          clearTimeout(this.state.typing);
        } catch (error) {
          return;
        }
      }
      let typing = setTimeout(() => {
        this.props.filterBy.onSearch(dataFilters);
      }, 400);
      this.setState({ typing });
    }
  };
  onClickDeleteAllSearch = () => {
    const dataFilters = this.state.dataFilters;
    const defaultSearch = this.props.defaultSearch;
    const dataDelete = {};
    (Object.keys(dataFilters) ?? []).forEach((item) => {
      if (Array.isArray(dataFilters[item])) {
        dataDelete[item] = [];
      } else {
        dataDelete[item] = "";
      }
    });
    (Object.keys(defaultSearch) ?? []).forEach((item) => {
      if (Array.isArray(defaultSearch[item])) {
        dataDelete[item] = [];
      } else {
        dataDelete[item] = "";
      }
    });
    this.setState({ dataFilters: dataDelete });
    this.props.filterBy.onSearch(dataDelete);
  };
  onChangeFilterSelect(values, columnIndex) {
    const dataFilters = {
      ...this.state.dataFilters,
      [columnIndex]: values,
    };
    this.setState({
      dataFilters,
    });
    if (this.props?.filterBy?.onSearch) {
      this.props.filterBy.onSearch(dataFilters);
    }
  }

  onKeyUp = (e) => {
    if (e.key === "Enter" && this.props?.filterBy?.onSearch) {
      const dataFilters = this.state.dataFilters;
      this.props.filterBy.onSearch(dataFilters);
    }
  };

  renderFilterHeader(columnDataInfo) {
    const { deleteBulk, filterBy, defaultSearch, isColumnFixed } = this.props;
    const { columnsFixed } = this.state;
    const colourStyles = {
      option: (styles, { data, isDisabled, isFocused, isSelected }) => {
        return {
          ...styles,
          color: "#FFF",
        };
      },
    };
    let left = 0;
    const fixedClass = this.getFixedColumnClass(
      this.props.sidebarShow,
      this.props.minimize,
    );
    const columnsIncludeDeteleBulk = deleteBulk
      ? [
          {
            index: "checkAll",
            Size: widthCheckboxCell,
          },
          ...columnDataInfo,
        ]
      : columnDataInfo;
    return (
      <tr id={FilterRow}>
        {/* {deleteBulk && <th></th>} */}
        {columnsIncludeDeteleBulk.map((column, index) => {
          const isSelect =
            Object.keys(filterBy).includes(column.index) &&
            (filterBy[column.index] === "select" ||
              Array.isArray(filterBy[column.index]) ||
              typeof filterBy[column.index] === "object");
          const isNotMulti = filterBy[column.index]?.isNotMulti ?? false;
          const lastLeft = left;
          left += this.getStickyColumnWidth(column);
          const isFixedColumn =
            (index === 1 && isColumnFixed) || index < columnsFixed;
          const filterRowTop =
            this.props.fixHeaderAt === 0
              ? 40
              : this.props.fixHeaderAt + TABLE_HEAD_NORMAL_HEIGHT;
          const leftStyle = isFixedColumn
            ? {
                position: "sticky",
                left: lastLeft,
                zIndex: 17,
                background: "#fff",
              }
            : {};

          let classNameTd =
            "filter-search" + (isFixedColumn ? " " + fixedClass : "");
          const isLastLeft = index === columnsFixed - 1;
          classNameTd += isLastLeft ? " table-cell-fix-left-last" : "";
          const isActionCol = column.index === "actions";
          if (isActionCol) {
            classNameTd += " sticky-right-column";
          }
          return (
            <th
              key={index}
              className={classNameTd}
              style={{
                verticalAlign: "middle",
                paddingTop: PADDING_TOP_BOTTOM,
                paddingBottom: PADDING_TOP_BOTTOM,
                position: "sticky",
                top: filterRowTop,
                zIndex: isActionCol ? 15 : 12,
                background: "#fff",
                ...this.state.cellBorderStyle,
                ...this.state.tableBorderStyle,
                ...(isActionCol
                  ? {
                      right: 0,
                      width: ACTION_COL_WIDTH,
                      minWidth: ACTION_COL_WIDTH,
                      maxWidth: ACTION_COL_WIDTH,
                      boxShadow: "-2px 0 4px rgba(0,0,0,0.08)",
                    }
                  : {}),
                ...(column.headerStyle ? column.headerStyle : undefined),
                ...leftStyle,
              }}
            >
              {Object.keys(filterBy).includes(column.index) &&
                filterBy[column.index] === "input" && (
                  <Input
                    value={
                      this.state.dataFilters?.[column.index]
                        ? this.state.dataFilters?.[column.index]
                        : !this.state.dataDefaultValue?.[column.index]
                          ? defaultSearch?.[column.index]
                          : ""
                    }
                    // placeholder={defaultSearch?.[column.index] ?? 'm'}
                    onChange={(event) =>
                      this.onChangeFilterInput(event, column.index)
                    }
                    className="input-filter-search"
                    onKeyUp={this.onKeyUp}
                  />
                  // <input
                  //   value={this.state.dataFilters?.[column.index]}
                  //   defaultValue={defaultSearch?.[column.index] ?? ''}
                  //   onChange={(event) => this.onChangeFilterInput(event, column.index)}
                  //   className="input-filter-search form-control"
                  //   onKeyUp={this.onKeyUp}
                  // />
                )}
              {Object.keys(filterBy).includes(column.index) &&
                filterBy[column.index] === "datetime" && (
                  <Input
                    type="datetime-local"
                    value={
                      this.state.dataFilters?.[column.index]
                        ? this.state.dataFilters?.[column.index]
                        : (defaultSearch?.[column.index] ?? "")
                    }
                    onChange={(event) =>
                      this.onChangeFilterInput(event, column.index)
                    }
                    className="input-filter-search"
                  />
                )}
              {Object.keys(filterBy).includes(column.index) &&
                filterBy[column.index] === "month" && (
                  <Input
                    type="month"
                    value={
                      this.state.dataFilters?.[column.index]
                        ? this.state.dataFilters?.[column.index]
                        : (defaultSearch?.[column.index] ?? "")
                    }
                    onChange={(event) =>
                      this.onChangeFilterInput(event, column.index)
                    }
                    className="input-filter-search"
                  />
                )}
              {Object.keys(filterBy).includes(column.index) &&
                filterBy[column.index] === "date" && (
                  <Input
                    type="date"
                    value={
                      this.state.dataFilters?.[column.index]
                        ? this.state.dataFilters?.[column.index]
                        : (defaultSearch?.[column.index] ?? "")
                    }
                    onChange={(event) =>
                      this.onChangeFilterInput(event, column.index)
                    }
                    className="input-filter-search"
                  />
                )}
              {Object.keys(filterBy).includes(column.index) &&
                filterBy[column.index] === "number" && (
                  <Input
                    type="number"
                    value={
                      this.state.dataFilters?.[column.index]
                        ? this.state.dataFilters?.[column.index]
                        : (defaultSearch?.[column.index] ?? "")
                    }
                    onChange={(event) =>
                      this.onChangeFilterInput(event, column.index)
                    }
                    className="input-filter-search"
                  />
                )}
              {Object.keys(filterBy).includes(column.index) &&
                filterBy[column.index] === "buttonDelete" && (
                  <button
                    onClick={() => {
                      this.onClickDeleteAllSearch();
                    }}
                    className="border-0 form-control bg-danger text-light rounded-lg btn-danger text-truncate"
                  >
                    Xóa tìm kiếm
                  </button>
                )}
              {isSelect ? (
                // <ReactMultiSelectCheckboxes
                //   {...this.props.filterBy?.[column.index]}
                //   options={this.state.dataFilterOptions?.[column.index] ?? []}
                //   value={
                //     this.state.dataFilters?.[column.index]
                //       ? this.state.dataFilters?.[column.index]
                //       : defaultSearch?.[column.index] ?? null
                //   }
                //   onChange={(values) => this.onChangeFilterSelect(values, column.index)}
                //   styles={colourStyles}
                //   placeholderButtonLabel={'Bộ lọc'}
                //   className="select-filter-search 222"
                //   isMulti={!isNotMulti}
                //   isClearable={true}
                // />
                <></>
              ) : null}
            </th>
          );
        })}
      </tr>
    );
  }

  isMatch(source, pattern) {
    if (isNullOrEmpty(pattern)) return true;
    let sourceContainsPattern = false;
    if (Array.isArray(pattern)) {
      sourceContainsPattern = pattern
        .map((item) => item.value)
        .includes(source);
    } else {
      const indexOfPatternInSource = removeAccents(`${source}`)
        .toLowerCase()
        .indexOf(removeAccents(pattern).toLowerCase());
      sourceContainsPattern = indexOfPatternInSource >= 0;
    }

    return sourceContainsPattern;
  }

  filterRecordForArrayField(record, columnIndex, columnDataInfo) {
    const recordValue = record[columnIndex];
    const itemIndexes = [];
    let filteredRecord = record;
    const isNotFilter = !this.state.dataFilters?.[columnIndex];
    if (isNotFilter) {
      return record;
    }
    recordValue.forEach((item, itemIndex) => {
      const itemIsmatchFilterCondition = this.isMatch(
        item,
        this.state.dataFilters?.[columnIndex],
      );
      if (itemIsmatchFilterCondition) {
        CustomizeTable.addDataItem(itemIndexes, itemIndex);
      }
    });
    if (itemIndexes.length > 0) {
      columnDataInfo.forEach((column) => {
        if (Array.isArray(record[column.index])) {
          filteredRecord[column.index] = record[column.index].filter(
            (item, itemIndex) => itemIndexes.includes(itemIndex),
          );
        }
      });
    } else {
      filteredRecord = null;
    }
    return filteredRecord;
  }

  filterRecordForPrimitiveField(record, columnIndex, columnDataInfo) {
    const recordValue = record[columnIndex];
    let filteredRecord = record;
    const functionGetOption =
      this.props.filterBy[columnIndex]?.functionGetOption;
    const fieldValue = functionGetOption
      ? functionGetOption(recordValue)
      : recordValue;
    const recordValueIsmatchFilterCondition = this.isMatch(
      fieldValue,
      this.state.dataFilters?.[columnIndex],
    );
    if (!recordValueIsmatchFilterCondition) {
      filteredRecord = null;
    }
    return filteredRecord;
  }

  filterRecord(record, columnIndex, columnDataInfo) {
    if (isNull(record)) return null;
    const recordValue = record[columnIndex];
    let filteredRecord = record;
    if (Array.isArray(recordValue)) {
      filteredRecord = this.filterRecordForArrayField(
        record,
        columnIndex,
        columnDataInfo,
      );
    } else {
      filteredRecord = this.filterRecordForPrimitiveField(
        record,
        columnIndex,
        columnDataInfo,
      );
    }
    return filteredRecord;
  }

  filterDataSource(dataSource, filterBy, columnDataInfo) {
    const filteredRecords = [];
    dataSource.forEach((record) => {
      let filteredRecord = { ...record };
      Object.keys(filterBy).forEach((columnIndex) => {
        filteredRecord = this.state.dataFilters?.[columnIndex]
          ? this.filterRecord(filteredRecord, columnIndex, columnDataInfo)
          : filteredRecord;
      });
      if (filteredRecord) {
        filteredRecords.push(filteredRecord);
      }
    });
    return filteredRecords;
  }

  render() {
    const {
      dataSource,
      column,
      pagination,
      hover,
      bordered,
      striped,
      responsive,
      className,
      pageSize,
      loading,
      isBulkData,
      isPageable,
      contextMenuProps,
      deleteBulk,
      filterBy = [],
    } = this.props;
    const columnWithDefaultStyle = this.fillDefaultStyleToColumn(column);
    const columnDataInfo = extractDisplayColumnInfo(columnWithDefaultStyle);
    const colSpan = deleteBulk
      ? columnDataInfo.length + 1
      : columnDataInfo.length;
    const isEmpty = dataSource.length === 0;
    const entriesToDelete = this.getEntriesToDelete(dataSource, deleteBulk);
    const filteredDataSource =
      filterBy?.onSearch && !this.props?.searchByFilter
        ? dataSource
        : this.filterDataSource(dataSource, filterBy, columnDataInfo);
    const paging =
      pagination?.customizable !== true && (!isBulkData || isPageable);

    const columnInfo = columnDataInfo.map((e) => e.index);
    const currentPage = this.getCurrentPage();
    const mappedData = this.mapTableBody(
      filteredDataSource,
      currentPage,
      pageSize,
    );
    const isGroupTable = mappedData.some((record) => {
      const recordDepth = this.findDepth(record, columnInfo);
      return recordDepth > 1;
    });
    return (
      <div ref={(ref) => (this.divRef = ref)}>
        {contextMenuProps?.showContextMenu && (
          <ContextMenu id="customize_table_ctx_menu_id">
            {contextMenuProps?.contextMenus?.map((contextMenu, index) => (
              <Fragment key={index}>
                <MenuItem
                  data={this.state.selectedData}
                  onClick={(e, data) =>
                    contextMenuProps?.handleClick(e, {
                      type: index,
                      payload: { ...data },
                    })
                  }
                >
                  {contextMenu.icon && (
                    <Button
                      className="button-action mr-1"
                      color={contextMenu.color}
                    >
                      <i
                        className={contextMenu.icon}
                        aria-hidden="true"
                      ></i>{" "}
                    </Button>
                  )}
                  {contextMenu.text}
                </MenuItem>
                {index < contextMenuProps?.contextMenus?.length - 1 && (
                  <MenuItem divider />
                )}
              </Fragment>
            ))}
          </ContextMenu>
        )}
        {/* <OverlayLayer> */}
        {/* <PerfectScrollbar> */}
        {/* <TableLoadingWrapper loading={loading}> */}
        <InfiniteScroll
          hasMore={true}
          next={this.props.fetchMoreData}
          dataLength={filteredDataSource.length}
          scrollableTarget="scroll-virtualize"
          scrollThreshold={0.9}
        >
          <div
            id="scroll-virtualize"
            className={`${className} scroll-container`}
            style={{ overflowY: 'auto', overflowX: 'auto', maxHeight: '65vh', position: 'relative' }}
            ref={this.tableBodyRef}
          >
              <Table
                id={this.props.id ? this.props.id : "tableData"}
                hover={loading ? false : hover}
                bordered={false}
                striped={false}
                className="tableScrollThead"
                style={{ 
                  backgroundColor: "#fff", 
                  color: "black",
                  borderCollapse: "separate",
                  borderSpacing: 0,
                  border: "1px solid #dee2e6"
                }}
              >
              <thead
              style={{
                backgroundColor: "transparent",
                border: "none",
                color: "#000000",
              }}
                ref={(ref) => (this.tableHeadRef = ref)}
              >
                {/* <th>#</th> */}
                {isGroupTable ? (
                  <tr>
                    {this.renderHeader(columnWithDefaultStyle)}
                    {!isNullOrEmpty(filterBy) &&
                      this.renderFilterHeader(columnDataInfo)}
                    {deleteBulk &&
                    entriesToDelete.length > 0 &&
                    deleteBulk.isRenderRowDelete
                      ? this.renderDeleteBulkButton()
                      : null}
                  </tr>
                ) : (
                  <>
                    {this.renderHeader(columnWithDefaultStyle)}
                    {!isNullOrEmpty(filterBy) &&
                      this.renderFilterHeader(columnDataInfo)}
                    {deleteBulk &&
                    entriesToDelete.length > 0 &&
                    deleteBulk.isRenderRowDelete
                      ? this.renderDeleteBulkButton()
                      : null}
                  </>
                )}
              </thead>
              <tbody
                style={{
                  width: "100%",
                }}
                ref={(ref) => (this.tableBodyRef = ref)}
              >
                {loading || isEmpty ? (
                  <TableEmpty style={{height: "26vh"}}>
                    <td colSpan={colSpan}>
                      <div className="text-center">
                        {loading ? (
                          <Fragment>
                            <TableLoading></TableLoading>
                            <span>Đang xử lý dữ liệu...</span>
                          </Fragment>
                        ) : (
                          <span style={{ color: "red" }}>
                            {this.props.messageOnEmpty
                              ? this.props.messageOnEmpty
                              : EMPTY_PAGING_RESULT_MSG}
                          </span>
                        )}
                      </div>
                    </td>
                  </TableEmpty>
                ) : (
                  <React.Fragment>
                    {this.renderCustomDataRowAndColumns()}
                    {this.renderBody(
                      filteredDataSource,
                      columnWithDefaultStyle,
                      isGroupTable,
                    )}
                    {this.props.children ?? null}
                  </React.Fragment>
                )}
              </tbody>
            </Table>
          </div>
        </InfiniteScroll>
       
      </div>
    );
  }
}

CustomizeTable.propTypes = propTypes;
CustomizeTable.defaultProps = defaultProps;

function mapStateToProps(state) {
  return {
    sidebarShow: state.themeOptionsStore.sidebarShow,
    minimize: state.themeOptionsStore.minimize,
  };
}

export default connect(mapStateToProps, {}, null, { forwardRef: true })(
  CustomizeTable,
);

const toString = (num) => `${num}`;
